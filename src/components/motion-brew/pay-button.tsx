/**
 * PaymentForm, from https://motion-brew.com/components/payment-form
 *
 * One self contained file: the component and the cn()
 * helper. Needs React 18 or 19 and Tailwind CSS v4.
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * Changed for this demo: only the button and its icons are kept, and an incomplete form can
 * still be submitted so that it shows its errors. Smaller corners.
 */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/utils/cn";

const GLIDE = [0.22, 1, 0.36, 1] as const;

/** A label that rolls up out of a blur whenever its text changes. */
function Rolling({ text, still }: { text: string; still: boolean }) {
  return (
    <span className="relative inline-grid overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          className="whitespace-nowrap"
          initial={
            still
              ? { opacity: 0 }
              : { opacity: 0, y: "70%", filter: "blur(4px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={
            still
              ? { opacity: 0 }
              : { opacity: 0, y: "-70%", filter: "blur(4px)" }
          }
          transition={{ duration: 0.32, ease: GLIDE }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** The back of a card: stripe and code box. */
export function CvcIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <rect x="2" y="4.5" width="16" height="11" rx="2.5" />
      <rect
        x="2"
        y="7"
        width="16"
        height="2.5"
        fill="currentColor"
        stroke="none"
      />
      <rect x="11" y="11" width="4.5" height="2.5" rx="0.75" />
    </svg>
  );
}

/** A lock whose shackle lifts open while the form is incomplete and snaps shut once it is ready. */
function LockIcon({ shut, still }: { shut: boolean; still: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden
    >
      <motion.path
        d="M5 7.5V5.25a3 3 0 0 1 6 0V7.5"
        initial={false}
        animate={{ y: shut ? 0 : -2.25, rotate: shut ? 0 : -14 }}
        style={{ originX: "11px", originY: "7.5px" }}
        transition={
          still
            ? { duration: 0 }
            : { type: "spring", stiffness: 600, damping: 16 }
        }
      />
      <rect
        x="3.25"
        y="7.5"
        width="9.5"
        height="6.5"
        rx="1.75"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}

/** Submit button whose lock snaps shut once the form is ready, then spins while it works. */
export function PayButton({
  label,
  pendingLabel,
  ready,
  pending,
}: {
  label: string;
  pendingLabel: string;
  ready: boolean;
  pending: boolean;
}) {
  const still = !!useReducedMotion();
  const active = ready || pending;
  return (
    <motion.button
      type="submit"
      aria-busy={pending}
      whileTap={!pending && !still ? { scale: 0.98 } : undefined}
      className={cn(
        "flex h-14 w-full items-center justify-center gap-2 rounded-lg text-base font-semibold transition-colors duration-300",
        active ? "bg-(--accent) text-white" : "bg-soft-deep text-ink",
      )}
    >
      <span className="relative grid size-4 place-items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {pending ? (
            <motion.span
              key="spin"
              className="size-4 rounded-full border-2 border-white/30 border-t-white"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1, rotate: still ? 0 : 360 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{
                rotate: { duration: 0.8, ease: "linear", repeat: Infinity },
                default: { duration: 0.2 },
              }}
            />
          ) : (
            <motion.span key="lock" className="grid" exit={{ opacity: 0, scale: 0.6 }}>
              <LockIcon shut={ready} still={still} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <Rolling text={pending ? pendingLabel : label} still={still} />
    </motion.button>
  );
}
