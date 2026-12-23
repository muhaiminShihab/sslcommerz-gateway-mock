import type { PaymentCategory } from './payment';

export type SessionStatus =
  | 'PENDING'
  | 'VALID'
  | 'VALIDATED'
  | 'FAILED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'UNATTEMPTED';

export interface EmiLimits {
  maxMonths: number | null;
  selectedMonths: number | null;
}

/** A payment session a merchant opened through the API, as /mock/session/:key describes it. */
export interface CheckoutSession {
  key: string;
  status: SessionStatus;
  storeId: string;
  storeName: string;
  tranId: string;
  productName: string;
  quantity: number;
  /** Taka. */
  amount: number;
  currency: string;
  currencyAmount: number;
  currencyRate: number;
  createdAt: number;
  methodIds: string[];
  /** Null when the merchant did not turn EMI on. */
  emi: EmiLimits | null;
}

/** Where the browser must post the result, and what. */
export interface MerchantReturn {
  redirect_url: string;
  fields: Record<string, string>;
}

/** What the customer may choose. The demo shop allows everything. */
export interface CheckoutOptions {
  categories: PaymentCategory[];
  allows: (methodId: string) => boolean;
  emi: EmiLimits;
}
