import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createOrder, orderFields, startMock, type Json, type TestMock } from './helpers.ts';

let mock: TestMock;
before(async () => {
  mock = await startMock();
});
after(() => mock.close());

const reason = async (changes: Record<string, string>) => {
  const response = await createOrder(mock, changes);
  assert.equal(response.status, 'FAILED');
  assert.equal(response.GatewayPageURL, '');
  return response.failedreason as string;
};

test('creates a session with the documented fields', async () => {
  const response = await createOrder(mock);
  assert.equal(response.status, 'SUCCESS');
  assert.equal(response.failedreason, '');
  assert.match(response.sessionkey, /^[0-9A-F]{32}$/);
  assert.equal(response.GatewayPageURL, `${mock.url}/EasyCheckOut/testbox${response.sessionkey}`);
  assert.deepEqual(Object.keys(response.gw), ['visa', 'master', 'amex', 'othercards', 'internetbanking', 'mobilebanking']);
  assert.ok(response.desc.length > 10);
});

test('accepts multipart form data, which PHP and the Node library send', async () => {
  const form = new FormData();
  for (const [name, value] of Object.entries(orderFields())) form.append(name, value);
  const response = await fetch(`${mock.url}/gwprocess/v4/api.php`, { method: 'POST', body: form });
  assert.equal(((await response.json()) as Json).status, 'SUCCESS');
});

test('explains that JSON bodies are not accepted, still with status 200', async () => {
  const response = await fetch(`${mock.url}/gwprocess/v4/api.php`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(orderFields()),
  });
  assert.equal(response.status, 200);
  const body = (await response.json()) as Json;
  assert.equal(body.status, 'FAILED');
  assert.match(body.failedreason, /form data/);
});

test('checks the demo store password and accepts any other store', async () => {
  assert.equal(await reason({ store_passwd: 'wrong' }), 'Store Credential Error Or Store is De-active');
  assert.equal(await reason({ store_id: '' }), 'Store Credential Error Or Store is De-active');
  const own = await createOrder(mock, { store_id: 'myshop5f2c', store_passwd: 'myshop5f2c@ssl' });
  assert.equal(own.status, 'SUCCESS');
});

test('accepts only the listed stores when STORES is set', async () => {
  const strict = await startMock({ STORES: 'shop:pa:ss' });
  assert.equal((await createOrder(strict)).status, 'FAILED');
  assert.equal((await createOrder(strict, { store_id: 'shop', store_passwd: 'pa:ss' })).status, 'SUCCESS');
  strict.close();
});

test('names the field that is wrong', async () => {
  assert.match(await reason({ cus_name: '' }), /'cus_name' is missing or empty/);
  assert.match(await reason({ total_amount: '-5' }), /'total_amount' must be a number above 0/);
  assert.match(await reason({ total_amount: '9.99' }), /from 10\.00 to 500000\.00 BDT/);
  assert.match(await reason({ total_amount: '500000.01' }), /from 10\.00 to 500000\.00 BDT/);
  assert.match(await reason({ success_url: '/success' }), /'success_url' must be an http\(s\) URL/);
  assert.match(await reason({ currency: 'XYZ' }), /'currency' must be one of/);
  assert.match(await reason({ shipping_method: 'YES' }), /'ship_name' is missing or empty/);
  assert.match(await reason({ product_profile: 'airline-tickets' }), /'hours_till_departure' is missing or empty/);
});

test('limits the methods to multi_card_name', async () => {
  const response = await createOrder(mock, { multi_card_name: 'bkash,brac_visa,internetbank' });
  assert.equal(response.gw.mobilebanking, 'bkash');
  assert.equal(response.gw.visa, 'visacard');
  assert.equal(response.gw.master, '');
  assert.match(response.gw.internetbanking, /city.*mtbl/);
});

test('sends a direct method link to that method', async () => {
  const { desc, sessionkey } = await createOrder(mock);
  const link = desc.find((item: Json) => item.gw === 'dbblmobilebanking').redirectGatewayURL as string;
  const response = await fetch(link, { redirect: 'manual' });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('location'), `/EasyCheckOut/testbox${sessionkey}/gateway/mobile/rocket`);
});

test('uses PUBLIC_URL, with its path, in every link', async () => {
  const hosted = await startMock({ PUBLIC_URL: 'https://pay.example.com/sslcz/' });
  const response = await fetch(`${hosted.url}/sslcz/gwprocess/v4/api.php`, {
    method: 'POST',
    body: new URLSearchParams(orderFields()),
  });
  const body = (await response.json()) as Json;
  assert.ok(body.GatewayPageURL.startsWith('https://pay.example.com/sslcz/EasyCheckOut/testbox'));
  assert.ok(body.storeLogo.startsWith('https://pay.example.com/sslcz/'));
  hosted.close();
});
