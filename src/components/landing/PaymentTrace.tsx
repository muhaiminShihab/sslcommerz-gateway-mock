import { FlaskConical, Server, Smartphone, type LucideIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { TRACE_OUTCOMES, type Lane, type Tone, type TraceGap, type TraceMessage } from '@/data/landing';
import { cn } from '@/utils/cn';
import { CheckoutPreview } from './CheckoutPreview';

const LANES: { id: Lane; label: string; icon: LucideIcon; className: string }[] = [
  { id: 'site', label: 'Your site', icon: Server, className: 'bg-soft' },
  { id: 'mock', label: 'This mock', icon: FlaskConical, className: 'bg-sandbox' },
  { id: 'customer', label: 'Customer', icon: Smartphone, className: 'bg-soft' },
];

/** The lanes stand on lines 2, 4 and 6 of a six-column grid. */
const LINE: Record<Lane, number> = { site: 2, mock: 4, customer: 6 };

const VALUE_TONES: Record<Tone, string> = {
  ok: 'bg-ok-soft text-ok',
  hold: 'bg-hold-soft text-hold',
  bad: 'bg-bad-soft text-bad',
  idle: 'bg-soft-deep text-ink',
};

const EASE = [0.22, 1, 0.36, 1] as const;

interface StepProps {
  number: number;
  tone: Tone;
  /** Seconds to wait before this step plays. Null: show it at once. */
  delay: number | null;
}

function Message({ number, tone, delay, step }: StepProps & { step: TraceMessage }) {
  const start = Math.min(LINE[step.from], LINE[step.to]);
  const end = Math.max(LINE[step.from], LINE[step.to]);
  const isForward = LINE[step.from] < LINE[step.to];
  const isPlaying = delay !== null;

  return (
    <motion.li
      initial={isPlaying && { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, delay: delay ?? 0 }}
      className="relative grid grid-cols-6"
    >
      <p
        style={{ gridColumn: `${start} / 7` }}
        className="ml-3 flex flex-wrap items-center gap-x-2 justify-self-start bg-white px-1 leading-6 font-semibold"
      >
        {step.title}
        {step.value && (
          <code
            className={cn(
              'rounded-sm px-1.5 font-mono text-[13px] leading-5',
              VALUE_TONES[step.value === 'SUCCESS' ? 'ok' : tone],
            )}
          >
            {step.value}
          </code>
        )}
      </p>
      <div style={{ gridColumn: `${start} / ${end}` }} className="relative row-start-2 h-6" aria-hidden>
        <motion.span
          initial={isPlaying && { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.32, delay: delay ?? 0, ease: EASE }}
          className={cn(
            'absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-brand',
            isForward ? 'mr-1.5 origin-left' : 'ml-1.5 origin-right',
          )}
        />
        <svg
          viewBox="0 0 10 12"
          className={cn('absolute top-1/2 h-3 w-2.5 -translate-y-1/2 fill-brand', isForward ? 'right-0.5' : 'left-0.5 rotate-180')}
        >
          <path d="M0 0L10 6L0 12Z" />
        </svg>
        <span
          className={cn(
            'absolute top-0 flex size-6 items-center justify-center rounded-full bg-brand text-sm leading-none font-semibold text-white',
            isForward ? 'left-0 -translate-x-1/2' : 'right-0 translate-x-1/2',
          )}
        >
          {number}
        </span>
      </div>
      <code
        style={{ gridColumn: `${start} / 7` }}
        className="row-start-3 ml-3 justify-self-start bg-white px-1 font-mono text-[13px] leading-5 wrap-anywhere text-muted"
      >
        {step.code}
      </code>
    </motion.li>
  );
}

function Gap({ delay, step }: { delay: number | null; step: TraceGap }) {
  return (
    <motion.li
      initial={delay !== null && { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, delay: delay ?? 0 }}
      className="relative flex min-h-17 items-center"
    >
      <p className="w-full rounded-lg bg-soft px-4 py-2.5 text-center text-muted">{step.missing}</p>
    </motion.li>
  );
}

/** One payment from start to end. The reader decides how it ends. */
export function PaymentTrace() {
  const isStill = useReducedMotion();
  const [outcome, setOutcome] = useState(TRACE_OUTCOMES[0]);
  // The first view is complete. Only a choice plays the steps in order.
  const [hasChosen, setChosen] = useState(false);
  const isPlaying = hasChosen && !isStill;

  return (
    <div className="overflow-hidden rounded-2xl bg-white">
      <div className="flex flex-col gap-3 bg-ink p-4 text-white lg:flex-row lg:items-center lg:justify-between lg:px-6">
        <h2 id="how-it-works-heading" className="text-xl font-semibold">
          Follow one payment
        </h2>
        <fieldset className="min-w-0 lg:flex lg:items-center lg:gap-3">
          <legend className="contents text-sm font-semibold text-sandbox">
            <span className="mb-1.5 block text-sm font-semibold text-sandbox lg:mb-0">Choose how it ends</span>
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {TRACE_OUTCOMES.map((item) => (
              <label
                key={item.id}
                className="flex min-h-11 items-center rounded-lg bg-white/12 px-3.5 font-semibold transition-colors duration-150 hover:bg-white/20 has-checked:bg-sandbox has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white"
              >
                <input
                  type="radio"
                  name="trace-outcome"
                  className="sr-only"
                  checked={item.id === outcome.id}
                  onChange={() => {
                    setOutcome(item);
                    setChosen(true);
                  }}
                />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-6 p-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8 lg:p-6">
        <CheckoutPreview outcome={outcome} />

        <div className="flex min-w-0 flex-col">
          <ul className="grid grid-cols-3" aria-label="Who takes part">
            {LANES.map(({ id, label, icon: Icon, className }) => (
              <li key={id} className="flex justify-center">
                <span
                  className={cn(
                    'inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold whitespace-nowrap sm:px-4 sm:text-base',
                    className,
                  )}
                >
                  <Icon className="hidden size-4 sm:block" aria-hidden />
                  {label}
                </span>
              </li>
            ))}
          </ul>

          <div className="relative flex-1">
            <div aria-hidden className="absolute inset-0 grid grid-cols-3">
              {LANES.map((lane) => (
                <span key={lane.id} className="mx-auto h-full w-0.5 bg-line" />
              ))}
            </div>
            <ol key={outcome.id} className="relative space-y-2.5 py-4">
              {outcome.steps.map((step, index) => {
                const delay = isPlaying ? index * 0.16 : null;
                if ('missing' in step) return <Gap key={index} delay={delay} step={step} />;
                // Steps that do not happen are not counted.
                const number = outcome.steps.slice(0, index + 1).filter((item) => !('missing' in item)).length;
                return <Message key={index} number={number} tone={outcome.tone} delay={delay} step={step} />;
              })}
            </ol>
          </div>

          <p aria-live="polite" className="rounded-lg bg-brand-soft px-4 py-3">
            <strong className="font-semibold text-brand">What your code should do: </strong>
            {outcome.advice}
          </p>
        </div>
      </div>
    </div>
  );
}
