import { useEffect, useRef, type ReactNode } from 'react';
import { DetailList, type DetailItem } from '@/components/common/DetailList';
import { GatewayLogo } from '@/components/common/GatewayLogo';
import { ResultSeal, type SealKind } from '@/components/motion-brew/result-seal';
import { GatewayLayout, GatewayPanel } from '@/layouts/GatewayLayout';

type ResultTone = 'ok' | 'bad' | 'hold';

interface ResultCardProps {
  tone: ResultTone;
  title: string;
  message: string;
  amount: string;
  children?: ReactNode;
  details: DetailItem[];
  actions: ReactNode;
}

const SEALS: Record<ResultTone, { kind: SealKind; accent: string }> = {
  ok: { kind: 'check', accent: 'var(--color-ok)' },
  bad: { kind: 'cross', accent: 'var(--color-bad)' },
  hold: { kind: 'bar', accent: 'var(--color-hold)' },
};

/** Dashed tear line with a notch cut into each side of the panel. */
function TearLine() {
  return (
    <div aria-hidden className="relative -mx-4 my-5 sm:-mx-5">
      <div className="mx-6 border-t-2 border-dashed border-line" />
      <span className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-(--accent)" />
      <span className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-(--accent)" />
    </div>
  );
}

export function ResultCard({ tone, title, message, amount, children, details, actions }: ResultCardProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Moves screen reader focus to the outcome once the processing page is gone.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  return (
    <GatewayLayout
      header={
        <div className="flex items-center justify-between px-3 pt-2 pb-4">
          <GatewayLogo inverted />
          <span className="text-sm">Demo receipt</span>
        </div>
      }
    >
      {/* Clipping the panel turns the tear line's circles into notches. */}
      <GatewayPanel className="overflow-hidden">
        <div className="pt-3 text-center">
          <span className="inline-block">
            <ResultSeal {...SEALS[tone]} />
          </span>
          <h1 ref={headingRef} tabIndex={-1} className="mt-3 text-2xl font-semibold">
            {title}
          </h1>
          <p className="text-4xl leading-tight font-bold tabular-nums">{amount}</p>
          <p className="mt-1 text-muted">{message}</p>
        </div>
        <TearLine />
        {children}
        <DetailList items={details} />
        <div className="mt-4 grid gap-2">{actions}</div>
        <p className="mt-4 text-center text-sm text-muted">No money moved in this demo.</p>
      </GatewayPanel>
    </GatewayLayout>
  );
}
