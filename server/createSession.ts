import {
  CURRENCY_RATES,
  MAX_BDT,
  MAX_LENGTHS,
  MIN_BDT,
  RECOMMENDED_FIELDS,
  REQUIRED_BY_PROFILE,
  REQUIRED_FIELDS,
  REQUIRED_WHEN_SHIPPED,
} from '../src/data/apiRules.ts';
import type { MockConfig } from './config.ts';
import { DEMO_STORE } from './config.ts';
import { createSessionKey, md5, sha256 } from './format.ts';
import { getMethod, logoPath, METHODS, selectMethods, type GatewayType } from './methods.ts';
import type { Fields, Session } from './store.ts';

export const CREDENTIAL_ERROR = 'Store Credential Error Or Store is De-active';

const missing = (field: string) => `Invalid Information! '${field}' is missing or empty.`;
const invalid = (field: string, rule: string) => `Invalid Information! '${field}' ${rule}.`;

function isHttpUrl(value: string): boolean {
  return /^https?:\/\//i.test(value) && URL.canParse(value);
}

export function hasValidCredentials(config: MockConfig, storeId: string, password: string): boolean {
  if (!storeId || !password) return false;
  if (config.stores) return config.stores.get(storeId) === password;
  return storeId !== DEMO_STORE.id || password === DEMO_STORE.password;
}

/** The first problem with a request, worded like a failedreason. Null when it is fine. */
function findProblem(fields: Fields): string | null {
  const required = [
    ...REQUIRED_FIELDS,
    ...(fields.shipping_method?.toUpperCase() === 'YES' ? REQUIRED_WHEN_SHIPPED : []),
    ...(REQUIRED_BY_PROFILE[fields.product_profile] ?? []),
  ];
  const absent = required.find((field) => !fields[field]?.trim());
  if (absent) return missing(absent);

  if (!/^\d+(\.\d{1,2})?$/.test(fields.total_amount.trim()) || Number(fields.total_amount) <= 0) {
    return invalid('total_amount', 'must be a number above 0 with at most two decimals');
  }
  const rate = CURRENCY_RATES[fields.currency.trim().toUpperCase()];
  if (!rate) return invalid('currency', `must be one of ${Object.keys(CURRENCY_RATES).join(', ')}`);
  const amount = Number(fields.total_amount) * rate;
  if (amount < MIN_BDT || amount > MAX_BDT) {
    return invalid('total_amount', `must be from ${MIN_BDT}.00 to ${MAX_BDT}.00 BDT`);
  }
  const badUrl = ['success_url', 'fail_url', 'cancel_url', 'ipn_url'].find(
    (field) => fields[field]?.trim() && !isHttpUrl(fields[field].trim()),
  );
  return badUrl ? invalid(badUrl, 'must be an http(s) URL') : null;
}

function collectWarnings(fields: Fields, unknownMethods: string[]): string[] {
  const warnings = RECOMMENDED_FIELDS.filter((field) => !fields[field]?.trim()).map(
    (field) => `${field} is empty. SSLCommerz's notes call it mandatory.`,
  );
  for (const [field, limit] of Object.entries(MAX_LENGTHS)) {
    const length = fields[field]?.length ?? 0;
    if (length > limit) warnings.push(`${field} has ${length} characters. The documented limit is ${limit}.`);
  }
  if (!fields.ipn_url?.trim()) {
    warnings.push('No ipn_url, so no IPN will be sent. On the real gateway it can also be set in the merchant panel.');
  }
  if (unknownMethods.length > 0) {
    warnings.push(`multi_card_name has values this mock does not know: ${unknownMethods.join(', ')}.`);
  }
  return warnings;
}

export type CreateResult = { ok: true; session: Session } | { ok: false; reason: string };

export function createSession(config: MockConfig, sent: Fields, baseUrl: string): CreateResult {
  const { store_id: storeId = '', store_passwd: password = '', ...request } = sent;
  if (!hasValidCredentials(config, storeId.trim(), password)) {
    return { ok: false, reason: CREDENTIAL_ERROR };
  }
  const problem = findProblem(request);
  if (problem) return { ok: false, reason: problem };

  const currency = request.currency.trim().toUpperCase();
  const currencyAmount = Number(request.total_amount);
  const currencyRate = CURRENCY_RATES[currency];
  const methods = selectMethods(request.multi_card_name ?? '');

  return {
    ok: true,
    session: {
      key: createSessionKey(),
      storeId: storeId.trim(),
      password: { md5: md5(password), sha256: sha256(password) },
      baseUrl,
      createdAt: Date.now(),
      status: 'PENDING',
      request,
      amount: Math.round(currencyAmount * currencyRate * 100) / 100,
      currency,
      currencyAmount,
      currencyRate,
      methodIds: methods.ids,
      warnings: collectWarnings(request, methods.unknown),
      attempted: false,
      completedAt: null,
      validatedAt: null,
      result: null,
      emi: null,
      ipn: [],
      calls: [],
    },
  };
}

export const checkoutPath = (session: Session) => `/EasyCheckOut/${session.storeId}${session.key}`;

export const storeName = (storeId: string) => (storeId === DEMO_STORE.id ? 'Demo Store' : storeId);

const CHANNEL_KEYS: GatewayType[] = ['visa', 'master', 'amex', 'othercards', 'internetbanking', 'mobilebanking'];

/** The body api.php answers with. Failures carry the same keys with empty values. */
export function describeSession(result: CreateResult): Record<string, unknown> {
  if (!result.ok) {
    return {
      status: 'FAILED',
      failedreason: result.reason,
      sessionkey: '',
      gw: [],
      redirectGatewayURL: '',
      directPaymentURLBank: '',
      directPaymentURLCard: '',
      directPaymentURL: '',
      redirectGatewayURLFailed: '',
      GatewayPageURL: '',
      storeBanner: '',
      storeLogo: '',
      store_name: '',
      desc: [],
      is_direct_pay_enable: '0',
    };
  }

  const { session } = result;
  const { baseUrl, key } = session;
  const methods = METHODS.filter((method) => session.methodIds.includes(method.id));
  const query = new URLSearchParams({
    mamount: session.amount.toFixed(2),
    ssl_id: key,
    Q: 'REDIRECT',
    SESSIONKEY: key,
    tran_type: 'success',
  });
  const redirectUrl = `${baseUrl}/gwprocess/v4/bankgw/indexhtml.php?${query}&cardname=`;
  const logo = `${baseUrl}/stores/logos/demoLogo.svg`;

  return {
    status: 'SUCCESS',
    failedreason: '',
    sessionkey: key,
    gw: Object.fromEntries(
      CHANNEL_KEYS.map((type) => [
        type,
        methods.filter((method) => method.type === type).map((method) => method.gw).join(','),
      ]),
    ),
    redirectGatewayURL: redirectUrl,
    directPaymentURLBank: '',
    directPaymentURLCard: '',
    directPaymentURL: '',
    redirectGatewayURLFailed: '',
    GatewayPageURL: baseUrl + checkoutPath(session),
    storeBanner: logo,
    storeLogo: logo,
    store_name: storeName(session.storeId),
    desc: methods.map((method) => ({
      name: method.name,
      type: method.type,
      logo: baseUrl + logoPath(method),
      gw: method.gw,
      r_flag: '1',
      redirectGatewayURL: redirectUrl + method.gw,
    })),
    is_direct_pay_enable: '0',
  };
}

/** Where a desc[].redirectGatewayURL link lands inside the checkout. */
export function methodPath(cardName: string): string {
  const method = getMethod(cardName);
  switch (method?.type) {
    case undefined:
      return '/gateway';
    case 'mobilebanking':
      return `/gateway/mobile/${method.id}`;
    case 'internetbanking':
      return `/gateway/bank/${method.id}`;
    default:
      return '/gateway?tab=card';
  }
}
