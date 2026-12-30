"use client";

import { memo, useRef, useId } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { EASE_OCEAN } from "@/lib/motion";

export type PaintedRegionVariant = "hero" | "spreads" | "edition" | "archive";

interface BrushPaintedBackgroundProps {
  variant: PaintedRegionVariant;
  direction?: "ltr" | "rtl";
}

/**
 * Refined, slender, 60fps-mobile Scroll-Painted Watercolor Background.
 * Zero giant jagged masks and zero heavy SVG <mask> repaints on scroll.
 * Instead, graceful small-to-medium calligraphic watercolor strokes (14-42px)
 * and soft Shanshui coastal horizons paint themselves smoothly via GPU
 * pathLength + opacity/transform as you scroll into each section.
 */
export const BrushPaintedBackground = memo(function BrushPaintedBackground({
  variant,
  direction = "ltr",
}: BrushPaintedBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);
  const safeId = useId().replace(/:/g, "");
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "end 30%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 72,
    damping: 26,
    mass: 0.6,
  });

  // Slender calligraphic strokes draw gracefully as you scroll
  const strokeA = useTransform(smooth, [0.02, 0.54], [0, 1]);
  const strokeB = useTransform(smooth, [0.16, 0.74], [0, 1]);
  const mistOpacity = useTransform(smooth, [0.05, 0.45], [0, 1]);
  const mistY = useTransform(smooth, [0, 1], [18, -14]);

  const isHero = variant === "hero";
  const isRtl = direction === "rtl";

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, #000 12%, #000 88%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, #000 12%, #000 88%, transparent 100%)",
      }}
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="h-full w-full"
      >
        <defs>
          {/* Feathered slender brush-wash gradients */}
          <linearGradient
            id={`washA-${safeId}`}
            x1={isRtl ? "100%" : "0%"}
            y1="0%"
            x2={isRtl ? "0%" : "100%"}
            y2="0%"
          >
            <stop offset="0%" stopColor="#156e94" stopOpacity="0" />
            <stop offset="22%" stopColor="#156e94" stopOpacity="0.14" />
            <stop offset="72%" stopColor="#48aac2" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#8ed0e6" stopOpacity="0" />
          </linearGradient>

          <linearGradient
            id={`washB-${safeId}`}
            x1={isRtl ? "0%" : "100%"}
            y1="0%"
            x2={isRtl ? "100%" : "0%"}
            y2="0%"
          >
            <stop offset="0%" stopColor="#125d82" stopOpacity="0" />
            <stop offset="25%" stopColor="#125d82" stopOpacity="0.12" />
            <stop offset="75%" stopColor="#58b4c4" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#b0dcf0" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`shanshui-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1a6f94" stopOpacity="0.14" />
            <stop offset="68%" stopColor="#66b4ce" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#dceef7" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`shaft-${safeId}`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="22%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="68%" stopColor="#e0f2fa" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#c6e5f4" stopOpacity="0" />
          </linearGradient>
        </defs>

        {isHero && (
          <>
            {/* Whisper-soft lower coastal mist horizon (upper Hero sky stays pure & uncluttered for the Silk Flow!) */}
            <motion.g
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.3, delay: 0.15, ease: EASE_OCEAN }}
            >
              <path
                d="M0 648 C180 582, 340 554, 510 594 C680 634, 860 562, 1060 606 C1220 642, 1340 596, 1440 626 L1440 900 L0 900 Z"
                fill={`url(#shanshui-${safeId})`}
                opacity="0.62"
              />
              <path
                d="M0 742 C240 692, 460 668, 690 710 C920 750, 1140 682, 1440 716 L1440 900 L0 900 Z"
                fill={`url(#shanshui-${safeId})`}
                opacity="0.55"
              />
            </motion.g>
          </>
        )}

        {variant === "spreads" && (
          <>
            {/* Soft misty sea horizon painted as section enters */}
            <motion.g style={reduce ? undefined : { opacity: mistOpacity, y: mistY }}>
              <path
                d="M0 648 C280 578, 590 698, 920 622 C1170 564, 1320 640, 1440 606 L1440 900 L0 900 Z"
                fill={`url(#shanshui-${safeId})`}
              />
            </motion.g>

            {/* Slender graceful watercolor strokes drawn smoothly on scroll */}
            <motion.path
              d="M-30 248 C250 184, 540 296, 860 222 C1120 162, 1295 236, 1470 192"
              stroke={`url(#washA-${safeId})`}
              strokeWidth="36"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M-20 240 C256 178, 546 288, 864 216 C1122 158, 1298 228, 1460 186"
              stroke="#146c8e"
              strokeOpacity="0.22"
              strokeWidth="1.9"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M1470 662 C1180 604, 895 708, 600 644 C330 586, 140 664, -30 620"
              stroke={`url(#washB-${safeId})`}
              strokeWidth="30"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeB }}
            />
            <motion.path
              d="M1460 656 C1176 600, 892 702, 598 638 C328 580, 142 658, -20 614"
              stroke="#f8fcfa"
              strokeOpacity="0.58"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeB }}
            />
          </>
        )}

        {variant === "edition" && (
          <>
            {/* Delicate sunlit underwater shafts unveiling softly on scroll */}
            <motion.g style={reduce ? undefined : { opacity: mistOpacity }}>
              <polygon points="240,0 410,0 560,900 320,900" fill={`url(#shaft-${safeId})`} />
              <polygon points="710,0 860,0 1020,900 790,900" fill={`url(#shaft-${safeId})`} opacity="0.75" />
              <path
                d="M0 726 C260 676, 520 756, 820 704 C1080 658, 1290 724, 1440 692 L1440 900 L0 900 Z"
                fill={`url(#shanshui-${safeId})`}
              />
            </motion.g>

            {/* Slender underwater jade & amber calligraphy strokes drawn on scroll */}
            <motion.path
              d="M1470 286 C1190 228, 920 338, 620 274 C340 214, 150 296, -30 258"
              stroke={`url(#washA-${safeId})`}
              strokeWidth="32"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M1460 280 C1186 222, 916 332, 616 268 C338 208, 152 290, -20 252"
              stroke="#126284"
              strokeOpacity="0.2"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M-20 678 C290 618, 590 692, 900 622 C1140 568, 1310 622, 1460 584"
              stroke="#e48a3b"
              strokeOpacity="0.2"
              strokeWidth="1.5"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeB }}
            />
          </>
        )}

        {variant === "archive" && (
          <>
            {/* Luminous deep-sea brush washes glowing softly against deeper emerald water */}
            <motion.path
              d="M-30 230 C270 172, 560 278, 890 206 C1140 152, 1300 220, 1470 182"
              stroke="#92d6ec"
              strokeOpacity="0.12"
              strokeWidth="32"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M-20 224 C274 166, 564 272, 894 200 C1142 146, 1302 214, 1460 176"
              stroke="#d4f1fc"
              strokeOpacity="0.24"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M1470 676 C1180 620, 890 718, 580 654 C310 598, 140 672, -30 634"
              stroke="#f2b670"
              strokeOpacity="0.16"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeB }}
            />
          </>
        )}
      </svg>
    </div>
  );
});
