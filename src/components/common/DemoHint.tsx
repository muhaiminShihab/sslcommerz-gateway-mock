import { FlaskConical } from 'lucide-react';
import type { ReactNode } from 'react';

interface DemoHintProps {
  children: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

/** Marks a predefined test value and offers to fill it in. */
export function DemoHint({ children, actionLabel, onAction }: DemoHintProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-hold-soft py-1.5 pr-1.5 pl-5 text-left text-sm text-hold">
      <FlaskConical className="size-4 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1 py-1.5">{children}</p>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="min-h-11 shrink-0 rounded-md bg-white px-4 font-semibold text-ink transition duration-150 hover:bg-canvas active:scale-95"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
