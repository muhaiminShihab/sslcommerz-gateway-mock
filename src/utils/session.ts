import type { CheckoutSession, Order, Transaction } from '@/types';
import { ROUTES } from './routes';

/** Describes an API payment in the shape the gateway pages already understand. */
export function createSessionOrder(session: CheckoutSession): Order {
  return {
    id: session.tranId,
    templateId: '',
    merchant: {
      id: session.storeId,
      name: session.storeName,
      tagline: '',
      initials: session.storeName.slice(0, 2).toUpperCase(),
      accent: '#38415c',
    },
    productName: session.productName,
    productDescription: '',
    unitPrice: session.amount,
    quantity: session.quantity,
    charges: [],
    customer: { name: '', email: '', phone: '', address: '' },
    paid: false,
  };
}

export function createSessionTransaction(session: CheckoutSession): Transaction {
  return {
    id: session.tranId,
    orderId: session.tranId,
    merchantName: session.storeName,
    amount: session.amount,
    status: 'initiated',
    method: null,
    createdAt: session.createdAt,
    completedAt: null,
    bankTransactionId: null,
    failureReason: null,
    entryPath: ROUTES.gateway,
  };
}
