import { Button } from '@/components/common/Button';
import { getMethodDetails } from '@/components/results/methodDetails';
import { ResultCard } from '@/components/results/ResultCard';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { formatBDT } from '@/utils/format';

export function PaymentCancelledPage() {
  const transaction = useActiveTransaction();
  const { order, retryPayment, returnToMerchant } = usePayment();
  usePageTitle('Payment cancelled');

  return (
    <ResultCard
      tone="hold"
      title="Payment cancelled"
      amount={formatBDT(transaction.amount)}
      message="You have not been charged. Your order is still open."
      details={[
        { label: 'Order ID', value: transaction.orderId },
        { label: 'Product', value: `${order.productName} × ${order.quantity}` },
        { label: 'Merchant', value: transaction.merchantName },
        { label: 'Transaction reference', value: transaction.id },
        ...getMethodDetails(transaction),
      ]}
      actions={
        <>
          <Button onClick={retryPayment}>Try again</Button>
          <Button variant="soft" onClick={returnToMerchant}>
            Return to merchant
          </Button>
        </>
      }
    />
  );
}
