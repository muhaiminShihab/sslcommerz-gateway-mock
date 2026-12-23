import type { SessionStatus } from '@/types';
import { cn } from '@/utils/cn';

const TONES: Record<SessionStatus, string> = {
  PENDING: 'bg-hold-soft text-hold',
  VALID: 'bg-ok-soft text-ok',
  VALIDATED: 'bg-ok-soft text-ok',
  FAILED: 'bg-bad-soft text-bad',
  CANCELLED: 'bg-soft text-ink',
  EXPIRED: 'bg-soft text-ink',
  UNATTEMPTED: 'bg-soft text-ink',
};

export function StatusBadge({ status }: { status: SessionStatus }) {
  return (
    <span className={cn('inline-block shrink-0 rounded-sm px-2 py-0.5 text-sm font-semibold', TONES[status])}>
      {status}
    </span>
  );
}
