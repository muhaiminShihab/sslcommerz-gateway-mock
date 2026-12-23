import { Fragment } from 'react';
import { Navigate, Outlet } from 'react-router';
import { usePayment } from '@/hooks/usePayment';
import type { TransactionStatus } from '@/types';
import { routeForTransaction } from '@/utils/routes';

/**
 * Keeps the page in step with the transaction. When the status changes, or a
 * page is opened out of order, the customer is moved to the page that fits.
 */
export function TransactionGate({ allow }: { allow: TransactionStatus }) {
  const { transaction } = usePayment();
  if (transaction?.status !== allow) return <Navigate to={routeForTransaction(transaction)} replace />;
  return (
    // A new transaction id remounts the page, so no form input carries over.
    <Fragment key={transaction.id}>
      <Outlet />
    </Fragment>
  );
}
