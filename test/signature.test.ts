import assert from 'node:assert/strict';
import { test } from 'node:test';
import { md5, sha256 } from '../server/format.ts';
import { signFields } from '../server/result.ts';

/**
 * A signed IPN published in SSLCommerz's own Python library:
 * https://github.com/sslcommerz/SSLCommerz-Python/blob/master/test.py
 */
const OFFICIAL_SAMPLE = {
  tran_id: '5E121A0D01F92',
  val_id: '200105225826116qFnATY9sHIwo',
  amount: '10.00',
  card_type: 'VISA-Dutch Bangla',
  store_amount: '9.75',
  card_no: '418117XXXXXX6675',
  bank_tran_id: '200105225825DBgSoRGLvczhFjj',
  status: 'VALID',
  tran_date: '2020-01-05 22:58:21',
  currency: 'BDT',
  card_issuer: 'TRUST BANK, LTD.',
  card_brand: 'VISA',
  card_issuer_country: 'Bangladesh',
  card_issuer_country_code: 'BD',
  store_id: 'test_testemi',
  currency_type: 'BDT',
  currency_amount: '10.00',
  currency_rate: '1.0000',
  base_fair: '0.00',
  value_a: '',
  value_b: '',
  value_c: '',
  value_d: '',
  risk_level: '0',
  risk_title: 'Safe',
};

test('signs the official sample exactly as SSLCommerz did', () => {
  const password = 'test_testemi@ssl';
  const signed = signFields(OFFICIAL_SAMPLE, { md5: md5(password), sha256: sha256(password) });
  assert.equal(signed.verify_sign, 'd42fab70ae0bcbda5280e7baffef60b0');
  assert.equal(signed.verify_sign_sha2, '02c0417ff467c109006382d56eedccecd68382e47245266e7b47abbb3d43976e');
  assert.equal(
    signed.verify_key,
    'amount,bank_tran_id,base_fair,card_brand,card_issuer,card_issuer_country,card_issuer_country_code,card_no,card_type,currency,currency_amount,currency_rate,currency_type,risk_level,risk_title,status,store_amount,store_id,tran_date,tran_id,val_id,value_a,value_b,value_c,value_d',
  );
});
