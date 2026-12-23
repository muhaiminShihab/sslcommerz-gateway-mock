import { createContext, useMemo, useReducer, type ReactNode } from 'react';
import { ORDER_TEMPLATES } from '@/data/orders';
import type { CheckoutSession, PaymentSelection } from '@/types';
import { markAttempted } from '@/utils/mockApi';
import { createOrder } from '@/utils/orders';
import { categoryPath } from '@/utils/routes';
import { createSessionOrder, createSessionTransaction } from '@/utils/session';
import { createTransaction, type SimulatedResult } from '@/utils/simulation';
import { paymentReducer, type PaymentState } from './paymentReducer';

export interface PaymentContextValue extends PaymentState {
  setQuantity: (quantity: number) => void;
  /** Opens a gateway session for the current order. */
  startPayment: (entryPath?: string) => void;
  chooseMethod: (method: PaymentSelection) => void;
  submitPayment: (method: PaymentSelection) => void;
  completePayment: (result: SimulatedResult) => void;
  cancelPayment: () => void;
  /** Starts a new attempt for the same order, on the tab used last time. */
  retryPayment: () => void;
  returnToMerchant: () => void;
  startNewOrder: (templateId?: string) => void;
}

export const PaymentContext = createContext<PaymentContextValue | null>(null);

function createInitialState(session: CheckoutSession | null): PaymentState {
  return {
    order: session ? createSessionOrder(session) : createOrder(ORDER_TEMPLATES[0].id, 1),
    orderSequence: 1,
    transaction: session && createSessionTransaction(session),
    lastResult: null,
    history: [],
    session,
    pendingResult: null,
  };
}

interface PaymentProviderProps {
  /** An API payment to open. Without one, the provider runs the demo shop. */
  session?: CheckoutSession | null;
  children: ReactNode;
}

export function PaymentProvider({ session = null, children }: PaymentProviderProps) {
  const [state, dispatch] = useReducer(paymentReducer, session, createInitialState);

  const value = useMemo<PaymentContextValue>(() => {
    const { order, orderSequence, transaction } = state;

    const startPayment = (entryPath?: string) =>
      dispatch({ type: 'transactionStarted', transaction: createTransaction(order, entryPath) });

    const completePayment = (result: SimulatedResult) =>
      dispatch({ type: 'paymentCompleted', result });

    return {
      ...state,
      setQuantity: (quantity) => dispatch({ type: 'quantityChanged', quantity }),
      startPayment,
      chooseMethod: (method) => dispatch({ type: 'methodChosen', method }),
      submitPayment: (method) => {
        if (state.session) markAttempted(state.session.key);
        dispatch({ type: 'paymentSubmitted', method });
      },
      completePayment,
      cancelPayment: () =>
        completePayment({
          outcome: 'cancelled',
          failureReason: null,
          bankTransactionId: null,
          isRisky: false,
          completedAt: Date.now(),
        }),
      retryPayment: () =>
        startPayment(transaction?.method ? categoryPath(transaction.method.category) : undefined),
      returnToMerchant: () => dispatch({ type: 'returnedToMerchant' }),
      startNewOrder: (templateId = order.templateId) => {
        const sequence = orderSequence + 1;
        dispatch({ type: 'orderStarted', order: createOrder(templateId, sequence), sequence });
      },
    };
  }, [state]);

  return <PaymentContext value={value}>{children}</PaymentContext>;
}
