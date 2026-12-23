import { useContext } from 'react';
import { PaymentContext, type PaymentContextValue } from '@/context/PaymentContext';
import type { Transaction } from '@/types';

export function usePayment(): PaymentContextValue {
  const context = useContext(PaymentContext);
  if (!context) throw new Error('usePayment must be used inside PaymentProvider');
  return context;
}

/** For pages behind TransactionGate, where a transaction always exists. */
export function useActiveTransaction(): Transaction {
  const { transaction } = usePayment();
  if (!transaction) throw new Error('useActiveTransaction must be used behind TransactionGate');
  return transaction;
}
