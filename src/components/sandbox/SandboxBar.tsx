import { BookOpen, FlaskConical, SlidersHorizontal } from 'lucide-react';
import { useSandbox } from '@/hooks/useSandbox';
import { appUrl } from '@/utils/appBase';
import { ROUTES } from '@/utils/routes';

interface SandboxBarProps {
  /** Off where there is no open payment to control. */
  hasControls?: boolean;
}

/** Always visible, so no page can be mistaken for a live gateway. */
export function SandboxBar({ hasControls = true }: SandboxBarProps) {
  const { isPanelOpen, setPanelOpen } = useSandbox();

  return (
    <div className="sticky top-0 z-30 flex h-13 items-center justify-between gap-3 bg-ink px-3 text-white sm:px-5">
      <p className="flex min-w-0 items-center gap-2 text-sm">
        <FlaskConical className="size-4 shrink-0 text-sandbox" aria-hidden />
        <strong className="font-semibold text-sandbox">Demo sandbox</strong>
        <span className="hidden md:inline">No real payment is made. Do not enter real details.</span>
      </p>
      <div className="flex shrink-0">
        <a
          href={appUrl(ROUTES.docs)}
          className="hidden min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors hover:bg-white/12 focus-visible:outline-sandbox sm:inline-flex"
        >
          <BookOpen className="size-4" aria-hidden />
          API docs
        </a>
        {hasControls && (
          <button
            type="button"
            aria-expanded={isPanelOpen}
            aria-controls="sandbox-panel"
            onClick={() => setPanelOpen(!isPanelOpen)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors hover:bg-white/12 focus-visible:outline-sandbox"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Test controls
          </button>
        )}
      </div>
    </div>
  );
}
