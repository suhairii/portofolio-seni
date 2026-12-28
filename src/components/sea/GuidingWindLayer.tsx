"use client";

import { useReducedMotion } from "motion/react";

/**
 * Refined Guiding Wind (Kaze) layer.
 * Ultra-light CSS stroke-dashoffset silk streams; fewer streams on mobile for 60fps.
 */
export function GuidingWindLayer() {
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="kazeA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.56" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M-120 264 C220 206, 480 288, 820 218 C1080 162, 1290 210, 1560 158"
          stroke="url(#kazeA)"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="kaze-wind-1"
        />
        <path
          d="M-140 282 C210 226, 470 308, 810 238 C1070 184, 1280 232, 1560 182"
          stroke="url(#kazeA)"
          strokeWidth="1"
          strokeLinecap="round"
          className="kaze-wind-2 hidden sm:block"
        />
        <path
          d="M-120 676 C260 618, 540 704, 910 618 C1160 558, 1340 600, 1580 542"
          stroke="url(#kazeA)"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="kaze-wind-3"
        />
      </svg>
    </div>
  );
}
