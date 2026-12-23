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
 * Changed for this demo: only the seal is kept, with a cross and a bar beside the check.
 */

import * as React from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useReducedMotion } from "motion/react";

gsap.registerPlugin(useGSAP);

/** Scalloped seal outline, centred in a 100 by 100 box. */
function sealPath(bumps = 9, depth = 0.085, r = 42) {
  const pts: string[] = [];
  for (let i = 0; i <= 180; i++) {
    const t = (i / 180) * Math.PI * 2;
    const rr = r * (1 + depth * Math.cos(bumps * t));
    pts.push(
      `${(50 + Math.cos(t) * rr).toFixed(2)} ${(50 + Math.sin(t) * rr).toFixed(2)}`,
    );
  }
  return `M${pts.join(" L")}Z`;
}
const SEAL = sealPath();

export type SealKind = "check" | "cross" | "bar";

const MARKS: Record<SealKind, string> = {
  check: "M44 61l11 11 22-23",
  cross: "M47 47l26 26M73 47L47 73",
  bar: "M44 60h32",
};

/** Seal that spins in and draws its mark. A check also bursts sparks. One GSAP timeline on mount. */
export function ResultSeal({ kind, accent }: { kind: SealKind; accent: string }) {
  const still = !!useReducedMotion();
  const ref = React.useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      const q = (sel: string) => ref.current!.querySelectorAll(sel);
      if (still) {
        gsap.set(q(".seal-tick"), { strokeDashoffset: 0 });
        return;
      }
      gsap
        .timeline({ delay: 0.15 })
        .from(q(".seal"), {
          scale: 0,
          rotation: -60,
          svgOrigin: "60 60",
          duration: 0.7,
          ease: "back.out(1.9)",
        })
        .to(
          q(".seal-tick"),
          { strokeDashoffset: 0, duration: 0.35, ease: "power2.out" },
          0.32,
        )
        .to(
          q(".seal-wrap"),
          { y: -3, duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true },
          1.1,
        );
      if (kind !== "check") return;
      gsap
        .timeline({ delay: 0.15 })
        .fromTo(
          q(".spark"),
          {
            autoAlpha: 1,
            attr: { "stroke-dashoffset": 1 },
            scale: 0.6,
            svgOrigin: "60 60",
          },
          {
            attr: { "stroke-dashoffset": 0 },
            scale: 1,
            duration: 0.35,
            ease: "power3.out",
            stagger: 0.02,
          },
          0.28,
        )
        .to(
          q(".spark"),
          {
            autoAlpha: 0,
            scale: 1.18,
            svgOrigin: "60 60",
            duration: 0.45,
            ease: "power2.in",
            stagger: 0.02,
          },
          0.62,
        )
        .fromTo(
          q(".dot"),
          { autoAlpha: 1, scale: 0.3, svgOrigin: "60 60" },
          {
            scale: 1.35,
            autoAlpha: 0,
            duration: 0.9,
            ease: "power2.out",
            stagger: 0.03,
          },
          0.3,
        );
    },
    { scope: ref },
  );
  const sparks = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2 + 0.2;
    return {
      x1: 60 + Math.cos(a) * 48,
      y1: 60 + Math.sin(a) * 48,
      x2: 60 + Math.cos(a) * 58,
      y2: 60 + Math.sin(a) * 58,
    };
  });
  const dots = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    return { cx: 60 + Math.cos(a) * 54, cy: 60 + Math.sin(a) * 54 };
  });
  return (
    <svg
      ref={ref}
      viewBox="0 0 120 120"
      className="size-[104px] overflow-visible"
      aria-hidden
    >
      {sparks.map((p, i) => (
        <line
          key={i}
          className="spark"
          {...p}
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          style={{ visibility: "hidden" }}
        />
      ))}
      {dots.map((p, i) => (
        <circle
          key={i}
          className="dot"
          {...p}
          r="2.4"
          fill={i % 2 ? "#f5c542" : accent}
          style={{ visibility: "hidden" }}
        />
      ))}
      <g className="seal-wrap">
        <g className="seal">
          <path d={SEAL} transform="translate(10 10)" fill={accent} />
          <path
            className="seal-tick"
            d={MARKS[kind]}
            fill="none"
            stroke="#fff"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="1"
          />
        </g>
      </g>
    </svg>
  );
}
