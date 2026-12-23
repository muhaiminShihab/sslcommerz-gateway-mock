import type { IpnDelivery } from '@/types';

/** Who sends and who receives a message in the payment walkthrough. */
export type Lane = 'site' | 'mock' | 'customer';

export type Tone = 'ok' | 'hold' | 'bad' | 'idle';

export interface TraceMessage {
  from: Lane;
  to: Lane;
  title: string;
  /** The request that is made. */
  code: string;
  /** The value worth looking at in the request or its answer. */
  value?: string;
}

/** A step that does not happen for this outcome, and why. */
export interface TraceGap {
  missing: string;
}

export interface TraceOutcome {
  id: string;
  label: string;
  tone: Tone;
  /** What the payment page shows. */
  screen: string;
  /** Whether the customer got as far as choosing a wallet. */
  hasChosenMethod: boolean;
  steps: (TraceMessage | TraceGap)[];
  advice: string;
}

const CREATE: TraceMessage = {
  from: 'site',
  to: 'mock',
  title: 'Create a payment',
  code: 'POST /gwprocess/v4/api.php',
  value: 'SUCCESS',
};

const pay = (title: string): TraceMessage => ({ from: 'customer', to: 'mock', title, code: 'GatewayPageURL' });

const ipn = (value: string): TraceMessage => ({
  from: 'mock',
  to: 'site',
  title: 'Send the IPN',
  code: 'POST ipn_url',
  value,
});

const comeBack = (field: string, value: string): TraceMessage => ({
  from: 'customer',
  to: 'site',
  title: 'Return to your site',
  code: `POST ${field}`,
  value,
});

const validate = (value: string): TraceMessage => ({
  from: 'site',
  to: 'mock',
  title: 'Validate it',
  code: 'GET validationserverAPI.php',
  value,
});

const NOTHING_TO_VALIDATE: TraceGap = { missing: 'No val_id was sent, so there is nothing to validate.' };

/** The statuses and fields are the ones this mock sends for each outcome. */
export const TRACE_OUTCOMES: TraceOutcome[] = [
  {
    id: 'paid',
    label: 'Paid',
    tone: 'ok',
    screen: 'Paid with bKash',
    hasChosenMethod: true,
    steps: [CREATE, pay('Pay with bKash'), ipn('VALID'), comeBack('success_url', 'VALID'), validate('VALID')],
    advice: 'Compare the amount and tran_id with your order, then deliver it.',
  },
  {
    id: 'risky',
    label: 'Risky',
    tone: 'hold',
    screen: 'Paid with bKash',
    hasChosenMethod: true,
    steps: [
      CREATE,
      pay('Pay with bKash'),
      ipn('risk_level=1'),
      comeBack('success_url', 'risk_level=1'),
      validate('risk_level=1'),
    ],
    advice: 'The payment went through, but hold the order and review it first.',
  },
  {
    id: 'failed',
    label: 'Failed',
    tone: 'bad',
    screen: 'Insufficient balance',
    hasChosenMethod: true,
    steps: [CREATE, pay('Pay, but get declined'), ipn('FAILED'), comeBack('fail_url', 'FAILED'), NOTHING_TO_VALIDATE],
    advice: 'Keep the order unpaid and let the customer try again.',
  },
  {
    id: 'cancelled',
    label: 'Cancelled',
    tone: 'idle',
    screen: 'Cancelled by the customer',
    hasChosenMethod: false,
    steps: [
      CREATE,
      pay('Press cancel'),
      ipn('CANCELLED'),
      comeBack('cancel_url', 'CANCELLED'),
      NOTHING_TO_VALIDATE,
    ],
    advice: 'Keep the order unpaid and take the customer back to the checkout.',
  },
  {
    id: 'left',
    label: 'Never paid',
    tone: 'idle',
    screen: 'Closed after 30 minutes',
    hasChosenMethod: false,
    steps: [
      CREATE,
      pay('Leave the page'),
      ipn('UNATTEMPTED'),
      { missing: 'The customer is gone, so nobody returns to your site.' },
      {
        from: 'site',
        to: 'mock',
        title: 'Look it up',
        code: 'GET merchantTransIDvalidationAPI.php',
        value: 'UNATTEMPTED',
      },
    ],
    advice: 'Close the order from the IPN. No browser will come back to do it.',
  },
];

/** Cases beyond the outcome itself, with what the merchant's code receives. */
export const TEST_CASES: { title: string; how: string; result: string }[] = [
  {
    title: 'A payment is declined',
    how: 'Choose one of five reasons in Test controls, such as a daily limit or a provider that does not respond.',
    result: 'status=FAILED\nerror=Transaction limit exceeded',
  },
  {
    title: 'The store password is wrong',
    how: 'Use the store testbox with any password except qwerty.',
    result: 'status: FAILED\nStore Credential Error Or Store is De-active',
  },
  {
    title: 'The same payment is checked twice',
    how: 'Call the validation API again with the same val_id.',
    result: 'first:  VALID\nsecond: VALIDATED',
  },
  {
    title: 'A refund takes time',
    how: 'Refund all or part of a payment, then ask for its status. It settles after 30 seconds.',
    result: 'first: processing\nlater: refunded',
  },
  {
    title: 'The order is in another currency',
    how: 'Send the amount in USD. The rate is fixed, so a test gives the same numbers every time.',
    result: 'currency_type=USD\ncurrency_rate=120.0000',
  },
  {
    title: 'The customer pays in instalments',
    how: 'Choose a bank and an EMI plan from 3 to 24 months.',
    result: 'emi_instalment: 6\nemi_issuer: City Bank',
  },
];

const FIRST_TRY = Date.UTC(2026, 11, 23, 11, 2, 48);

/** An IPN that a Laravel site refused, then accepted. Worded as the server words it. */
export const SAMPLE_DELIVERIES: IpnDelivery[] = [
  {
    at: FIRST_TRY + 4 * 60_000,
    url: 'http://localhost:8000/ipn',
    ok: true,
    httpStatus: 200,
    body: '',
    error: null,
    durationMs: 41,
  },
  {
    at: FIRST_TRY,
    url: 'http://localhost:8000/ipn',
    ok: false,
    httpStatus: 419,
    body: '',
    error:
      'Status 419 is Laravel refusing a request without a CSRF token. Exclude the IPN route from CSRF checks.',
    durationMs: 63,
  },
];

export const LIMITS: { title: string; text: string }[] = [
  {
    title: 'It is not SSLCommerz',
    text: 'This project is not affiliated with SSLCommerz. It sends nothing to them and never moves money.',
  },
  {
    title: 'It does not replace the final test',
    text: "It was built from SSLCommerz's own libraries and recorded payloads, not compared with the live sandbox. Test there once before you go live.",
  },
  {
    title: 'It must never face real customers',
    text: 'Anyone who opens its payment page can mark an order as paid. Keep live sites and live store passwords away from it.',
  },
  {
    title: 'Some parts are missing',
    text: 'Saved cards, direct card payments, the invoice API, discount campaigns, XML answers and the merchant panel are not included.',
  },
];
