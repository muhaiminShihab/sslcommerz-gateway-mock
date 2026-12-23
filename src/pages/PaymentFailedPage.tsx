import { Button } from '@/components/common/Button';
import { getMethodDetails } from '@/components/results/methodDetails';
import { ResultCard } from '@/components/results/ResultCard';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { formatBDT, formatDateTime } from '@/utils/format';

export function PaymentFailedPage() {
  const transaction = useActiveTransaction();
  const { retryPayment, returnToMerchant } = usePayment();
  usePageTitle('Payment failed');

  return (
    <ResultCard
      tone="bad"
      title="Payment failed"
      amount={formatBDT(transaction.amount)}
      message="You have not been charged."
      details={[
        { label: 'Transaction reference', value: transaction.id },
        { label: 'Order ID', value: transaction.orderId },
        ...getMethodDetails(transaction),
        {
          label: 'Date and time',
          value: formatDateTime(transaction.completedAt ?? transaction.createdAt),
        },
      ]}
      actions={
        <>
          <Button onClick={retryPayment}>Retry payment</Button>
          <Button variant="soft" onClick={returnToMerchant}>
            Return to merchant
          </Button>
        </>
      }
    >
      {transaction.failureReason && (
        <div className="mb-3 rounded-lg bg-bad-soft px-5 py-3.5">
          <p className="font-semibold text-bad">{transaction.failureReason.title}</p>
          <p className="text-sm">{transaction.failureReason.message}</p>
        </div>
      )}
    </ResultCard>
  );
}
