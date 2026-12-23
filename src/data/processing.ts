import type { PaymentCategory } from '@/types';

/** What the processing page says it is doing, in order. `{method}` is replaced by the method name. */
export const PROCESSING_CHECKS: Record<PaymentCategory, string[]> = {
  card: ['Contacting {method}', 'Checking with your bank', 'Confirming the payment'],
  emi: ['Contacting {method}', 'Setting up your EMI plan', 'Confirming the payment'],
  mobile: ['Contacting {method}', 'Checking your balance', 'Confirming the payment'],
  bank: ['Contacting {method}', 'Debiting your account', 'Confirming the payment'],
};
