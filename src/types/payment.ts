export type PaymentCategory = 'card' | 'mobile' | 'bank' | 'emi';

export type PaymentOutcome = 'success' | 'failed' | 'cancelled';

/** 'returning' is only used by API payments, on the way back to the merchant. */
export type TransactionStatus = 'initiated' | 'processing' | 'returning' | PaymentOutcome;

export type CardBrandId = 'visa' | 'mastercard' | 'amex' | 'unionpay';

export interface CardBrand {
  id: CardBrandId;
  name: string;
  /** Matches the leading digits of a card number. */
  pattern: RegExp;
  length: number;
  cvvLength: number;
  /** Digit group sizes used for display. */
  groups: number[];
  /** Published or synthetic test number. The form accepts nothing else. */
  testNumber: string;
}

export interface MobileProvider {
  id: string;
  name: string;
  color: string;
  demoAccount: string;
}

export interface Bank {
  id: string;
  name: string;
  color: string;
  featured: boolean;
}

export interface DemoBankAccount {
  id: string;
  label: string;
  maskedNumber: string;
  balance: number;
}

export interface EmiPlan {
  id: string;
  months: number;
  /** Flat rate for the whole term, e.g. 0.04 for 4%. */
  rate: number;
  minAmount: number;
}

export interface EmiBank {
  id: string;
  name: string;
  planIds: string[];
}

export interface EmiQuote {
  months: number;
  rate: number;
  monthly: number;
  total: number;
}

export interface EmiSelection extends EmiQuote {
  bankName: string;
}

/** What the customer chose. Never contains a full card number, expiry or CVV. */
export interface PaymentSelection {
  category: PaymentCategory;
  methodId: string;
  label: string;
  detail?: string;
  emi?: EmiSelection;
}

export interface FailureReason {
  id: string;
  title: string;
  message: string;
  categories: PaymentCategory[];
}

export interface Transaction {
  id: string;
  orderId: string;
  merchantName: string;
  amount: number;
  status: TransactionStatus;
  method: PaymentSelection | null;
  createdAt: number;
  completedAt: number | null;
  bankTransactionId: string | null;
  failureReason: FailureReason | null;
  /** Where the gateway opens for this attempt. */
  entryPath: string;
}
