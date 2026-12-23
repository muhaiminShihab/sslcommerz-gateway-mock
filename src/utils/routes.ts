import type { PaymentCategory, Transaction } from '@/types';

export const ROUTES = {
  home: '/',
  merchant: '/shop',
  gateway: '/gateway',
  verify: '/gateway/verify',
  processing: '/gateway/processing',
  returning: '/gateway/returning',
  success: '/payment/success',
  failed: '/payment/failed',
  cancelled: '/payment/cancelled',
  docs: '/docs',
  inspector: '/inspector',
} as const;

export function categoryPath(category: PaymentCategory): string {
  return `${ROUTES.gateway}?tab=${category}`;
}

export function mobilePath(providerId: string): string {
  return `${ROUTES.gateway}/mobile/${providerId}`;
}

export function bankPath(bankId: string): string {
  return `${ROUTES.gateway}/bank/${bankId}`;
}

/** The one page a transaction may be shown on, given its status. */
export function routeForTransaction(transaction: Transaction | null): string {
  if (!transaction) return ROUTES.merchant;
  switch (transaction.status) {
    case 'initiated':
      return transaction.entryPath;
    case 'processing':
      return ROUTES.processing;
    case 'returning':
      return ROUTES.returning;
    case 'success':
      return ROUTES.success;
    case 'failed':
      return ROUTES.failed;
    case 'cancelled':
      return ROUTES.cancelled;
  }
}
