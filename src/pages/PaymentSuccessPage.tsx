import { Button } from '@/components/common/Button';
import { getMethodDetails } from '@/components/results/methodDetails';
import { ResultCard } from '@/components/results/ResultCard';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { formatBDT, formatDateTime } from '@/utils/format';

export function PaymentSuccessPage() {
  const transaction = useActiveTransaction();
  const { returnToMerchant } = usePayment();
  usePageTitle('Payment successful');

  return (
    <ResultCard
      tone="ok"
      title="Payment successful"
      amount={formatBDT(transaction.amount)}
      message={`Paid to ${transaction.merchantName}`}
      details={[
        { label: 'Transaction ID', value: transaction.id },
        { label: 'Bank transaction ID', value: transaction.bankTransactionId },
        { label: 'Order ID', value: transaction.orderId },
        ...getMethodDetails(transaction),
        {
          label: 'Date and time',
          value: formatDateTime(transaction.completedAt ?? transaction.createdAt),
        },
        { label: 'Merchant', value: transaction.merchantName },
      ]}
      actions={<Button onClick={returnToMerchant}>Return to merchant</Button>}
    />
  );
}
