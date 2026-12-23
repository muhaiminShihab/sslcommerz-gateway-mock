import { useEffect, useState } from 'react';
import { DetailList } from '@/components/common/DetailList';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { MethodMark } from '@/components/common/MethodMark';
import { ProcessingFlow } from '@/components/motion-brew/verify-flow';
import { getMethodDetails } from '@/components/results/methodDetails';
import { PROCESSING_CHECKS } from '@/data/processing';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useActiveTransaction, usePayment } from '@/hooks/usePayment';
import { useSandbox } from '@/hooks/useSandbox';
import { GatewayLayout, GatewayPanel } from '@/layouts/GatewayLayout';
import { formatBDT } from '@/utils/format';
import { simulatePayment } from '@/utils/simulation';

export function ProcessingPage() {
  const transaction = useActiveTransaction();
  const { completePayment } = usePayment();
  const { settings } = useSandbox();
  const [completed, setCompleted] = useState(0);
  const { method } = transaction;
  const category = method?.category ?? 'card';
  const checks = PROCESSING_CHECKS[category].map((check) =>
    check.replace('{method}', method?.label ?? 'the provider'),
  );
  const checkCount = checks.length;
  usePageTitle('Processing payment');

  useEffect(() => {
    const timer = window.setTimeout(
      () => completePayment(simulatePayment(settings, category)),
      settings.delayMs,
    );
    return () => window.clearTimeout(timer);
  }, [completePayment, settings, category]);

  // The last check stays open until the result is known, so a failure never shows it as passed.
  useEffect(() => {
    setCompleted(0);
    const timer = window.setInterval(
      () => setCompleted((count) => Math.min(count + 1, checkCount - 1)),
      settings.delayMs / checkCount,
    );
    return () => window.clearInterval(timer);
  }, [settings.delayMs, checkCount]);

  return (
    <GatewayLayout
      header={
        <header className="px-3 pt-3 pb-5 text-center">
          <GatewayLogo inverted />
          {method && (
            <div className="mt-5">
              <span className="inline-flex rounded-xl bg-white p-2 *:ring-0">
                <MethodMark methodId={method.methodId} className="size-12" />
              </span>
            </div>
          )}
          <p className="mt-2 text-4xl leading-tight font-bold tabular-nums">
            {formatBDT(transaction.amount)}
          </p>
        </header>
      }
    >
      <GatewayPanel>
        <ProcessingFlow
          title="Processing your payment"
          subtitle="Please keep this page open."
          checks={checks}
          completed={completed}
        />
        <DetailList
          className="mt-3"
          items={[
            { label: 'Transaction reference', value: transaction.id },
            ...getMethodDetails(transaction),
            { label: 'Amount', value: formatBDT(transaction.amount) },
          ]}
        />
      </GatewayPanel>
    </GatewayLayout>
  );
}
