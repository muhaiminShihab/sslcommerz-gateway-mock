import { EMI_BANKS, EMI_PLANS } from '../src/data/emiPlans.ts';
import { FAILURE_REASONS } from '../src/data/failureReasons.ts';
import { createTimedId, dhakaTime, md5, money, sha256 } from './format.ts';
import { getMethod } from './methods.ts';
import type { EmiResult, Fields, PasswordHashes, Session, SessionStatus } from './store.ts';

/** Share of the amount the gateway keeps, taken from the official sample: 10.00 pays out 9.75. */
export const FEE_RATE = 0.025;

/**
 * verify_sign: the listed fields plus the hashed store password, sorted by name
 * and joined as a query string, then hashed. Checked against the signed sample
 * in SSLCommerz's own Python library (see test/signature.test.ts).
 */
export function signFields(fields: Fields, password: PasswordHashes): Fields {
  const names = Object.keys(fields).sort();
  const join = (passwordHash: string) =>
    Object.entries({ ...fields, store_passwd: passwordHash })
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([name, value]) => `${name}=${value}`)
      .join('&');
  return {
    ...fields,
    verify_sign: md5(join(password.md5)),
    verify_key: names.join(','),
    verify_sign_sha2: sha256(join(password.sha256)),
  };
}

export type ClosingStatus = Extract<SessionStatus, 'VALID' | 'FAILED' | 'CANCELLED' | 'EXPIRED' | 'UNATTEMPTED'>;

const EMPTY_CARD: Fields = {
  card_type: '',
  card_no: '',
  card_issuer: '',
  card_brand: '',
  card_sub_brand: '',
  card_issuer_country: '',
  card_issuer_country_code: '',
};

const DEFAULT_ERRORS: Record<ClosingStatus, string> = {
  VALID: '',
  FAILED: 'Declined by the issuing bank',
  CANCELLED: 'Cancelled by User',
  EXPIRED: 'Payment session expired',
  UNATTEMPTED: 'Customer did not choose to pay any channel',
};

export interface PaymentDetails {
  methodId?: string;
  error?: string;
  isRisky?: boolean;
}

/** The fields for one outcome. Which fields appear differs by status, as on the real gateway. */
export function buildResult(
  session: Session,
  status: ClosingStatus,
  { methodId = '', error = '', isRisky = false }: PaymentDetails = {},
): Fields {
  const { request, amount } = session;
  const now = Date.now();
  const common: Fields = {
    tran_id: request.tran_id,
    status,
    // A reason only makes sense for a failure. The other outcomes have fixed wording.
    error: (status === 'FAILED' && error) || DEFAULT_ERRORS[status],
    bank_tran_id: status === 'VALID' || status === 'FAILED' ? createTimedId(now) : '',
    currency: 'BDT',
    tran_date: dhakaTime(session.createdAt),
    amount: money(amount),
    store_id: session.storeId,
    currency_type: session.currency,
    currency_amount: money(session.currencyAmount),
    currency_rate: session.currencyRate.toFixed(4),
    base_fair: '0.00',
    value_a: request.value_a ?? '',
    value_b: request.value_b ?? '',
    value_c: request.value_c ?? '',
    value_d: request.value_d ?? '',
  };
  const risk: Fields = isRisky
    ? { risk_level: '1', risk_title: 'Not Safe' }
    : { risk_level: '0', risk_title: 'Safe' };

  switch (status) {
    case 'VALID': {
      const method = getMethod(methodId) ?? getMethod('visa')!;
      return {
        ...common,
        val_id: createTimedId(now),
        store_amount: money(amount * (1 - FEE_RATE)),
        card_type: method.cardType,
        card_no: method.cardNo,
        card_issuer: method.cardIssuer,
        card_brand: method.cardBrand,
        card_sub_brand: 'Classic',
        card_issuer_country: 'Bangladesh',
        card_issuer_country_code: 'BD',
        ...risk,
      };
    }
    case 'FAILED':
      return { ...common, ...EMPTY_CARD, card_sub_brand: 'Classic' };
    case 'CANCELLED':
      return common;
    case 'EXPIRED':
    case 'UNATTEMPTED':
      return { ...common, ...EMPTY_CARD, val_id: '', store_amount: '', ...risk };
  }
}

export function describeFailure(reasonId: string): string {
  return FAILURE_REASONS.find((reason) => reason.id === reasonId)?.title ?? reasonId;
}

export function buildEmi(amount: number, bankName: string, months: number): EmiResult | null {
  const plan = EMI_PLANS.find((item) => item.months === months);
  const bank = EMI_BANKS.find((item) => item.name === bankName || item.id === bankName);
  if (!plan || !bank) return null;
  return {
    months,
    monthly: Math.round((amount * (1 + plan.rate) * 100) / months) / 100,
    description: `${months} months EMI`,
    issuer: bank.name,
  };
}

/** The transaction as the validation and query APIs report it. */
export function describeTransaction(session: Session): Record<string, unknown> {
  const result = session.result ?? {};
  const { status: _status, error: _error, store_id: _storeId, verify_sign: _s, verify_key: _k, verify_sign_sha2: _s2, ...fields } = result;
  return {
    status: session.status,
    tran_date: dhakaTime(session.createdAt),
    tran_id: session.request.tran_id,
    val_id: '',
    amount: money(session.amount),
    store_amount: '',
    currency: 'BDT',
    bank_tran_id: '',
    ...EMPTY_CARD,
    currency_type: session.currency,
    currency_amount: money(session.currencyAmount),
    currency_rate: session.currencyRate.toFixed(4),
    base_fair: '0.00',
    value_a: session.request.value_a ?? '',
    value_b: session.request.value_b ?? '',
    value_c: session.request.value_c ?? '',
    value_d: session.request.value_d ?? '',
    emi_instalment: String(session.emi?.months ?? 0),
    emi_amount: money(session.emi?.monthly ?? 0),
    emi_description: session.emi?.description ?? '',
    emi_issuer: session.emi?.issuer ?? '',
    account_details: '',
    risk_title: 'Safe',
    risk_level: '0',
    ...fields,
    APIConnect: 'DONE',
    validated_on: session.validatedAt ? dhakaTime(session.validatedAt) : '',
    gw_version: '',
    offer_avail: 1,
    isTokeizeSuccess: 0,
    campaign_code: '',
  };
}
