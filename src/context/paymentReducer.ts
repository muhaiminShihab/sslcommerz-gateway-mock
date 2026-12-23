import type { CheckoutSession, Order, PaymentSelection, Transaction } from '@/types';
import type { SimulatedResult } from '@/utils/simulation';

const HISTORY_LIMIT = 6;

export interface PaymentState {
  order: Order;
  orderSequence: number;
  transaction: Transaction | null;
  /** The attempt the customer just returned from, shown on the merchant page. */
  lastResult: Transaction | null;
  history: Transaction[];
  /** Set when a merchant opened this payment through the API. Null in the demo shop. */
  session: CheckoutSession | null;
  /** How an API payment ended, until the merchant has been told. */
  pendingResult: SimulatedResult | null;
}

export type PaymentAction =
  | { type: 'orderStarted'; order: Order; sequence: number }
  | { type: 'quantityChanged'; quantity: number }
  | { type: 'transactionStarted'; transaction: Transaction }
  | { type: 'methodChosen'; method: PaymentSelection }
  | { type: 'paymentSubmitted'; method: PaymentSelection }
  | { type: 'paymentCompleted'; result: SimulatedResult }
  | { type: 'returnedToMerchant' };

export function paymentReducer(state: PaymentState, action: PaymentAction): PaymentState {
  switch (action.type) {
    case 'orderStarted':
      return {
        ...state,
        order: action.order,
        orderSequence: action.sequence,
        transaction: null,
        lastResult: null,
      };

    case 'quantityChanged':
      return { ...state, order: { ...state.order, quantity: action.quantity } };

    case 'transactionStarted':
      return {
        ...state,
        order: { ...state.order, paid: false },
        transaction: action.transaction,
        lastResult: null,
      };

    case 'methodChosen':
      return state.transaction
        ? { ...state, transaction: { ...state.transaction, method: action.method } }
        : state;

    case 'paymentSubmitted':
      return state.transaction
        ? {
            ...state,
            transaction: { ...state.transaction, method: action.method, status: 'processing' },
          }
        : state;

    case 'paymentCompleted': {
      if (!state.transaction) return state;
      if (state.session) {
        return {
          ...state,
          pendingResult: action.result,
          transaction: { ...state.transaction, status: 'returning' },
        };
      }
      const { outcome, isRisky: _isRisky, ...details } = action.result;
      const transaction: Transaction = { ...state.transaction, ...details, status: outcome };
      return {
        ...state,
        order: { ...state.order, paid: outcome === 'success' },
        transaction,
        history: [transaction, ...state.history].slice(0, HISTORY_LIMIT),
      };
    }

    case 'returnedToMerchant':
      return { ...state, transaction: null, lastResult: state.transaction };
  }
}
