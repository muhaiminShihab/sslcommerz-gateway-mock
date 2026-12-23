import { ShieldCheck } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface GatewayLayoutProps {
  /** Wallet and bank pages pass their own colour. */
  accent?: string;
  /** Sits on the coloured band above the white panel. */
  header: ReactNode;
  children: ReactNode;
}

/** A coloured card that holds a white panel, like a print in a mount. */
export function GatewayLayout({ accent, header, children }: GatewayLayoutProps) {
  const style = accent ? ({ '--accent': accent } as CSSProperties) : undefined;

  return (
    <div style={style} className="flex flex-1 flex-col items-center px-3 py-4 sm:py-8">
      <div className="w-full max-w-[520px] rounded-2xl bg-(--accent) p-2 text-white">
        {header}
        {children}
      </div>
      <p className="mt-4 flex items-center gap-2 text-center text-sm text-muted">
        <ShieldCheck className="size-4 shrink-0" aria-hidden />
        Demo checkout. No real payment is made.
      </p>
    </div>
  );
}

export function GatewayPanel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('rounded-lg bg-white p-4 text-ink sm:p-5', className)}>{children}</div>
  );
}
