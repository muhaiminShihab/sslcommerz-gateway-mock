import { Ban, CircleCheck, CircleX, Clock, type LucideIcon } from 'lucide-react';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { MerchantLogo } from '@/components/common/MerchantLogo';
import { MethodMark } from '@/components/common/MethodMark';
import type { TraceOutcome } from '@/data/landing';
import { MERCHANTS } from '@/data/merchants';
import { MOBILE_PROVIDERS } from '@/data/paymentMethods';
import { cn } from '@/utils/cn';
import { formatBDT } from '@/utils/format';

const RESULTS: Record<string, { icon: LucideIcon; className: string }> = {
  paid: { icon: CircleCheck, className: 'bg-ok-soft text-ok' },
  risky: { icon: CircleCheck, className: 'bg-ok-soft text-ok' },
  failed: { icon: CircleX, className: 'bg-bad-soft text-bad' },
  cancelled: { icon: Ban, className: 'bg-soft-deep text-ink' },
  left: { icon: Clock, className: 'bg-soft-deep text-ink' },
};

/** A still of the payment page. The working one is in the demo shop. */
export function CheckoutPreview({ outcome }: { outcome: TraceOutcome }) {
  const merchant = MERCHANTS[0];
  const { icon: Icon, className } = RESULTS[outcome.id];

  return (
    <div
      role="img"
      aria-label={`The payment page of the mock${outcome.hasChosenMethod ? ', with bKash chosen' : ''}. Result: ${outcome.screen}.`}
      className="flex flex-col rounded-2xl bg-brand p-2 text-white select-none"
    >
      <div className="px-3 pt-2">
        <GatewayLogo inverted />
      </div>
      <div className="flex flex-1 flex-col items-center justify-center px-3 py-5 text-center">
        <MerchantLogo merchant={merchant} className="size-14 text-lg ring-4 ring-white/25" />
        <p className="mt-2 font-semibold">{merchant.name}</p>
        <p className="text-4xl leading-tight font-bold tabular-nums">{formatBDT(1150)}</p>
        <p className="text-sm text-white/90">Transaction ID: ORDER-1001</p>
      </div>
      <div className="rounded-lg bg-white p-3 text-ink">
        <p className="mb-2 font-semibold">Choose your mobile wallet</p>
        <div className="grid grid-cols-4 gap-1.5">
          {MOBILE_PROVIDERS.map((provider, index) => (
            <div
              key={provider.id}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-lg bg-soft py-2.5 text-sm leading-none font-semibold',
                index === 0 && outcome.hasChosenMethod && 'bg-brand-soft ring-2 ring-brand ring-inset',
              )}
            >
              <MethodMark methodId={provider.id} className="size-10" />
              {provider.name}
            </div>
          ))}
        </div>
        <p className={cn('mt-2 flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold', className)}>
          <Icon className="size-5 shrink-0" aria-hidden />
          {outcome.screen}
        </p>
      </div>
    </div>
  );
}
