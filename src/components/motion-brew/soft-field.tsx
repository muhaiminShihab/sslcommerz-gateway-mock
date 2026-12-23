/**
 * PaymentForm, from https://motion-brew.com/components/payment-form
 *
 * One self contained file: the component and the cn()
 * helper. Needs React 18 or 19 and Tailwind CSS v4.
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * Changed for this demo: only the field is kept, card autofill is switched off, smaller
 * corners.
 */

import * as React from "react";
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from "motion/react";
import { cn } from "@/utils/cn";

const GLIDE = [0.22, 1, 0.36, 1] as const;
const RING = { type: "spring", stiffness: 420, damping: 34 } as const;
const SUCCESS = "#1b7a48";
const ERROR = "#b92f27";

export interface SoftFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  focused: string | null;
  setFocused: (f: string | null) => void;
  icon: React.ReactNode;
  valid: boolean;
  /** Message shown once the field has been left in a bad state. */
  error?: string;
  right?: React.ReactNode;
  disabled?: boolean;
  /** Show the error even before the field has been left, e.g. after a failed submit. */
  forceError?: boolean;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
  className?: string;
  uid: string;
  /** Room on the right for a badge as well as the check. */
  wide?: boolean;
}

/** A soft gray well: the label floats on focus, the shared ring glides in, a check pops when valid and a bad blur shakes. */
export function SoftField({
  id,
  label,
  value,
  onChange,
  focused,
  setFocused,
  icon,
  valid,
  error,
  right,
  disabled = false,
  forceError = false,
  inputProps,
  className,
  uid,
  wide,
}: SoftFieldProps) {
  const still = !!useReducedMotion();
  const [touched, setTouched] = React.useState(false);
  const shake = useAnimationControls();
  const isFocused = focused === id;
  const floated = isFocused || value.length > 0;
  const showError =
    !!error && !valid && (forceError || (touched && !isFocused && value.length > 0));
  const inputId = `${uid}-${id}`;

  return (
    <motion.div className={className}>
      <motion.div
        animate={shake}
        className={cn(
          "relative h-14 rounded-lg bg-soft transition-colors duration-200",
          !isFocused &&
            !disabled &&
            "hover:bg-soft-deep",
        )}
      >
        {isFocused && (
          <motion.span
            layoutId={`${uid}-ring`}
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-lg ring-2 ring-inset ring-(--accent)"
            transition={still ? { duration: 0 } : RING}
          />
        )}
        {showError && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-lg"
            style={{ boxShadow: `inset 0 0 0 2px ${ERROR}` }}
          />
        )}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 transition-colors duration-200",
            isFocused
              ? "text-ink"
              : "text-muted",
          )}
        >
          {/* Every icon answers focus the same way: a quick pop with a small tilt. */}
          <motion.span
            className="grid"
            initial={false}
            animate={
              isFocused && !still
                ? { scale: [1, 1.18, 1], rotate: [0, -10, 6, 0] }
                : { scale: 1, rotate: 0 }
            }
            transition={{ duration: 0.45, ease: GLIDE }}
          >
            {icon}
          </motion.span>
        </span>
        <motion.label
          htmlFor={inputId}
          className="pointer-events-none absolute left-[52px] top-1/2 origin-left -translate-y-1/2 text-sm text-muted"
          initial={false}
          animate={{ y: floated ? -11 : 0, scale: floated ? 12 / 14 : 1 }}
          transition={
            still
              ? { duration: 0 }
              : { type: "spring", stiffness: 500, damping: 34 }
          }
        >
          {label}
        </motion.label>
        <input
          id={inputId}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(id)}
          autoComplete="off"
          onBlur={() => {
            setFocused(null);
            if (value.length) setTouched(true);
            if (error && value.length && !valid && !still)
              shake.start({
                x: [0, -6, 6, -4, 4, 0],
                transition: { duration: 0.4 },
              });
          }}
          aria-invalid={showError || undefined}
          aria-describedby={showError ? `${inputId}-error` : undefined}
          className={cn(
            "absolute inset-0 w-full rounded-lg bg-transparent pb-1.5 pl-[52px] pt-5 text-base tabular-nums text-ink outline-none placeholder:text-transparent disabled:cursor-not-allowed",
            wide ? "pr-32" : "pr-14",
          )}
          {...inputProps}
        />
        <span className="pointer-events-none absolute right-5 top-1/2 flex -translate-y-1/2 items-center gap-2">
          {right}
          <AnimatePresence>
            {valid && (
              <motion.span
                key="ok"
                className="grid size-5 place-items-center"
                style={{ color: SUCCESS }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {/* A light check that draws itself in. */}
                <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                  <motion.path
                    d="M3.5 8.5 6.5 11.5 12.5 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: still ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, ease: GLIDE }}
                  />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </motion.div>
      <AnimatePresence initial={false}>
        {showError && (
          <motion.p
            id={`${inputId}-error`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: still ? 0 : 0.25, ease: GLIDE }}
            className="overflow-hidden px-5 text-sm"
            style={{ color: ERROR }}
          >
            <span className="block pt-1.5">{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
