/**
 * OtpCode, from https://motion-brew.com/components/otp-code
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
 * Changed for this demo: no code autofill, demo copy, a slot for the demo code, and the
 * "remember this device" screen removed. Smaller corners.
 */

import * as React from "react";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { AnimatePresence, motion, type Transition, useAnimation, useAnimationControls, useInView, useReducedMotion, type Variants } from "motion/react";
import { cn } from "@/utils/cn";


// Animated icon: smartphone-nfc
const SmartphoneNfcIcon = (() => {
interface SmartphoneNfcIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface SmartphoneNfcIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const PATH_VARIANTS: Variants = {
  normal: {
    opacity: 1,
    transition: {
      duration: 0.4,
    },
  },
  fadeOut: {
    opacity: 0,
    transition: { duration: 0.3 },
  },
  fadeIn: (i: number) => ({
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 20,
      delay: i * 0.1,
    },
  }),
};

const SmartphoneNfcIcon = forwardRef<
  SmartphoneNfcIconHandle,
  SmartphoneNfcIconProps
>(({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
  const controls = useAnimation();
  const isControlledRef = useRef(false);

  useImperativeHandle(ref, () => {
    isControlledRef.current = true;
    return {
      startAnimation: async () => {
        await controls.start("fadeOut");
        controls.start("fadeIn");
      },
      stopAnimation: () => controls.start("normal"),
    };
  });

  const handleMouseEnter = useCallback(
    async (e: React.MouseEvent<HTMLSpanElement>) => {
      if (isControlledRef.current) {
        onMouseEnter?.(e);
      } else {
        await controls.start("fadeOut");
        controls.start("fadeIn");
      }
    },
    [controls, onMouseEnter]
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLSpanElement>) => {
      if (isControlledRef.current) {
        onMouseLeave?.(e);
      } else {
        controls.start("normal");
      }
    },
    [controls, onMouseLeave]
  );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

  return (
    <span
      ref={wrap}
      className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
      style={size ? { width: size, height: size, ...style } : style}
      onMouseEnter={hosted ? undefined : handleMouseEnter}
      onMouseLeave={hosted ? undefined : handleMouseLeave}
      {...props}
    >
      <svg
        fill="none"
        height={size}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth ?? 2}
        viewBox="0 0 24 24"
        width={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect height="12" rx="1" width="7" x="2" y="6" />
        <motion.path
          animate={controls}
          custom={0}
          d="M13 8.32a7.43 7.43 0 0 1 0 7.36"
          initial={{ opacity: 1 }}
          variants={PATH_VARIANTS}
        />
        <motion.path
          animate={controls}
          custom={1}
          d="M16.46 6.21a11.76 11.76 0 0 1 0 11.58"
          initial={{ opacity: 1 }}
          variants={PATH_VARIANTS}
        />
        <motion.path
          animate={controls}
          custom={2}
          d="M19.91 4.1a15.91 15.91 0 0 1 .01 15.8"
          initial={{ opacity: 1 }}
          variants={PATH_VARIANTS}
        />
      </svg>
    </span>
  );
});

SmartphoneNfcIcon.displayName = "SmartphoneNfcIcon";
  return SmartphoneNfcIcon;
})();

// Animated icon: loader-circle
const LoaderCircleIcon = (() => {
interface LoaderCircleIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface LoaderCircleIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const G_VARIANTS: Variants = {
  normal: { rotate: 0 },
  animate: {
    rotate: 360,
    transition: {
      repeat: Number.POSITIVE_INFINITY,
      duration: 0.8,
      ease: "linear",
    },
  },
};

const DEFAULT_TRANSITION: Transition = {
  type: "spring",
  stiffness: 50,
  damping: 10,
};

const LoaderCircleIcon = forwardRef<
  LoaderCircleIconHandle,
  LoaderCircleIconProps
>(({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
  const controls = useAnimation();
  const isControlledRef = useRef(false);

  useImperativeHandle(ref, () => {
    isControlledRef.current = true;

    return {
      startAnimation: () => controls.start("animate"),
      stopAnimation: () => controls.start("normal"),
    };
  });

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent<HTMLSpanElement>) => {
      if (isControlledRef.current) {
        onMouseEnter?.(e);
      } else {
        controls.start("animate");
      }
    },
    [controls, onMouseEnter]
  );

  const handleMouseLeave = useCallback(
    (e: React.MouseEvent<HTMLSpanElement>) => {
      if (isControlledRef.current) {
        onMouseLeave?.(e);
      } else {
        controls.start("normal");
      }
    },
    [controls, onMouseLeave]
  );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

  return (
    <span
      ref={wrap}
      className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
      style={size ? { width: size, height: size, ...style } : style}
      onMouseEnter={hosted ? undefined : handleMouseEnter}
      onMouseLeave={hosted ? undefined : handleMouseLeave}
      {...props}
    >
      <svg
        fill="none"
        height={size}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth ?? 2}
        viewBox="0 0 24 24"
        width={size}
        xmlns="http://www.w3.org/2000/svg"
      >
        <motion.path
          animate={controls}
          d="M21 12a9 9 0 1 1-6.219-8.56"
          style={{ transformOrigin: "12px 12px" }}
          transition={DEFAULT_TRANSITION}
          variants={G_VARIANTS}
        />
      </svg>
    </span>
  );
});

LoaderCircleIcon.displayName = "LoaderCircleIcon";
  return LoaderCircleIcon;
})();

// Animated icon: badge-alert
const BadgeAlertIcon = (() => {
interface BadgeAlertIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface BadgeAlertIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const ICON_VARIANTS: Variants = {
  normal: { scale: 1, rotate: 0 },
  animate: {
    scale: [1, 1.1, 1.1, 1.1, 1],
    rotate: [0, -3, 3, -2, 2, 0],
    transition: {
      duration: 0.5,
      times: [0, 0.2, 0.4, 0.6, 1],
      ease: "easeInOut",
    },
  },
};
const BadgeAlertIcon = forwardRef<BadgeAlertIconHandle, BadgeAlertIconProps>(
  ({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
    const controls = useAnimation();
    const isControlledRef = useRef(false);

    useImperativeHandle(ref, () => {
      isControlledRef.current = true;

      return {
        startAnimation: () => controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleMouseEnter = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseEnter?.(e);
        } else {
          controls.start("animate");
        }
      },
      [controls, onMouseEnter]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseLeave?.(e);
        } else {
          controls.start("normal");
        }
      },
      [controls, onMouseLeave]
    );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

    return (
      <span
        ref={wrap}
        className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
        style={size ? { width: size, height: size, ...style } : style}
        onMouseEnter={hosted ? undefined : handleMouseEnter}
        onMouseLeave={hosted ? undefined : handleMouseLeave}
        {...props}
      >
        <motion.svg
          animate={controls}
          fill="none"
          height={size}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth ?? 2}
          variants={ICON_VARIANTS}
          viewBox="0 0 24 24"
          width={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </motion.svg>
      </span>
    );
  }
);

BadgeAlertIcon.displayName = "BadgeAlertIcon";
  return BadgeAlertIcon;
})();

// Animated icon: circle-check
const CircleCheckIcon = (() => {
interface CircleCheckIconHandle {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface CircleCheckIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const PATH_VARIANTS: Variants = {
  normal: {
    opacity: 1,
    pathLength: 1,
    transition: {
      duration: 0.3,
      opacity: { duration: 0.1 },
    },
  },
  animate: {
    opacity: [0, 1],
    pathLength: [0, 1],
    transition: {
      duration: 0.4,
      opacity: { duration: 0.1 },
    },
  },
};

const CircleCheckIcon = forwardRef<CircleCheckIconHandle, CircleCheckIconProps>(
  ({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
    const controls = useAnimation();
    const isControlledRef = useRef(false);

    useImperativeHandle(ref, () => {
      isControlledRef.current = true;

      return {
        startAnimation: () => controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleMouseEnter = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseEnter?.(e);
        } else {
          controls.start("animate");
        }
      },
      [controls, onMouseEnter]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) {
          onMouseLeave?.(e);
        } else {
          controls.start("normal");
        }
      },
      [controls, onMouseLeave]
    );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

    return (
      <span
        ref={wrap}
        className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
        style={size ? { width: size, height: size, ...style } : style}
        onMouseEnter={hosted ? undefined : handleMouseEnter}
        onMouseLeave={hosted ? undefined : handleMouseLeave}
        {...props}
      >
        <svg
          fill="none"
          height={size}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth ?? 2}
          viewBox="0 0 24 24"
          width={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="12" cy="12" r="10" />
          <motion.path
            animate={controls}
            d="m9 12 2 2 4-4"
            initial="normal"
            variants={PATH_VARIANTS}
          />
        </svg>
      </span>
    );
  }
);

CircleCheckIcon.displayName = "CircleCheckIcon";
  return CircleCheckIcon;
})();

// Animated icon: refresh-cw
const RefreshCWIcon = (() => {
interface RefreshCCWIconWIcon {
  startAnimation: () => void;
  stopAnimation: () => void;
}

interface RefreshCCWIcoWIcon extends React.HTMLAttributes<HTMLSpanElement> {
  /** Size in px; by default it follows className, like a lucide icon. */
  size?: number;
  /** Play while true; when set, hover no longer drives it. */
  active?: boolean;
  /** Line weight, like a lucide icon's. Default `2`. */
  strokeWidth?: number | string;
}

const RefreshCWIcon = forwardRef<RefreshCCWIconWIcon, RefreshCCWIcoWIcon>(
  ({ onMouseEnter, onMouseLeave, className, size, active, style, strokeWidth, ...props }, ref) => {
    const controls = useAnimation();
    const isControlledRef = useRef(false);

    useImperativeHandle(ref, () => {
      isControlledRef.current = true;
      return {
        startAnimation: () => controls.start("animate"),
        stopAnimation: () => controls.start("normal"),
      };
    });

    const handleMouseEnter = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) onMouseEnter?.(e);
        else controls.start("animate");
      },
      [controls, onMouseEnter]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLSpanElement>) => {
        if (isControlledRef.current) onMouseLeave?.(e);
        else controls.start("normal");
      },
      [controls, onMouseLeave]
    );
    // Play with the nearest interactive parent, or whenever `active` is set.
    // Reduced motion keeps the icon still.
    const wrap = useRef<HTMLSpanElement>(null);
    const reduced = useReducedMotion();
    const [hosted, setHosted] = useState(false);
    useEffect(() => {
      const fake = {} as React.MouseEvent<HTMLSpanElement>;
      if (reduced) {
        setHosted(true);
        return;
      }
      if (active !== undefined) {
        setHosted(true);
        (active ? handleMouseEnter : handleMouseLeave)(fake);
        return;
      }
      const host = wrap.current?.parentElement?.closest<HTMLElement>("button, a, [role=button], [role=menuitem], [role=tab], [role=switch], [role=radio], label");
      setHosted(!!host);
      if (!host) return;
      const on = () => handleMouseEnter(fake);
      const off = () => handleMouseLeave(fake);
      host.addEventListener("pointerenter", on);
      host.addEventListener("pointerleave", off);
      return () => {
        host.removeEventListener("pointerenter", on);
        host.removeEventListener("pointerleave", off);
      };
    }, [active, reduced, handleMouseEnter, handleMouseLeave]);

    return (
      <span
        ref={wrap}
        className={cn("inline-grid size-6 shrink-0 place-items-center align-middle [&>svg]:size-full", className)}
        style={size ? { width: size, height: size, ...style } : style}
        onMouseEnter={hosted ? undefined : handleMouseEnter}
        onMouseLeave={hosted ? undefined : handleMouseLeave}
        {...props}
      >
        <motion.svg
          animate={controls}
          fill="none"
          height={size}
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={strokeWidth ?? 2}
          transition={{ type: "spring", stiffness: 250, damping: 25 }}
          variants={{
            normal: { rotate: "0deg" },
            animate: { rotate: "50deg" },
          }}
          viewBox="0 0 24 24"
          width={size}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
          <path d="M8 16H3v5" />
        </motion.svg>
      </span>
    );
  }
);

RefreshCWIcon.displayName = "RefreshCWIcon";
  return RefreshCWIcon;
})();

type Status = "idle" | "checking" | "success" | "error";

export interface OtpCodeProps {
  title: string;
  /** Line under the title. */
  subtitle: React.ReactNode;
  /** Number of digits, 3 to 8. Default `6`. */
  length?: number;
  /** Seconds before the code can be sent again. Default `30`. */
  resendAfter?: number;
  /** Shown after a wrong code. */
  errorText: string;
  /** Shown for a moment after a resend. */
  resentText?: string;
  /** Returns true when a complete code is right. */
  verify: (code: string) => boolean;
  /** Called once a code has passed and the green boxes have been seen. */
  onVerified: () => void;
  /** Extra content under the boxes. Call `enter` to type a code for the person. */
  hint?: (enter: (code: string) => void) => React.ReactNode;
  className?: string;
}

const GLIDE = [0.22, 1, 0.36, 1] as const;
const INK = "#1c2738";
const GOOD = "#1b7a48";
const BAD = "#b92f27";

function Box({
  index,
  char,
  active,
  status,
  still,
  count,
  shown,
}: {
  index: number;
  char: string;
  active: boolean;
  status: Status;
  still: boolean;
  count: number;
  /** The card has scrolled into view: boxes drop in one after another. */
  shown: boolean;
}) {
  const filled = char !== "";
  const tone = status === "success" ? GOOD : status === "error" ? BAD : INK;
  return (
    <motion.div
      // The wave while checking, then a stagger of colour for the result.
      initial={still ? false : { opacity: 0, scale: 0.8 }}
      animate={{
        y: status === "checking" && !still ? [0, -5, 0] : 0,
        opacity: shown ? 1 : 0,
        scale: shown ? 1 : 0.8,
      }}
      transition={{
        y:
          status === "checking"
            ? {
                duration: 0.6,
                repeat: Infinity,
                repeatDelay: 0.25,
                delay: index * 0.07,
                ease: "easeInOut",
              }
            : { type: "spring", stiffness: 500, damping: 26 },
        opacity: { duration: 0.35, delay: still ? 0 : 0.35 + index * 0.05 },
        scale: {
          type: "spring",
          stiffness: 420,
          damping: 22,
          delay: still ? 0 : 0.35 + index * 0.05,
        },
      }}
      className={cn(
        "relative grid h-14 min-w-0 max-w-[52px] flex-1 place-items-center rounded-lg text-2xl font-semibold tabular-nums transition-[background-color,box-shadow] duration-300",
        active
          ? "bg-white shadow-[0_0_0_2px_var(--accent)]"
          : filled
            ? "bg-white shadow-[0_0_0_1.5px_var(--color-control)]"
            : "bg-soft",
      )}
      style={
        status === "success" || status === "error"
          ? {
              boxShadow: `0 0 0 1.5px ${tone}`,
              backgroundColor:
                status === "success"
                  ? "rgba(38,154,90,0.06)"
                  : "rgba(214,69,69,0.05)",
              transitionDelay: `${index * (still ? 0 : 0.05)}s`,
            }
          : undefined
      }
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {filled && (
          <motion.span
            key={`${index}-${char}`}
            initial={
              still
                ? false
                : { y: 12, scale: 0.6, opacity: 0, filter: "blur(4px)" }
            }
            animate={{
              y: 0,
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
              color: tone,
            }}
            exit={
              still
                ? undefined
                : {
                    y: 14,
                    opacity: 0,
                    filter: "blur(4px)",
                    transition: {
                      duration: 0.25,
                      delay: (count - 1 - index) * 0.04,
                    },
                  }
            }
            transition={{
              type: "spring",
              stiffness: 520,
              damping: 24,
              color: { duration: 0.3, delay: index * (still ? 0 : 0.05) },
            }}
            className="leading-none"
          >
            {char}
          </motion.span>
        )}
      </AnimatePresence>
      {active && !still && (
        <motion.span
          aria-hidden
          className="absolute h-6 w-[2px] rounded-full bg-ink"
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={{
            duration: 1,
            repeat: Infinity,
            times: [0, 0.5, 0.5, 1],
          }}
        />
      )}
    </motion.div>
  );
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const OtpCode = React.forwardRef<HTMLDivElement, OtpCodeProps>(
  function OtpCode(
    {
      title,
      subtitle,
      length: lengthProp = 6,
      resendAfter = 30,
      errorText,
      resentText = "Code sent again",
      verify,
      onVerified,
      hint,
      className,
    },
    ref,
  ) {
    const length = Math.max(3, Math.min(8, Math.round(lengthProp)));
    const still = !!useReducedMotion();
    const id = React.useId();
    const root = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => root.current!);
    const input = React.useRef<HTMLInputElement>(null);
    const seen = useInView(root, { once: true, amount: 0.1 });

    const [value, setValue] = React.useState("");
    const [focused, setFocused] = React.useState(false);
    const [status, setStatus] = React.useState<Status>("idle");
    const [error, setError] = React.useState<string | null>(null);
    const shake = useAnimationControls();
    // Appearance: the card rises in, then its pieces follow one after another.
    const appear = seen || still;
    const enter = (delay: number) => ({
      initial: still
        ? (false as const)
        : { opacity: 0, y: 10, filter: "blur(4px)" },
      animate: appear ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined,
      transition: { duration: 0.45, ease: GLIDE, delay: still ? 0 : delay },
    });
    // The card's height follows its content, so the switch to the taller confirmation glides.
    const stack = React.useRef<HTMLDivElement>(null);
    const [height, setHeight] = React.useState<number | "auto">("auto");
    React.useEffect(() => {
      const el = stack.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
      ro.observe(el);
      return () => ro.disconnect();
    }, []);
    const entry = React.useRef<HTMLDivElement>(null);
    React.useEffect(() => {
      if (entry.current) entry.current.inert = status === "success";
    }, [status]);

    // A new length starts over.
    React.useEffect(() => {
      setValue("");
      setStatus("idle");
      setError(null);
    }, [length]);

    React.useEffect(() => {
      if (seen) input.current?.focus({ preventScroll: true });
    }, [seen]);

    // Hands over after the boxes have gone green. The ref keeps a re-render from restarting the wait.
    const handOver = React.useRef(onVerified);
    handOver.current = onVerified;
    React.useEffect(() => {
      if (status !== "success") return;
      const t = window.setTimeout(() => handOver.current(), still ? 200 : 800);
      return () => window.clearTimeout(t);
    }, [status, still]);

    const check = React.useCallback(
      async (code: string) => {
        setStatus("checking");
        setError(null);
        await wait(still ? 0 : 600);
        if (verify(code)) {
          setStatus("success");
          input.current?.blur();
          return;
        }
        setStatus("error");
        setError(errorText);
        if (!still)
          void shake.start({
            x: [0, -9, 9, -6, 6, -3, 0],
            transition: { duration: 0.5 },
          });
        // Let the red read, then clear for the next try.
        await wait(still ? 300 : 1100);
        setValue("");
        setStatus("idle");
        input.current?.focus({ preventScroll: true });
      },
      [verify, errorText, still, shake],
    );

    const onChange = (raw: string) => {
      if (status === "checking" || status === "success") return;
      const next = raw.replace(/\D/g, "").slice(0, length);
      setValue(next);
      if (status === "error") setStatus("idle");
      if (next.length === length) void check(next);
    };

    // Resend countdown.
    const [left, setLeft] = React.useState(resendAfter);
    const [spin, setSpin] = React.useState(false);
    const [sent, setSent] = React.useState(false);
    React.useEffect(() => setLeft(resendAfter), [resendAfter]);
    React.useEffect(() => {
      if (!seen || left <= 0 || status === "success") return;
      const t = window.setTimeout(() => setLeft((s) => s - 1), 1000);
      return () => window.clearTimeout(t);
    }, [left, seen, status]);
    const resend = async () => {
      setSpin(true);
      try {
        await wait(700);
        setSent(true);
        setValue("");
        setError(null);
        setStatus("idle");
        setLeft(resendAfter);
        input.current?.focus({ preventScroll: true });
        window.setTimeout(() => setSent(false), 2200);
      } finally {
        setSpin(false);
      }
    };

    const first = length >= 4 ? Math.ceil(length / 2) : length;
    const chars = Array.from({ length }, (_, i) => value[i] ?? "");
    const activeIndex =
      focused && status === "idle" ? Math.min(value.length, length - 1) : -1;

    const done = status === "success";
    const mm = Math.floor(Math.max(0, left) / 60);
    const ss = String(Math.max(0, left) % 60).padStart(2, "0");

    return (
      <motion.div
        ref={root}
        initial={
          still
            ? false
            : { opacity: 0, y: 20, scale: 0.98, filter: "blur(6px)" }
        }
        animate={
          seen || still
            ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
            : undefined
        }
        transition={{ duration: 0.6, ease: GLIDE }}
        className={cn(
          "@container relative w-full overflow-hidden bg-white text-ink",
          className,
        )}
      >
        {/* Both views share one grid cell; the card eases to whichever is taller. */}
        <motion.div
          initial={false}
          animate={{ height }}
          transition={still ? { duration: 0 } : { duration: 0.45, ease: GLIDE }}
        >
          <div ref={stack} className="grid grid-cols-[minmax(0,1fr)]">
            {/* Code entry. Once the code passes, the boxes go green for a beat and
            this whole view softens away for the confirmation. */}
            <motion.div
              ref={entry}
              aria-hidden={done || undefined}
              className="col-start-1 row-start-1"
            >
              {/* Header */}
              <div className="flex flex-col items-center text-center">
                <motion.span
                  initial={
                    still ? false : { scale: 0.5, opacity: 0, rotate: -12 }
                  }
                  animate={
                    appear ? { scale: 1, opacity: 1, rotate: 0 } : undefined
                  }
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 18,
                    delay: still ? 0 : 0.1,
                  }}
                  className="grid size-14 place-items-center rounded-lg bg-soft text-(--accent)"
                >
                  <SmartphoneNfcIcon
                    className="size-6"
                    active={seen && status === "idle" && value.length === 0}
                  />
                </motion.span>
                <motion.h3
                  {...enter(0.18)}
                  className="mt-5 text-2xl font-semibold tracking-tight"
                >
                  {title}
                </motion.h3>
                <motion.p
                  {...enter(0.25)}
                  id={`${id}-sub`}
                  className="mt-1.5 text-sm leading-relaxed text-muted"
                >
                  {subtitle}
                </motion.p>
              </div>

              {/* Code boxes: one real input under them handles typing, paste and autofill. */}
              <motion.div
                animate={shake}
                className="relative mt-7"
                onPointerDown={(e) => {
                  e.preventDefault();
                  input.current?.focus();
                }}
              >
                <input
                  ref={input}
                  id={`${id}-code`}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  inputMode="numeric"
                  autoComplete="off"
                  pattern="[0-9]*"
                  maxLength={length}
                  disabled={status === "success"}
                  aria-label={`${length} digit verification code`}
                  aria-describedby={`${id}-sub${error ? ` ${id}-error` : ""}`}
                  aria-invalid={status === "error" || undefined}
                  className="absolute inset-0 z-10 size-full cursor-text opacity-0"
                  style={{ caretColor: "transparent" }}
                />
                <div
                  className="flex items-center justify-center gap-2"
                  aria-hidden
                >
                  {chars.slice(0, first).map((c, i) => (
                    <Box
                      key={i}
                      index={i}
                      char={c}
                      active={activeIndex === i}
                      status={status}
                      still={still}
                      count={length}
                      shown={appear}
                    />
                  ))}
                  {first < length && (
                    <span className="mx-1 h-[2px] w-3 shrink-0 rounded-full bg-ink/20" />
                  )}
                  {chars.slice(first).map((c, j) => {
                    const i = first + j;
                    return (
                      <Box
                        key={i}
                        index={i}
                        char={c}
                        active={activeIndex === i}
                        status={status}
                          still={still}
                        count={length}
                        shown={appear}
                      />
                    );
                  })}
                </div>
              </motion.div>

              {/* Status line */}
              <div
                className="mt-4 flex min-h-5 items-center justify-center text-sm"
                aria-live="polite"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {status === "checking" && (
                    <motion.span
                      key="checking"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-2 text-muted"
                    >
                      <LoaderCircleIcon className="size-4" active />
                      Checking code
                    </motion.span>
                  )}
                  {error && status !== "checking" && (
                    <motion.span
                      key="error"
                      id={`${id}-error`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-2"
                      style={{ color: BAD }}
                    >
                      <BadgeAlertIcon className="size-4" active />
                      {error}
                    </motion.span>
                  )}
                  {status === "success" && (
                    <motion.span
                      key="ok"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 font-medium"
                      style={{ color: GOOD }}
                    >
                      Code accepted
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {hint && <div className="mt-4">{hint(onChange)}</div>}

              {/* Resend */}
              <motion.div
                {...enter(0.35 + length * 0.05)}
                className="mt-4 flex items-center justify-center border-t border-ink/[0.07] pt-3 text-sm text-muted"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {sent ? (
                    <motion.span
                      key="sent"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-1.5 font-medium"
                      style={{ color: GOOD }}
                    >
                      <CircleCheckIcon className="size-4" active />
                      {resentText}
                    </motion.span>
                  ) : left > 0 ? (
                    <motion.span
                      key="wait"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                    >
                      Didn't get it? Resend in{" "}
                      <span className="font-medium tabular-nums text-ink">
                        {mm}:{ss}
                      </span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="resend"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-1"
                    >
                      Didn't get it?
                      <motion.button
                        type="button"
                        onClick={resend}
                        disabled={spin}
                        whileTap={still ? undefined : { scale: 0.95 }}
                        className="flex cursor-pointer items-center gap-1.5 min-h-11 rounded-lg px-3 font-semibold text-ink outline-none transition-colors hover:bg-ink/[0.05] disabled:cursor-wait focus-visible:ring-2 focus-visible:ring-(--accent)"
                      >
                        <RefreshCWIcon
                          className="size-3.5"
                          active={spin || undefined}
                        />
                        Resend code
                      </motion.button>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>

          </div>
        </motion.div>
      </motion.div>
    );
  },
);

