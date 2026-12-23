import { FlaskConical } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { OUTCOME_OPTIONS } from '@/data/sandbox';
import { useSandbox } from '@/hooks/useSandbox';
import { cn } from '@/utils/cn';

interface OutcomePickerProps {
  legend: ReactNode;
  className?: string;
}

/** Sets how the next payment ends: success, failure or cancelled. */
export function OutcomePicker({ legend, className }: OutcomePickerProps) {
  // The panel and a payment page can show this together, so each needs its own radio group.
  const groupName = useId();
  const { settings, updateSettings } = useSandbox();

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      <div className={cn('grid grid-cols-3 gap-1 rounded-lg bg-soft p-1', className)}>
        {OUTCOME_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 items-center justify-center rounded-md text-sm font-semibold text-muted transition-colors has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name={groupName}
              className="sr-only"
              checked={settings.outcome === option.value}
              onChange={() => updateSettings({ outcome: option.value })}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The same choice on a payment page, marked as a test aid. Goes just before the final step. */
export function PageOutcomePicker({ className }: { className?: string }) {
  return (
    <div className={cn('rounded-lg bg-hold-soft p-1.5 pt-2.5 text-left', className)}>
      <OutcomePicker
        className="bg-white"
        legend={
          <span className="flex items-center gap-2 pl-3.5 text-hold">
            <FlaskConical className="size-4 shrink-0" aria-hidden />
            Demo payment result
          </span>
        }
      />
    </div>
  );
}
