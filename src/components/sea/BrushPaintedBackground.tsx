"use client";

import { useRef, useId } from "react";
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
export function BrushPaintedBackground({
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
            <stop offset="0%" stopColor="#167c6c" stopOpacity="0" />
            <stop offset="22%" stopColor="#167c6c" stopOpacity="0.14" />
            <stop offset="72%" stopColor="#58b2a2" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#9ad8ca" stopOpacity="0" />
          </linearGradient>

          <linearGradient
            id={`washB-${safeId}`}
            x1={isRtl ? "0%" : "100%"}
            y1="0%"
            x2={isRtl ? "100%" : "0%"}
            y2="0%"
          >
            <stop offset="0%" stopColor="#126a5d" stopOpacity="0" />
            <stop offset="25%" stopColor="#126a5d" stopOpacity="0.12" />
            <stop offset="75%" stopColor="#6bc0b1" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#bce3d8" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`shanshui-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c7c6d" stopOpacity="0.14" />
            <stop offset="68%" stopColor="#72c1b3" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#e2f3ec" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`shaft-${safeId}`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#e4f5ef" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#cde9e0" stopOpacity="0" />
          </linearGradient>
        </defs>

        {isHero && (
          <>
            {/* Delicate Shanshui misty coastal mountains unveiling smoothly on load */}
            <motion.g
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.3, delay: 0.15, ease: EASE_OCEAN }}
            >
              <path
                d="M0 588 C160 492, 265 418, 398 462 C510 500, 610 388, 762 436 C894 478, 1002 548, 1154 478 C1272 424, 1356 392, 1440 442 L1440 900 L0 900 Z"
                fill={`url(#shanshui-${safeId})`}
              />
              <path
                d="M0 706 C220 638, 386 592, 576 638 C744 678, 892 586, 1082 634 C1242 674, 1344 618, 1440 652 L1440 900 L0 900 Z"
                fill={`url(#shanshui-${safeId})`}
                opacity="0.85"
              />
              {/* Tiny distant ink-brush cranes */}
              <g stroke="#0e5b50" strokeWidth="1.4" strokeLinecap="round" opacity="0.34">
                <path d="M984 222 Q992 214 1000 222 Q1008 214 1016 222" />
                <path d="M1032 200 Q1038 194 1044 200 Q1050 194 1056 200" />
                <path d="M950 242 Q956 236 962 242 Q968 236 974 242" />
              </g>
            </motion.g>

            {/* Slender silky calligraphic brush strokes painting the Hero horizon */}
            <motion.path
              d="M-30 236 C250 182, 540 272, 870 202 C1120 148, 1290 212, 1470 176"
              stroke={`url(#washA-${safeId})`}
              strokeWidth="34"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, ease: EASE_OCEAN }}
            />
            <motion.path
              d="M-20 228 C258 176, 546 264, 876 196 C1124 144, 1294 206, 1460 172"
              stroke="#177a6b"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.65, delay: 0.08, ease: EASE_OCEAN }}
            />
            <motion.path
              d="M1470 726 C1190 676, 910 758, 620 704 C340 652, 150 724, -30 688"
              stroke={`url(#washB-${safeId})`}
              strokeWidth="28"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.6, delay: 0.22, ease: EASE_OCEAN }}
            />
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
              <g stroke="#0f5f53" strokeWidth="1.4" strokeLinecap="round" opacity="0.28">
                <path d="M210 156 Q218 148 226 156 Q234 148 242 156" />
                <path d="M254 138 Q260 132 266 138 Q272 132 278 138" />
              </g>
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
              stroke="#177a6b"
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
              stroke="#146c5f"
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
            {/* Serene lagoon depth wash */}
            <motion.g style={reduce ? undefined : { opacity: mistOpacity, y: mistY }}>
              <path
                d="M0 732 C280 682, 580 762, 900 702 C1160 652, 1330 726, 1440 698 L1440 900 L0 900 Z"
                fill={`url(#shanshui-${safeId})`}
              />
            </motion.g>

            {/* Slender lagoon brush strokes drawn smoothly on scroll */}
            <motion.path
              d="M-30 230 C270 172, 560 278, 890 206 C1140 152, 1300 220, 1470 182"
              stroke={`url(#washA-${safeId})`}
              strokeWidth="34"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M-20 224 C274 166, 564 272, 894 200 C1142 146, 1302 214, 1460 176"
              stroke="#0f5d52"
              strokeOpacity="0.2"
              strokeWidth="1.8"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeA }}
            />
            <motion.path
              d="M1470 676 C1180 620, 890 718, 580 654 C310 598, 140 672, -30 634"
              stroke={`url(#washB-${safeId})`}
              strokeWidth="30"
              strokeLinecap="round"
              style={reduce ? undefined : { pathLength: strokeB }}
            />
          </>
        )}
      </svg>
    </div>
  );
}
