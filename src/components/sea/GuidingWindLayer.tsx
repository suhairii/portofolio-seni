"use client";

import { useReducedMotion } from "motion/react";

/**
 * Ghost of Tsushima inspired Guiding Wind (Kaze) layer.
 * Sparse, silky translucent white & pale-celadon wind ribbons streaming
 * smoothly across the sea-green map using pure GPU CSS animations.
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
          <linearGradient id="kazeRibbonA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="85%" stopColor="#f7fcfa" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="kazeRibbonB" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f7fcfa" stopOpacity="0" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#f7fcfa" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Primary Guiding Wind arc sweeping upper-mid sky */}
        <path
          d="M-120 268 C220 204, 480 296, 820 218 C1080 158, 1290 212, 1560 154"
          stroke="url(#kazeRibbonA)"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="kaze-wind-1"
        />

        {/* Secondary fine trailing wind filament */}
        <path
          d="M-140 288 C210 226, 470 318, 810 242 C1070 184, 1280 236, 1560 180"
          stroke="url(#kazeRibbonB)"
          strokeWidth="1.2"
          strokeLinecap="round"
          className="kaze-wind-2"
        />

        {/* Lower diagonal wind gust across sea map */}
        <path
          d="M-120 676 C260 612, 540 714, 910 616 C1160 550, 1340 598, 1580 532"
          stroke="url(#kazeRibbonA)"
          strokeWidth="1.9"
          strokeLinecap="round"
          className="kaze-wind-3"
        />

        {/* High gentle sea breeze curl */}
        <path
          d="M-100 472 C290 420, 620 492, 980 412 C1220 358, 1380 398, 1560 356"
          stroke="url(#kazeRibbonB)"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="kaze-wind-4"
        />
      </svg>
    </div>
  );
}
