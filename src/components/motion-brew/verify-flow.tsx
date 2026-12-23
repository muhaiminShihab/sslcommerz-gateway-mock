/**
 * VerifyFlow, from https://motion-brew.com/components/verify-flow
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * The animated icons are adapted from lucide-animated (https://lucide-animated.com),
 * MIT License, Copyright (c) 2024-2026 pqoqubbw. Icon shapes from Lucide
 * (https://lucide.dev), ISC License. Permission is hereby granted, free of
 * charge, to any person obtaining a copy of this software, to deal in it
 * without restriction, provided the above copyright notice and this
 * permission notice are included in all copies or substantial portions.
 *
 * Changed for this demo: only the checking stage is kept, the progress bar can be used on
 * its own, and the check rows come from the payment method. Smaller corners.
 */

import * as React from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/utils/cn";

gsap.registerPlugin(useGSAP);

const GLIDE = [0.22, 1, 0.36, 1] as const;
const FILL = [0.5, 1, 0.89, 1] as const;

const fmt = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** Text that rolls up and out of a soft blur whenever it changes. */
function Roll({
  children,
  still,
  className,
}: {
  children: string;
  still: boolean;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-grid overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={children}
          initial={
            still
              ? { opacity: 0 }
              : { y: "100%", opacity: 0, filter: "blur(3px)" }
          }
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={
            still
              ? { opacity: 0 }
              : { y: "-100%", opacity: 0, filter: "blur(3px)" }
          }
          transition={{ duration: still ? 0 : 0.35, ease: GLIDE }}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** A small arc that spins (GSAP). */
function Spinner({ className, still }: { className?: string; still: boolean }) {
  const ref = React.useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (!still)
        gsap.to(ref.current, {
          rotation: 360,
          duration: 0.8,
          ease: "none",
          repeat: -1,
          transformOrigin: "50% 50%",
        });
    },
    { scope: ref },
  );
  return (
    <svg ref={ref} viewBox="0 0 16 16" className={className} aria-hidden>
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="2"
      />
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="28 100"
      />
    </svg>
  );
}

/** Pill segments that fill one by one, with a rolling step count. */
export function StepProgress({
  step,
  total,
  aside,
  className,
}: {
  /** The running step, from 1. */
  step: number;
  total: number;
  /** Shown at the end of the caption row. */
  aside?: React.ReactNode;
  className?: string;
}) {
  const still = !!useReducedMotion();
  return (
    <div className={className}>
      <div className="flex gap-1.5" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className="relative h-2 flex-1 overflow-hidden rounded-full bg-soft">
            <motion.span
              className="absolute inset-0 origin-left rounded-full bg-(--accent)"
              initial={false}
              animate={{ scaleX: i < step - 1 ? 1 : i === step - 1 ? 0.5 : 0 }}
              transition={{ duration: still ? 0 : 0.8, ease: FILL }}
            />
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-sm text-muted">
        <span>
          Step{" "}
          <Roll still={still} className="align-bottom">
            {String(step)}
          </Roll>{" "}
          of {total}
        </span>
        {aside}
      </div>
    </div>
  );
}

export interface ProcessingFlowProps {
  /** Checks to run, top to bottom. */
  checks: string[];
  /** How many checks have passed; the next one is running. */
  completed: number;
  title: string;
  subtitle: string;
  className?: string;
}

/** The checking stage of VerifyFlow: a highlight slides to whichever check is running. */
export function ProcessingFlow({ checks, completed, title, subtitle, className }: ProcessingFlowProps) {
  const still = !!useReducedMotion();
  const uid = React.useId();
  const accent = "var(--color-ok)";
  const [elapsed, setElapsed] = React.useState(0);

  React.useEffect(() => {
    const id = window.setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className={cn("w-full text-ink", className)}>
      <span className="sr-only" role="status" aria-live="polite">
        {title}. {checks[completed]}
      </span>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="mt-0.5 text-muted">{subtitle}</p>
        </div>
        <span
          className="grid size-11 shrink-0 place-items-center rounded-lg bg-soft text-(--accent)"
          aria-hidden
        >
          <Spinner className="size-5" still={still} />
        </span>
      </header>

      <StepProgress
        className="mt-5"
        step={Math.min(completed + 1, checks.length)}
        total={checks.length}
        aside={
          <span className="tabular-nums" aria-hidden>
            {fmt(elapsed)
              .split("")
              .map((ch, i) => (
                <Roll key={i} still={still}>
                  {ch}
                </Roll>
              ))}
          </span>
        }
      />

      <ul className="relative mt-4 rounded-lg bg-soft p-1.5">
                  {checks.map((label, i) => {
                    const state =
                      i < completed
                        ? "passed"
                        : i === completed
                          ? "running"
                          : "queued";
                    return (
                      <li
                        key={label}
                        className="relative flex h-11 items-center justify-between px-3.5"
                      >
                        {state === "running" && (
                          <motion.span
                            layoutId={`${uid}-running`}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 36,
                            }}
                            className="absolute inset-0 rounded-md bg-white"
                          />
                        )}
                        <span
                          className={cn(
                            "relative text-base transition-colors duration-500",
                            state === "queued"
                              ? "text-muted"
                              : "text-ink",
                          )}
                        >
                          {label}
                        </span>
                        <span
                          className={cn(
                            "relative inline-flex items-center gap-1.5 text-sm",
                            state === "queued"
                              ? "text-muted"
                              : "text-muted",
                          )}
                        >
                          {state === "running" && (
                            <Spinner
                              className="size-3.5 text-(--accent)"
                              still={still}
                            />
                          )}
                          {state === "passed" && (
                            <motion.span
                              initial={still ? false : { scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{
                                type: "spring",
                                stiffness: 600,
                                damping: 20,
                              }}
                              className="size-2 rounded-full"
                              style={{ background: accent }}
                            />
                          )}
                          <Roll still={still}>
                            {state === "passed"
                              ? "Passed"
                              : state === "running"
                                ? "Checking"
                                : "Queued"}
                          </Roll>
                        </span>
                      </li>
                    );
                  })}
      </ul>
    </div>
  );
}
