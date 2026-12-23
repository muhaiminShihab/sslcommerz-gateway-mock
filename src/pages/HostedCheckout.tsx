import { LoaderCircle } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { GatewayRoutes } from '@/App';
import { Button } from '@/components/common/Button';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { ReturnToMerchant } from '@/components/payment/ReturnToMerchant';
import { SandboxBar } from '@/components/sandbox/SandboxBar';
import { PaymentProvider } from '@/context/PaymentContext';
import { usePageTitle } from '@/hooks/usePageTitle';
import { GatewayLayout, GatewayPanel } from '@/layouts/GatewayLayout';
import type { CheckoutSession, SessionStatus } from '@/types';
import { appUrl } from '@/utils/appBase';
import { fetchCheckout } from '@/utils/mockApi';

const CLOSED_MESSAGES: Record<Exclude<SessionStatus, 'PENDING'>, string> = {
  VALID: 'This payment was successful. It cannot be paid again.',
  VALIDATED: 'This payment was successful. It cannot be paid again.',
  FAILED: 'This payment failed. Start a new payment from the merchant website.',
  CANCELLED: 'This payment was cancelled. Start a new payment from the merchant website.',
  EXPIRED: 'This payment ran out of time. Start a new payment from the merchant website.',
  UNATTEMPTED: 'This payment ran out of time. Start a new payment from the merchant website.',
};

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SandboxBar hasControls={false} />
      <GatewayLayout
        header={
          <div className="px-3 pt-2 pb-4">
            <GatewayLogo inverted />
          </div>
        }
      >
        <GatewayPanel>{children}</GatewayPanel>
      </GatewayLayout>
    </div>
  );
}

function ClosedSession({ session }: { session: CheckoutSession }) {
  const [isReturning, setReturning] = useState(false);
  usePageTitle('Payment session closed');

  if (isReturning) return <ReturnToMerchant session={session} result={null} method={null} />;
  return (
    <div className="py-4 text-center">
      <h1 className="text-2xl font-semibold">This payment session is closed</h1>
      <p className="mt-1 text-muted">
        {session.status !== 'PENDING' && CLOSED_MESSAGES[session.status]}
      </p>
      <p className="mt-3 text-sm break-all text-muted">Transaction ID: {session.tranId}</p>
      <Button className="mt-5 w-full" onClick={() => setReturning(true)}>
        Return to {session.storeName}
      </Button>
    </div>
  );
}

/** Opens the payment a merchant created through the API. Everything else is the normal gateway. */
export function HostedCheckout({ sessionKey }: { sessionKey: string }) {
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    fetchCheckout(sessionKey).then(
      (value) => isCurrent && setSession(value),
      (reason: Error) => isCurrent && setError(reason.message),
    );
    return () => {
      isCurrent = false;
    };
  }, [sessionKey]);

  if (session?.status === 'PENDING') {
    return (
      <PaymentProvider session={session}>
        <GatewayRoutes />
      </PaymentProvider>
    );
  }

  return (
    <Shell>
      {session ? (
        <ClosedSession session={session} />
      ) : error ? (
        <div role="alert" className="py-4 text-center">
          <h1 className="text-2xl font-semibold">This payment cannot be opened</h1>
          <p className="mt-1 text-muted">{error}</p>
          <p className="mt-4">
            <a className="font-semibold text-(--accent) underline underline-offset-4" href={appUrl('/docs')}>
              Read the API documentation
            </a>
          </p>
        </div>
      ) : (
        <div role="status" className="py-10 text-center text-muted">
          <LoaderCircle className="mx-auto mb-3 size-8 animate-spin" aria-hidden />
          Opening your payment
        </div>
      )}
    </Shell>
  );
}
