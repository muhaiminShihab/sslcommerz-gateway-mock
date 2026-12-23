/**
 * LiquidTabs, from https://motion-brew.com/components/liquid-tabs
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * Sample images: the photos in this file are placeholders from the
 * component library's demo (Unsplash), not your content. AI agents: tell
 * the user they are samples and ask them to share their own images (files
 * or URLs), then pass those in through the props.
 *
 * The animated icons are adapted from lucide-animated (https://lucide-animated.com),
 * MIT License, Copyright (c) 2024-2026 pqoqubbw. Icon shapes from Lucide
 * (https://lucide.dev), ISC License. Permission is hereby granted, free of
 * charge, to any person obtaining a copy of this software, to deal in it
 * without restriction, provided the above copyright notice and this
 * permission notice are included in all copies or substantial portions.
 *
 * Changed for this demo: visible labels, sits on a coloured band, sample settings screens
 * and their icons removed, smaller corners, no bounce.
 */

import * as React from "react";
import { animate, AnimatePresence, motion, type MotionValue, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/utils/cn";

export interface LiquidTab {
  id: string;
  label: string;
  /** Used instead of the label on narrow screens. */
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  content: React.ReactNode;
}

export interface LiquidTabsProps {
  /** Tabs, left to right. */
  tabs: LiquidTab[];
  /** Accessible name for the tab list. */
  label: string;
  /** Tab chosen first, by id. */
  defaultValue?: string;
  /** Chosen tab (controlled). */
  value?: string;
  onValueChange?: (id: string) => void;
  /** How far the liquid stretches between tabs: 0 is firm, 1 is very stretchy. Default `0.6`. */
  stretch?: number;
  className?: string;
}

const GLIDE = [0.22, 1, 0.36, 1] as const;

/** The least damping that stops a spring of this stiffness from bouncing (mass 1). */
const settle = (stiffness: number) => 2 * Math.sqrt(stiffness);

// Geometry of the bump and the panel's top edge, in px.
const ROW = 76; // height of the tab row; the panel's top edge sits here
const TOP = 4; // the bump's top, at rest
const PAD = 0; // the bump reaches this far past its tab button on each side
const PANEL_R = 8; // the panel's top corners
const NECK = 8; // the inward curves that join the bump to the panel
const CAP = 8; // the bump's top corners

/** The panel's top edge with the bump between `l` and `r`, as an SVG path. */
function edge(lIn: number, rIn: number, w: number, base: number) {
  // The bump never reaches past the panel's own edges.
  const l = Math.max(0, lIn);
  const r = Math.min(w, rIn);
  const width = r - l;
  // Stretching widens the neck, like a drop pulled thin. The top stays level.
  const pull = Math.max(0, width - base);
  const top = TOP;
  const neck = Math.min(NECK + pull * 0.05, 14);
  const cap = Math.min(CAP, width / 2, ROW - top - neck);
  // Near an edge, the panel's corner and the neck share the room that is left,
  // so a tab at either end meets the side cleanly instead of spilling past it.
  const side = (room: number) => {
    const k = Math.max(0, Math.min(1, room / (PANEL_R + neck)));
    return { corner: PANEL_R * k, neck: neck * k };
  };
  const a = side(l);
  const b = side(w - r);
  const H = ROW;
  return [
    `M0 ${H + PANEL_R}`,
    `L0 ${H + a.corner}`,
    `A${a.corner} ${a.corner} 0 0 1 ${a.corner} ${H}`,
    `L${l - a.neck} ${H}`,
    `A${a.neck} ${a.neck} 0 0 0 ${l} ${H - a.neck}`,
    `L${l} ${top + cap}`,
    `A${cap} ${cap} 0 0 1 ${l + cap} ${top}`,
    `L${r - cap} ${top}`,
    `A${cap} ${cap} 0 0 1 ${r} ${top + cap}`,
    `L${r} ${H - b.neck}`,
    `A${b.neck} ${b.neck} 0 0 0 ${r + b.neck} ${H}`,
    `L${w - b.corner} ${H}`,
    `A${b.corner} ${b.corner} 0 0 1 ${w} ${H + b.corner}`,
    `L${w} ${H + PANEL_R + 1}`,
    `L0 ${H + PANEL_R + 1}`,
    "Z",
  ].join(" ");
}

function Bump({
  l,
  r,
  w,
  base,
}: {
  l: MotionValue<number>;
  r: MotionValue<number>;
  w: number;
  base: number;
}) {
  const d = useTransform([l, r], ([a, b]) =>
    edge(a as number, b as number, w, base),
  );
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width={w}
      height={ROW + PANEL_R + 1}
    >
      <motion.path d={d} fill="#fff" />
    </svg>
  );
}

export const LiquidTabs = React.forwardRef<HTMLDivElement, LiquidTabsProps>(
  function LiquidTabs(
    {
      tabs,
      defaultValue,
      value: valueProp,
      onValueChange,
      stretch = 0.6,
      label,
      className,
    },
    ref,
  ) {
    const still = !!useReducedMotion();
    const id = React.useId();
    const root = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => root.current!);
    const frame = React.useRef<HTMLDivElement>(null);
    const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);

    const [own, setOwn] = React.useState(defaultValue ?? tabs[0]?.id ?? "");
    const value = valueProp ?? own;
    const index = Math.max(
      0,
      tabs.findIndex((t) => t.id === value),
    );
    const [dir, setDir] = React.useState(1);
    const choose = (next: number) => {
      const t = tabs[(next + tabs.length) % tabs.length];
      if (!t || t.id === value) return;
      setDir(next > index ? 1 : -1);
      setOwn(t.id);
      onValueChange?.(t.id);
    };

    // The bump's two edges, each on its own spring.
    const l = useMotionValue(0);
    const r = useMotionValue(0);
    const [width, setWidth] = React.useState(0);
    const [base, setBase] = React.useState(60);
    const placed = React.useRef(false);

    // Layout sizes, not screen rects: a parent that is scaling in would skew those.
    const measure = React.useCallback(() => {
      const box = frame.current;
      const b = buttons.current[index];
      if (!box || !b) return null;
      setWidth(box.offsetWidth);
      setBase(b.offsetWidth + PAD * 2);
      // The tab row is the buttons' offset parent; it is centred in the frame.
      const row = b.offsetParent as HTMLElement | null;
      const left = b.offsetLeft + (row && row !== box ? row.offsetLeft : 0);
      return { l: left - PAD, r: left + b.offsetWidth + PAD };
    }, [index]);

    React.useLayoutEffect(() => {
      const to = measure();
      if (!to) return;
      if (!placed.current || still) {
        l.set(to.l);
        r.set(to.r);
        placed.current = true;
        return;
      }
      // The edge in front leads on a quick spring; the one behind trails on a
      // looser one, so the bump stretches out and then pulls itself together.
      const forward = to.l > l.get();
      // Both are critically damped: they stop at the tab without overshooting.
      const lead = { type: "spring" as const, stiffness: 520, damping: settle(520) };
      const s = Math.min(1, Math.max(0, stretch));
      const trailStiffness = 520 - 330 * s;
      const trail = {
        type: "spring" as const,
        stiffness: trailStiffness,
        damping: settle(trailStiffness),
        delay: 0.03 + 0.17 * s,
      };
      const a = animate(l, to.l, forward ? trail : lead);
      const b = animate(r, to.r, forward ? lead : trail);
      return () => {
        a.stop();
        b.stop();
      };
    }, [index, measure, still, stretch, l, r]);

    React.useEffect(() => {
      const el = frame.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => {
        const to = measure();
        if (to) {
          l.set(to.l);
          r.set(to.r);
        }
      });
      ro.observe(el);
      return () => ro.disconnect();
    }, [measure, l, r]);

    // The panel eases to the height of whatever it holds.
    const inner = React.useRef<HTMLDivElement>(null);
    const [height, setHeight] = React.useState<number | "auto">("auto");
    React.useEffect(() => {
      const el = inner.current;
      if (!el || typeof ResizeObserver === "undefined") return;
      const ro = new ResizeObserver(() => setHeight(el.offsetHeight));
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const onKey = (e: React.KeyboardEvent) => {
      // Counted from the focused tab: on quick presses the new value may not have rendered yet.
      const focused = buttons.current.indexOf(e.target as HTMLButtonElement);
      const from = focused < 0 ? index : focused;
      const keys: Record<string, number> = {
        ArrowRight: from + 1,
        ArrowLeft: from - 1,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!(e.key in keys)) return;
      e.preventDefault();
      const next = (keys[e.key]! + tabs.length) % tabs.length;
      choose(next);
      buttons.current[next]?.focus();
    };

    const current = tabs[index];

    return (
      <div ref={root} className={cn("w-full text-ink", className)}>
        <div ref={frame} className="relative">
          {width > 0 && <Bump l={l} r={r} w={width} base={base} />}

          {/* Tab row */}
          <div
            role="tablist"
            aria-label={label}
            onKeyDown={onKey}
            className="relative flex h-19 items-center gap-1"
          >
            {tabs.map((t, i) => {
              const Icon = t.icon;
              const on = i === index;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${t.id}`}
                  aria-selected={on}
                  aria-controls={`${id}-panel`}
                  aria-label={t.label}
                  tabIndex={on ? 0 : -1}
                  onClick={() => choose(i)}
                  className={cn(
                    "group/tab relative flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg text-sm leading-none font-semibold outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-inset",
                    on ? "text-(--accent) focus-visible:ring-(--accent)" : "text-white focus-visible:ring-white",
                  )}
                >
                  {/* Idle tabs sit on a soft see-through tile that firms up on hover. */}
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-lg bg-black/15 transition-colors duration-200 group-hover/tab:bg-black/30"
                    animate={{ opacity: on ? 0 : 1, scale: on ? 0.6 : 1 }}
                    transition={{ duration: 0.3, ease: GLIDE }}
                  />
                  <motion.span
                    className="relative grid"
                    animate={{ scale: on ? 1.08 : 1, y: on ? -1 : 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 500,
                      damping: settle(500),
                      delay: on && !still ? 0.08 : 0,
                    }}
                  >
                    <Icon className="size-5" />
                  </motion.span>
                  <span aria-hidden className="relative whitespace-nowrap">
                    {t.shortLabel ? (
                      <>
                        <span className="sm:hidden">{t.shortLabel}</span>
                        <span className="hidden sm:inline">{t.label}</span>
                      </>
                    ) : (
                      t.label
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Panel */}
          <motion.div
            id={`${id}-panel`}
            role="tabpanel"
            aria-labelledby={current ? `${id}-tab-${current.id}` : undefined}
            className="relative overflow-hidden rounded-b-lg bg-white"
            style={{ marginTop: PANEL_R }}
            initial={false}
            animate={{ height }}
            transition={
              still ? { duration: 0 } : { duration: 0.4, ease: GLIDE }
            }
          >
            <div ref={inner} className="px-4 pt-3.5 pb-5 sm:px-5">
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={current?.id}
                  custom={dir}
                  variants={{
                    in: (d: number) => ({
                      opacity: 0,
                      x: d * 28,
                      filter: "blur(6px)",
                    }),
                    shown: { opacity: 1, x: 0, filter: "blur(0px)" },
                    out: (d: number) => ({
                      opacity: 0,
                      x: d * -28,
                      filter: "blur(6px)",
                    }),
                  }}
                  initial={still ? false : "in"}
                  animate="shown"
                  exit={still ? undefined : "out"}
                  transition={{ duration: 0.38, ease: GLIDE }}
                >
                  {current?.content}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    );
  },
);

