import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  createOrder,
  pay,
  post,
  query,
  startMerchant,
  startMock,
  STORE,
  validate,
  type Json,
  type TestMock,
} from './helpers.ts';

let mock: TestMock;
before(async () => {
  mock = await startMock({ REFUND_SETTLE_SECONDS: '0.3', IPN_TIMEOUT_SECONDS: '0.5' });
});
after(() => mock.close());

const md5 = (value: string) => createHash('md5').update(value).digest('hex');

/** The check every SSLCommerz library runs, written out again from its PHP source. */
function isSignedBy(fields: Json, password: string): boolean {
  const signed: Json = { store_passwd: md5(password) };
  for (const name of fields.verify_key.split(',')) signed[name] = fields[name];
  const text = Object.keys(signed).sort().map((name) => `${name}=${signed[name]}`).join('&');
  return md5(text) === fields.verify_sign;
}

test('sends the IPN before the customer returns, with the same signed fields', async () => {
  const merchant = await startMerchant();
  const { sessionkey } = await createOrder(mock, { ipn_url: `${merchant.url}/ipn`, value_a: 'বাংলা & more=1' });
  const result = await pay(mock, sessionkey);

  assert.equal(result.redirect_url, 'https://shop.example/success');
  assert.equal(merchant.received.length, 1);
  assert.deepEqual(merchant.received[0], result.fields);
  assert.ok(isSignedBy(result.fields, 'qwerty'));
  assert.equal(result.fields.status, 'VALID');
  assert.equal(result.fields.card_type, 'BKASH-BKash');
  assert.equal(result.fields.amount, '1150.00');
  assert.equal(result.fields.store_amount, '1121.25');
  assert.equal(result.fields.val_id.length, 27);
  assert.match(result.fields.tran_date, /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  merchant.close();
});

test('a merchant can validate from inside its IPN handler', async () => {
  let seen = '';
  const merchant = await startMerchant(async (fields) => {
    seen = (await validate(mock, fields.val_id)).status;
    return 200;
  });
  const { sessionkey } = await createOrder(mock, { ipn_url: merchant.url });
  const { fields } = await pay(mock, sessionkey);
  assert.equal(seen, 'VALID');
  assert.equal((await validate(mock, fields.val_id)).status, 'VALIDATED');
  merchant.close();
});

test('failed and cancelled payments go to their own URL with their own fields', async () => {
  const failed = await createOrder(mock);
  const failure = await pay(mock, failed.sessionkey, { outcome: 'failed', reason: 'insufficient-funds' });
  assert.equal(failure.redirect_url, 'https://shop.example/fail');
  assert.equal(failure.fields.status, 'FAILED');
  assert.equal(failure.fields.error, 'Insufficient balance');
  assert.equal(failure.fields.val_id, undefined);
  assert.ok(isSignedBy(failure.fields, 'qwerty'));

  const cancelled = await createOrder(mock);
  const cancellation = await pay(mock, cancelled.sessionkey, { outcome: 'cancelled', reason: 'limit-exceeded' });
  assert.equal(cancellation.redirect_url, 'https://shop.example/cancel');
  assert.equal(cancellation.fields.error, 'Cancelled by User');
  assert.equal(cancellation.fields.card_type, undefined);
});

test('a successful payment can be marked as risky', async () => {
  const { sessionkey } = await createOrder(mock);
  const { fields } = await pay(mock, sessionkey, { risk: '1' });
  assert.equal(fields.status, 'VALID');
  assert.equal(fields.risk_level, '1');
  assert.equal((await validate(mock, fields.val_id)).risk_title, 'Not Safe');
});

test('a session is paid once, and a repeat gives the same answer', async () => {
  const merchant = await startMerchant();
  const { sessionkey } = await createOrder(mock, { ipn_url: merchant.url });
  const [first, second] = await Promise.all([pay(mock, sessionkey), pay(mock, sessionkey, { outcome: 'failed' })]);
  assert.deepEqual(first, second);
  assert.equal(merchant.received.length, 1);
  merchant.close();
});

test('refuses a method the merchant did not allow', async () => {
  const { sessionkey } = await createOrder(mock, { multi_card_name: 'nagad' });
  assert.match((await pay(mock, sessionkey)).error, /method must be one of nagad/);
});

test('validation rejects unknown payments and wrong passwords', async () => {
  const { sessionkey } = await createOrder(mock);
  const { fields } = await pay(mock, sessionkey);
  assert.equal((await validate(mock, 'nope')).status, 'INVALID_TRANSACTION');
  assert.equal((await validate(mock, fields.val_id, { ...STORE, store_passwd: 'wrong' })).APIConnect, 'FAILED');
  assert.equal(
    (await validate(mock, fields.val_id, { store_id: 'other', store_passwd: 'x' })).status,
    'INVALID_TRANSACTION',
  );
});

test('converts other currencies to taka and keeps the original amount', async () => {
  const { sessionkey } = await createOrder(mock, { total_amount: '10.50', currency: 'USD' });
  const { fields } = await pay(mock, sessionkey);
  const result = await validate(mock, fields.val_id);
  assert.equal(result.amount, '1260.00');
  assert.equal(result.currency, 'BDT');
  assert.equal(result.currency_type, 'USD');
  assert.equal(result.currency_amount, '10.50');
  assert.equal(result.currency_rate, '120.0000');
});

test('reports the EMI plan when the payment is validated', async () => {
  const { sessionkey } = await createOrder(mock, { total_amount: '12000', emi_option: '1' });
  const { fields } = await pay(mock, sessionkey, { method: 'visa', emi_months: '6', emi_bank: 'City Bank' });
  const result = await validate(mock, fields.val_id);
  assert.equal(result.emi_instalment, '6');
  assert.equal(result.emi_amount, '2080.00');
  assert.equal(result.emi_issuer, 'City Bank');
});

test('finds payments by tran_id and by session key', async () => {
  const tranId = 'QUERY-1';
  const first = await createOrder(mock, { tran_id: tranId });
  await pay(mock, first.sessionkey, { outcome: 'failed' });
  const second = await createOrder(mock, { tran_id: tranId });
  assert.equal((await query(mock, { sessionkey: second.sessionkey })).status, 'PENDING');
  await pay(mock, second.sessionkey);

  const byTran = await query(mock, { tran_id: tranId });
  assert.equal(byTran.APIConnect, 'DONE');
  assert.equal(byTran.no_of_trans_found, 2);
  assert.deepEqual(byTran.element.map((item: Json) => item.status), ['VALID', 'FAILED']);

  const bySession = await query(mock, { sessionkey: second.sessionkey });
  assert.equal(bySession.status, 'VALID');
  assert.equal(bySession.sessionkey, second.sessionkey);

  assert.equal((await query(mock, { tran_id: 'missing' })).no_of_trans_found, 0);
  assert.equal((await query(mock, { tran_id: tranId }, { ...STORE, store_passwd: 'wrong' })).APIConnect, 'FAILED');
  assert.equal((await query(mock, {})).APIConnect, 'INVALID_REQUEST');
});

test('refunds in parts, up to the amount paid, then settles', async () => {
  const { sessionkey } = await createOrder(mock);
  const { fields } = await pay(mock, sessionkey);
  const refund = (changes: Record<string, string>) =>
    query(mock, { bank_tran_id: fields.bank_tran_id, refund_remarks: 'Out of stock', ...changes });

  const first = await refund({ refund_amount: '1000', refund_trans_id: 'R-1' });
  assert.equal(first.status, 'success');
  assert.match(first.refund_ref_id, /^[0-9a-f]{13}$/);
  const repeat = await refund({ refund_amount: '1000', refund_trans_id: 'R-1' });
  assert.equal(repeat.status, 'processing');
  assert.equal(repeat.refund_ref_id, first.refund_ref_id);
  const tooMuch = await refund({ refund_amount: '150.01', refund_trans_id: 'R-2' });
  assert.equal(tooMuch.status, 'failed');
  assert.match(tooMuch.errorReason, /150\.00 BDT left/);
  assert.equal((await refund({ refund_amount: '150', refund_trans_id: 'R-3' })).status, 'success');

  assert.equal((await query(mock, { refund_ref_id: first.refund_ref_id })).status, 'processing');
  await sleep(350);
  const settled = await query(mock, { refund_ref_id: first.refund_ref_id });
  assert.equal(settled.status, 'refunded');
  assert.notEqual(settled.refunded_on, '');

  assert.equal((await query(mock, { bank_tran_id: 'nope', refund_amount: '1' })).status, 'failed');
  assert.match((await query(mock, { refund_ref_id: 'nope' })).errorReason, /Invalid refund_ref_id/);
});

test('an IPN problem is recorded and never blocks the customer', async () => {
  const merchant = await startMerchant(() => 419);
  const slow = await startMerchant(async () => {
    await sleep(900);
    return 200;
  });
  const cases: [string, RegExp][] = [
    [merchant.url, /CSRF/],
    [slow.url, /No answer within 0\.5 seconds/],
    ['http://127.0.0.1:1/ipn', /ECONNREFUSED/],
  ];
  for (const [ipnUrl, message] of cases) {
    const { sessionkey } = await createOrder(mock, { ipn_url: ipnUrl });
    assert.equal((await pay(mock, sessionkey)).status, 'VALID');
    const [delivery] = mock.mock.gateway.store.getSession(sessionkey)!.ipn;
    assert.equal(delivery.ok, false);
    assert.match(delivery.error!, message);
  }
  merchant.close();
  slow.close();
});

test('a public server refuses to send IPNs into private networks', async () => {
  const merchant = await startMerchant();
  const hosted = await startMock({ PUBLIC_URL: 'https://pay.example.com' });
  const port = new URL(merchant.url).port;
  for (const ipnUrl of [merchant.url, `http://localhost:${port}/`, `http://[::ffff:127.0.0.1]:${port}/`]) {
    const { sessionkey } = await createOrder(hosted, { ipn_url: ipnUrl });
    await pay(hosted, sessionkey);
    const [delivery] = hosted.mock.gateway.store.getSession(sessionkey)!.ipn;
    assert.equal(delivery.ok, false, ipnUrl);
  }
  assert.equal(merchant.received.length, 0);
  hosted.close();
  merchant.close();
});

test('an unpaid session times out as UNATTEMPTED or EXPIRED', async () => {
  const merchant = await startMerchant();
  const untouched = await createOrder(mock, { ipn_url: merchant.url });
  await post(`${mock.url}/mock/session/${untouched.sessionkey}/expire`, {});
  const abandoned = await createOrder(mock, { ipn_url: merchant.url });
  await post(`${mock.url}/mock/session/${abandoned.sessionkey}/attempt`, {});
  await post(`${mock.url}/mock/session/${abandoned.sessionkey}/expire`, {});
  assert.deepEqual(merchant.received.map((item) => item.status), ['UNATTEMPTED', 'EXPIRED']);
  assert.ok(merchant.received.every((item) => isSignedBy(item, 'qwerty')));
  merchant.close();
});

test('keeps payments across a restart and never writes the store password', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'sslcz-mock-'));
  const env = { DATA_FILE: join(folder, 'sessions.json') };
  const store = { store_id: 'myshop', store_passwd: 'a-secret-password' };

  const before = await startMock(env);
  const { sessionkey } = await createOrder(before, store);
  const { fields } = await pay(before, sessionkey);
  before.close();
  assert.ok(!readFileSync(env.DATA_FILE, 'utf8').includes(store.store_passwd));

  const after = await startMock(env);
  assert.equal((await validate(after, fields.val_id, store)).status, 'VALID');
  after.close();
  rmSync(folder, { recursive: true });
});

test('the Inspector list needs the right password and hides the hashes', async () => {
  const response = await fetch(`${mock.url}/mock/sessions`, {
    method: 'POST',
    body: new URLSearchParams({ ...STORE, store_passwd: 'wrong' }),
  });
  assert.equal(response.status, 401);
  const { sessions } = await post(`${mock.url}/mock/sessions`, STORE);
  assert.ok(sessions.length > 0);
  assert.equal(sessions[0].password, undefined);
});
