import type { StoreLogin } from '../types/inspector.ts';

/** Code shown on the docs page. Each function takes the address of the running mock. */

const SANDBOX = 'https://sandbox.sslcommerz.com';

export const connectSamples = (base: string) => ({
  laravel: {
    title: 'config/sslcommerz.php and .env',
    code: `# .env: remove this line to go back to SSLCommerz
SSLCZ_BASE_URL=${base}

# Run this after a change if your config is cached
php artisan config:clear

// config/sslcommerz.php: change only the first line
$apiDomain = env('SSLCZ_BASE_URL')
    ?: (env('SSLCZ_TESTMODE') ? '${SANDBOX}' : 'https://securepay.sslcommerz.com');`,
  },
  php: {
    title: 'config/config.php',
    code: `// Replace the 'apiDomain' line
'apiDomain' => getenv('SSLCZ_BASE_URL')
    ?: (IS_SANDBOX ? '${SANDBOX}' : 'https://securepay.sslcommerz.com'),

// Then start PHP with SSLCZ_BASE_URL=${base}`,
  },
  node: {
    title: 'sslcommerz-lts',
    code: `const SSLCommerzPayment = require('sslcommerz-lts');

function createGateway() {
  const sslcz = new SSLCommerzPayment(process.env.STORE_ID, process.env.STORE_PASSWD, false);
  const base = process.env.SSLCZ_BASE_URL; // ${base}
  if (base) {
    // The library has no setting for this, so its addresses are changed directly.
    const official = sslcz.baseURL;
    for (const key of Object.keys(sslcz)) {
      if (key.endsWith('URL')) sslcz[key] = sslcz[key].replace(official, base);
    }
  }
  return sslcz;
}`,
  },
  python: {
    title: 'sslcommerz-lib',
    code: `import os
from sslcommerz_lib import SSLCOMMERZ

def create_gateway():
    sslcz = SSLCOMMERZ({
        'store_id': os.environ['STORE_ID'],
        'store_pass': os.environ['STORE_PASSWD'],
        'issandbox': True,
    })
    base = os.environ.get('SSLCZ_BASE_URL')  # ${base}
    if base:
        # The library has no setting for this, so its addresses are changed directly.
        for name in ('createSessionUrl', 'validation_url', 'transaction_url'):
            setattr(sslcz, name, getattr(sslcz, name).replace('${SANDBOX}', base))
    return sslcz`,
  },
  curl: {
    title: 'Any other code',
    code: `# Before
${SANDBOX}/gwprocess/v4/api.php
${SANDBOX}/validator/api/validationserverAPI.php
${SANDBOX}/validator/api/merchantTransIDvalidationAPI.php

# After
${base}/gwprocess/v4/api.php
${base}/validator/api/validationserverAPI.php
${base}/validator/api/merchantTransIDvalidationAPI.php`,
  },
});

export const createSamples = (base: string, store: StoreLogin) => ({
  php: {
    title: 'create-payment.php',
    code: `<?php
$order = [
    'store_id' => '${store.id}',
    'store_passwd' => '${store.password}',
    'total_amount' => '1150.00',
    'currency' => 'BDT',
    'tran_id' => uniqid('ORDER-'),
    'success_url' => 'http://localhost:8000/success',
    'fail_url' => 'http://localhost:8000/fail',
    'cancel_url' => 'http://localhost:8000/cancel',
    'ipn_url' => 'http://localhost:8000/ipn',
    'cus_name' => 'Test Customer',
    'cus_email' => 'customer@example.com',
    'cus_add1' => 'Dhaka',
    'cus_city' => 'Dhaka',
    'cus_postcode' => '1000',
    'cus_country' => 'Bangladesh',
    'cus_phone' => '01711111111',
    'shipping_method' => 'NO',
    'num_of_item' => 1,
    'product_name' => 'Computer',
    'product_category' => 'Electronic',
    'product_profile' => 'general',
    'emi_option' => 0,
];

$curl = curl_init('${base}/gwprocess/v4/api.php');
curl_setopt_array($curl, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $order,
    CURLOPT_RETURNTRANSFER => true,
]);
$session = json_decode(curl_exec($curl), true);

if ($session['status'] !== 'SUCCESS') {
    exit($session['failedreason']);
}
header('Location: ' . $session['GatewayPageURL']);`,
  },
  node: {
    title: 'create-payment.mjs',
    code: `const order = {
  store_id: '${store.id}',
  store_passwd: '${store.password}',
  total_amount: '1150.00',
  currency: 'BDT',
  tran_id: \`ORDER-\${Date.now()}\`,
  success_url: 'http://localhost:8000/success',
  fail_url: 'http://localhost:8000/fail',
  cancel_url: 'http://localhost:8000/cancel',
  ipn_url: 'http://localhost:8000/ipn',
  cus_name: 'Test Customer',
  cus_email: 'customer@example.com',
  cus_add1: 'Dhaka',
  cus_city: 'Dhaka',
  cus_postcode: '1000',
  cus_country: 'Bangladesh',
  cus_phone: '01711111111',
  shipping_method: 'NO',
  num_of_item: '1',
  product_name: 'Computer',
  product_category: 'Electronic',
  product_profile: 'general',
  emi_option: '0',
};

const response = await fetch('${base}/gwprocess/v4/api.php', {
  method: 'POST',
  body: new URLSearchParams(order),
});
const session = await response.json();

if (session.status !== 'SUCCESS') throw new Error(session.failedreason);
console.log(session.GatewayPageURL); // redirect the customer here`,
  },
  python: {
    title: 'create_payment.py',
    code: `import time
import requests

order = {
    'store_id': '${store.id}',
    'store_passwd': '${store.password}',
    'total_amount': '1150.00',
    'currency': 'BDT',
    'tran_id': f'ORDER-{int(time.time())}',
    'success_url': 'http://localhost:8000/success',
    'fail_url': 'http://localhost:8000/fail',
    'cancel_url': 'http://localhost:8000/cancel',
    'ipn_url': 'http://localhost:8000/ipn',
    'cus_name': 'Test Customer',
    'cus_email': 'customer@example.com',
    'cus_add1': 'Dhaka',
    'cus_city': 'Dhaka',
    'cus_postcode': '1000',
    'cus_country': 'Bangladesh',
    'cus_phone': '01711111111',
    'shipping_method': 'NO',
    'num_of_item': 1,
    'product_name': 'Computer',
    'product_category': 'Electronic',
    'product_profile': 'general',
    'emi_option': 0,
}

session = requests.post('${base}/gwprocess/v4/api.php', data=order).json()
if session['status'] != 'SUCCESS':
    raise RuntimeError(session['failedreason'])
print(session['GatewayPageURL'])  # redirect the customer here`,
  },
  curl: {
    title: 'Terminal',
    code: `curl '${base}/gwprocess/v4/api.php' \\
  -d store_id=${store.id} -d store_passwd=${store.password} \\
  -d total_amount=1150.00 -d currency=BDT -d tran_id=ORDER-1001 \\
  -d success_url=http://localhost:8000/success \\
  -d fail_url=http://localhost:8000/fail \\
  -d cancel_url=http://localhost:8000/cancel \\
  -d ipn_url=http://localhost:8000/ipn \\
  -d 'cus_name=Test Customer' -d cus_email=customer@example.com \\
  -d cus_add1=Dhaka -d cus_city=Dhaka -d cus_postcode=1000 \\
  -d cus_country=Bangladesh -d cus_phone=01711111111 \\
  -d shipping_method=NO -d num_of_item=1 -d emi_option=0 \\
  -d product_name=Computer -d product_category=Electronic -d product_profile=general`,
  },
});

export const SIGNATURE_SAMPLES = {
  php: {
    title: 'Check verify_sign in PHP',
    code: `function isFromGateway(array $post, string $storePassword): bool
{
    if (empty($post['verify_sign']) || empty($post['verify_key'])) {
        return false;
    }
    $signed = ['store_passwd' => md5($storePassword)];
    foreach (explode(',', $post['verify_key']) as $key) {
        $signed[$key] = $post[$key] ?? '';
    }
    ksort($signed);

    $pairs = [];
    foreach ($signed as $key => $value) {
        $pairs[] = "$key=$value";
    }
    return hash_equals(md5(implode('&', $pairs)), $post['verify_sign']);
}`,
  },
  node: {
    title: 'Check verify_sign in Node.js',
    code: `import { createHash } from 'node:crypto';

const md5 = (text) => createHash('md5').update(text).digest('hex');

export function isFromGateway(body, storePassword) {
  if (!body.verify_sign || !body.verify_key) return false;
  const signed = { store_passwd: md5(storePassword) };
  for (const key of body.verify_key.split(',')) signed[key] = body[key] ?? '';

  const text = Object.keys(signed)
    .sort()
    .map((key) => \`\${key}=\${signed[key]}\`)
    .join('&');
  return md5(text) === body.verify_sign;
}`,
  },
  python: {
    title: 'Check verify_sign in Python',
    code: `from hashlib import md5

def is_from_gateway(form, store_password):
    if not form.get('verify_sign') or not form.get('verify_key'):
        return False
    signed = {'store_passwd': md5(store_password.encode()).hexdigest()}
    for key in form['verify_key'].split(','):
        signed[key] = form.get(key, '')
    text = '&'.join(f'{key}={signed[key]}' for key in sorted(signed))
    return md5(text.encode()).hexdigest() == form['verify_sign']`,
  },
};

export const validateSamples = (base: string, store: StoreLogin) => ({
  php: {
    title: 'Before you deliver the order',
    code: `$query = http_build_query([
    'val_id' => $_POST['val_id'],
    'store_id' => '${store.id}',
    'store_passwd' => '${store.password}',
    'format' => 'json',
]);
$payment = json_decode(
    file_get_contents("${base}/validator/api/validationserverAPI.php?$query"),
    true
);

$isPaid = in_array($payment['status'], ['VALID', 'VALIDATED'], true)
    && $payment['tran_id'] === $order['tran_id']
    && $payment['currency_type'] === $order['currency']
    && abs($payment['currency_amount'] - $order['amount']) < 0.01;`,
  },
  node: {
    title: 'Before you deliver the order',
    code: `const query = new URLSearchParams({
  val_id: body.val_id,
  store_id: '${store.id}',
  store_passwd: '${store.password}',
  format: 'json',
});
const response = await fetch(\`${base}/validator/api/validationserverAPI.php?\${query}\`);
const payment = await response.json();

const isPaid =
  ['VALID', 'VALIDATED'].includes(payment.status) &&
  payment.tran_id === order.tran_id &&
  payment.currency_type === order.currency &&
  Math.abs(Number(payment.currency_amount) - order.amount) < 0.01;`,
  },
  python: {
    title: 'Before you deliver the order',
    code: `payment = requests.get(
    '${base}/validator/api/validationserverAPI.php',
    params={
        'val_id': form['val_id'],
        'store_id': '${store.id}',
        'store_passwd': '${store.password}',
        'format': 'json',
    },
).json()

is_paid = (
    payment['status'] in ('VALID', 'VALIDATED')
    and payment['tran_id'] == order['tran_id']
    and payment['currency_type'] == order['currency']
    and abs(float(payment['currency_amount']) - order['amount']) < 0.01
)`,
  },
  curl: {
    title: 'Terminal',
    code: `curl '${base}/validator/api/validationserverAPI.php?val_id=YOUR_VAL_ID&store_id=${store.id}&store_passwd=${store.password}&format=json'`,
  },
});

export const popupSample = (base: string) => `<button id="sslczPayBtn"
        token=""
        postdata=""
        order="ORDER-1001"
        endpoint="/pay-via-ajax">Pay Now</button>

<script src="${base}/embed.min.js"></script>`;

export const POPUP_ANSWER = `{
  "status": "success",
  "data": "<GatewayPageURL from api.php>",
  "logo": "<storeLogo from api.php>"
}`;

export const headlessSample = (base: string) => `# 1. Create a session as usual and keep its sessionkey
# 2. Finish it. The IPN is sent before this answers.
curl '${base}/mock/session/YOUR_SESSIONKEY/complete' -d outcome=success -d method=bkash`;

export const HEADLESS_ANSWER = `{
  "status": "VALID",
  "redirect_url": "http://localhost:8000/success",
  "fields": { "tran_id": "ORDER-1001", "status": "VALID", "val_id": "...", "...": "..." }
}`;

export const SESSION_ANSWER = (base: string) => `{
  "status": "SUCCESS",
  "failedreason": "",
  "sessionkey": "D452AEAF2131FA5ACDA184B875E91FA3",
  "gw": {
    "visa": "visacard",
    "master": "mastercard",
    "amex": "amexcard",
    "othercards": "unionpay",
    "internetbanking": "city,brac,dbbl,ebl,ibbl,bankasia,mtbl,abbank,prime,southeast",
    "mobilebanking": "bkash,nagad,dbblmobilebanking,upay"
  },
  "redirectGatewayURL": "${base}/gwprocess/v4/bankgw/indexhtml.php?...&cardname=",
  "directPaymentURLBank": "",
  "directPaymentURLCard": "",
  "directPaymentURL": "",
  "redirectGatewayURLFailed": "",
  "GatewayPageURL": "${base}/EasyCheckOut/testboxD452AEAF2131FA5ACDA184B875E91FA3",
  "storeBanner": "${base}/stores/logos/demoLogo.svg",
  "storeLogo": "${base}/stores/logos/demoLogo.svg",
  "store_name": "Demo Store",
  "desc": [
    {
      "name": "Visa",
      "type": "visa",
      "logo": "${base}/gwprocess/v4/image/gw/visa.svg",
      "gw": "visacard",
      "r_flag": "1",
      "redirectGatewayURL": "${base}/gwprocess/v4/bankgw/indexhtml.php?...&cardname=visacard"
    }
  ],
  "is_direct_pay_enable": "0"
}`;

export const FAILED_SESSION_ANSWER = `{
  "status": "FAILED",
  "failedreason": "Store Credential Error Or Store is De-active",
  "sessionkey": "",
  "gw": [],
  "GatewayPageURL": "",
  "desc": []
}`;

export const VALID_RESULT = `tran_id=ORDER-1001
status=VALID
error=
val_id=261223170247kYl6HE6TGswdkPU
amount=1150.00
store_amount=1121.25
currency=BDT
bank_tran_id=261223170247TrOnYc06LK8cnQW
tran_date=2026-12-23 17:02:47
store_id=testbox
card_type=VISA-Dutch Bangla
card_no=411111XXXXXX1111
card_issuer=TRUST BANK, LTD.
card_brand=VISA
card_sub_brand=Classic
card_issuer_country=Bangladesh
card_issuer_country_code=BD
currency_type=BDT
currency_amount=1150.00
currency_rate=1.0000
base_fair=0.00
value_a=
value_b=
value_c=
value_d=
risk_level=0
risk_title=Safe
verify_sign=f1f5bed01ba1d3bec1713a246beac714
verify_key=amount,bank_tran_id,base_fair,card_brand,...
verify_sign_sha2=c722db7414f7e37e3049f37e52f3f5e1...`;

export const TRANSACTION_ANSWER = `{
  "APIConnect": "DONE",
  "no_of_trans_found": 1,
  "element": [
    {
      "status": "VALIDATED",
      "tran_id": "ORDER-1001",
      "val_id": "261223170247kYl6HE6TGswdkPU",
      "amount": "1150.00",
      "bank_tran_id": "261223170247TrOnYc06LK8cnQW",
      "bank_gw": "Dutch Bangla",
      "error": "",
      "...": "the other fields of the validation API"
    }
  ]
}`;

export const REFUND_ANSWER = `{
  "APIConnect": "DONE",
  "bank_tran_id": "261223170247TrOnYc06LK8cnQW",
  "trans_id": "ORDER-1001",
  "refund_ref_id": "ddfd0a339c99b",
  "status": "success",
  "errorReason": ""
}`;

export const REFUND_STATUS_ANSWER = `{
  "APIConnect": "DONE",
  "bank_tran_id": "261223170247TrOnYc06LK8cnQW",
  "tran_id": "ORDER-1001",
  "initiated_on": "2026-12-23 17:02:48",
  "refunded_on": "2026-12-23 17:03:18",
  "status": "refunded",
  "refund_ref_id": "ddfd0a339c99b",
  "errorReason": ""
}`;
