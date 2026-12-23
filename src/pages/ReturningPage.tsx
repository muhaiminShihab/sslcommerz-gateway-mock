import { Navigate } from 'react-router';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { ReturnToMerchant } from '@/components/payment/ReturnToMerchant';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { GatewayLayout, GatewayPanel } from '@/layouts/GatewayLayout';
import { ROUTES } from '@/utils/routes';

/** Shown for the moment between the end of an API payment and the merchant's own page. */
export function ReturningPage() {
  const { session, pendingResult } = usePayment();
  const { method } = useActiveTransaction();
  usePageTitle('Returning to the merchant');

  if (!session) return <Navigate to={ROUTES.merchant} replace />;

  return (
    <GatewayLayout
      header={
        <div className="px-3 pt-2 pb-4">
          <GatewayLogo inverted />
        </div>
      }
    >
      <GatewayPanel>
        <ReturnToMerchant session={session} result={pendingResult} method={method} />
      </GatewayPanel>
    </GatewayLayout>
  );
}
