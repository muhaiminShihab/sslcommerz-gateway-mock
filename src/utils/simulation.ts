import { FAILURE_REASONS } from '@/data/failureReasons';
import type {
  FailureReason,
  Order,
  PaymentCategory,
  PaymentOutcome,
  SandboxSettings,
  Transaction,
} from '@/types';
import { createBankTransactionId, createTransactionId } from './ids';
import { getOrderTotal } from './orders';
import { ROUTES } from './routes';

export interface SimulatedResult {
  outcome: PaymentOutcome;
  failureReason: FailureReason | null;
  bankTransactionId: string | null;
  isRisky: boolean;
  completedAt: number;
}

export function createTransaction(order: Order, entryPath: string = ROUTES.gateway): Transaction {
  return {
    id: createTransactionId(),
    orderId: order.id,
    merchantName: order.merchant.name,
    amount: getOrderTotal(order),
    status: 'initiated',
    method: null,
    createdAt: Date.now(),
    completedAt: null,
    bankTransactionId: null,
    failureReason: null,
    entryPath,
  };
}

function pickFailureReason(reasonId: string, category: PaymentCategory): FailureReason {
  const chosen = FAILURE_REASONS.find((reason) => reason.id === reasonId);
  if (chosen) return chosen;
  const suitable = FAILURE_REASONS.filter((reason) => reason.categories.includes(category));
  return suitable[Math.floor(Math.random() * suitable.length)];
}

/** Decides how a payment ends. The sandbox settings are the only input that matters. */
export function simulatePayment(
  settings: SandboxSettings,
  category: PaymentCategory,
): SimulatedResult {
  return {
    outcome: settings.outcome,
    failureReason:
      settings.outcome === 'failed' ? pickFailureReason(settings.failureReasonId, category) : null,
    bankTransactionId: settings.outcome === 'success' ? createBankTransactionId() : null,
    isRisky: settings.isRisky,
    completedAt: Date.now(),
  };
}
