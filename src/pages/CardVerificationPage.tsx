import { Navigate } from 'react-router';
import { MethodPageHeader } from '@/components/payment/MethodPageHeader';
import { OtpStep } from '@/components/payment/OtpStep';
import { PageOutcomePicker } from '@/components/sandbox/OutcomePicker';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { GatewayLayout, GatewayPanel } from '@/layouts/GatewayLayout';
import { categoryPath, ROUTES } from '@/utils/routes';

/** Imitates the 3-D Secure page a card issuer shows before approving a payment. */
export function CardVerificationPage() {
  const { method } = useActiveTransaction();
  const { submitPayment } = usePayment();
  usePageTitle('Verify your card');

  if (!method) return <Navigate to={ROUTES.gateway} replace />;

  return (
    <GatewayLayout
      header={
        <MethodPageHeader
          methodId={method.methodId}
          title="Verify your card"
          backTo={categoryPath(method.category)}
          backLabel="Card details"
        />
      }
    >
      <GatewayPanel>
        <PageOutcomePicker className="mb-5" />
        <OtpStep title="Is it you paying?" onVerified={() => submitPayment(method)}>
          Your bank would send a code to confirm{' '}
          <span className="font-semibold whitespace-nowrap text-ink">
            {method.label} {method.detail}
          </span>
          .
        </OtpStep>
      </GatewayPanel>
    </GatewayLayout>
  );
}
