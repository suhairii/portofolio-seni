"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";
import { EASE_OCEAN } from "@/lib/motion";

export type InkWashVariant = "hero" | "spreads" | "edition" | "archive";

interface ChineseInkLayerProps {
  variant: InkWashVariant;
}

/**
 * Scroll-triggered Chinese brushwork (Shuimohua) background layers.
 * Strictly sweeping calligraphic brush bands, watery wash ribbons, and
 * misty Shanshui coastal mountain sweeps (zero round polka-dot blobs).
 */
export function ChineseInkLayer({ variant }: ChineseInkLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset:
      variant === "hero"
        ? ["start start", "end start"]
        : ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 68,
    damping: 24,
    mass: 0.65,
  });

  // Brush sweeps draw themselves cleanly as user scrolls through each section
  const sweepA = useTransform(smooth, [0.02, 0.56], [0, 1]);
  const sweepB = useTransform(smooth, [0.16, 0.78], [0, 1]);
  const sweepX = useTransform(smooth, [0, 1], [-24, 32]);
  const mountainY = useTransform(smooth, [0, 1], [30, -24]);

  if (variant === "hero") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Broad horizontal opening watercolor brush wash across upper hero */}
        <svg
          viewBox="0 0 1440 520"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-x-0 top-10 h-[360px] w-full sm:h-[460px]"
        >
          <defs>
            <linearGradient id="heroBrushGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#167c6c" stopOpacity="0" />
              <stop offset="22%" stopColor="#167c6c" stopOpacity="0.16" />
              <stop offset="68%" stopColor="#5db5a6" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#8ed0c3" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Wide watery brush-wash belly */}
          <motion.path
            d="M-40 165 C220 92, 510 218, 860 132 C1120 68, 1290 156, 1480 108"
            stroke="url(#heroBrushGrad)"
            strokeWidth="76"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.0, ease: EASE_OCEAN }}
          />
          {/* Fine bristle-edge calligraphy core */}
          <motion.path
            d="M-30 156 C230 88, 520 208, 868 124 C1124 62, 1294 148, 1470 102"
            stroke="#177a6b"
            strokeOpacity="0.2"
            strokeWidth="3.2"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.2, delay: 0.12, ease: EASE_OCEAN }}
          />
          <motion.path
            d="M20 184 C260 116, 540 232, 888 152 C1140 94, 1300 170, 1460 134"
            stroke="#177a6b"
            strokeOpacity="0.12"
            strokeWidth="1.8"
            strokeLinecap="round"
            initial={reduce ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.35, delay: 0.24, ease: EASE_OCEAN }}
          />
        </svg>

        {/* Distant Chinese Shanshui coastal ink-washed mountain ridges */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.2, ease: EASE_OCEAN }}
          style={reduce ? undefined : { y: mountainY }}
          className="absolute inset-x-0 bottom-0 h-[340px] will-change-transform sm:h-[420px]"
        >
          <svg
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            fill="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id="shanshuiFar" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1c7b6d" stopOpacity="0.16" />
                <stop offset="68%" stopColor="#6ebdb0" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#edf7f4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="shanshuiNear" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#115b50" stopOpacity="0.14" />
                <stop offset="72%" stopColor="#56ad9f" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#edf7f4" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d="M0 320 C140 240, 230 164, 346 196 C440 222, 520 120, 646 156 C760 188, 868 264, 1004 204 C1126 150, 1252 96, 1440 168 L1440 420 L0 420 Z"
              fill="url(#shanshuiFar)"
            />
            <path
              d="M0 356 C190 288, 330 242, 496 276 C650 308, 792 212, 962 248 C1132 284, 1280 214, 1440 256 L1440 420 L0 420 Z"
              fill="url(#shanshuiNear)"
            />

            <motion.path
              d="M-40 286 C180 218, 396 312, 654 242 C898 176, 1142 264, 1480 186"
              stroke="#177a6b"
              strokeOpacity="0.22"
              strokeWidth="4"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, delay: 0.3, ease: EASE_OCEAN }}
            />
          </svg>
        </motion.div>
      </div>
    );
  }

  if (variant === "spreads") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <motion.svg
          style={reduce ? undefined : { x: sweepX }}
          viewBox="0 0 1440 960"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 h-full w-full will-change-transform"
        >
          <defs>
            <linearGradient id="spreadBrushA" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#146c5f" stopOpacity="0" />
              <stop offset="28%" stopColor="#146c5f" stopOpacity="0.16" />
              <stop offset="76%" stopColor="#58b2a2" stopOpacity="0.11" />
              <stop offset="100%" stopColor="#d7efe7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="spreadBrushB" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#177a6b" stopOpacity="0" />
              <stop offset="30%" stopColor="#177a6b" stopOpacity="0.15" />
              <stop offset="78%" stopColor="#65b8aa" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#d7efe7" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Upper wide wet brush wash + fine dry-brush streaks */}
          <motion.path
            d="M-80 218 C210 112, 478 296, 780 186 C1050 88, 1254 232, 1520 140"
            stroke="url(#spreadBrushA)"
            strokeWidth="86"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepA }}
          />
          <motion.path
            d="M-60 206 C220 106, 486 286, 788 178 C1056 82, 1260 222, 1500 132"
            stroke="#177a6b"
            strokeOpacity="0.22"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepA }}
          />
          <motion.path
            d="M-30 236 C246 138, 504 316, 804 208 C1070 114, 1270 250, 1500 166"
            stroke="#177a6b"
            strokeOpacity="0.13"
            strokeWidth="2"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepA }}
          />

          {/* Lower return calligraphy sweep */}
          <motion.path
            d="M1520 680 C1200 582, 926 756, 636 654 C356 558, 156 704, -80 620"
            stroke="url(#spreadBrushB)"
            strokeWidth="78"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepB }}
          />
          <motion.path
            d="M1500 668 C1190 572, 920 744, 630 644 C354 550, 156 692, -60 610"
            stroke="#146358"
            strokeOpacity="0.2"
            strokeWidth="3"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepB }}
          />
        </motion.svg>
      </div>
    );
  }

  if (variant === "edition") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 760"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="editionBrush" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#126a5e" stopOpacity="0" />
              <stop offset="28%" stopColor="#126a5e" stopOpacity="0.16" />
              <stop offset="72%" stopColor="#52ab9c" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#c1e5db" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Sweeping underwater silk brush stroke behind the printed book & jellyfish */}
          <motion.path
            d="M-60 540 C240 430, 448 232, 756 306 C1038 374, 1218 182, 1500 254"
            stroke="url(#editionBrush)"
            strokeWidth="92"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepA }}
          />
          <motion.path
            d="M-40 526 C248 418, 452 222, 760 294 C1040 362, 1222 174, 1480 244"
            stroke="#13685c"
            strokeOpacity="0.22"
            strokeWidth="3.2"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepA }}
          />
          <motion.path
            d="M120 710 C360 548, 616 614, 886 482 C1110 372, 1286 452, 1480 384"
            stroke="#e48a3b"
            strokeOpacity="0.2"
            strokeWidth="2.4"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: sweepB }}
          />
        </svg>
      </div>
    );
  }

  // variant === "archive"
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 1200"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="archiveBrushA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0f5c51" stopOpacity="0" />
            <stop offset="26%" stopColor="#0f5c51" stopOpacity="0.16" />
            <stop offset="76%" stopColor="#439b8d" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#add9ce" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="archiveBrushB" x1="100%" y1="0%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#136559" stopOpacity="0" />
            <stop offset="28%" stopColor="#136559" stopOpacity="0.15" />
            <stop offset="78%" stopColor="#4fa496" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#add9ce" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Broad sweeping lagoon brush washes drawn smoothly on scroll */}
        <motion.path
          d="M-80 286 C260 176, 530 398, 872 264 C1150 156, 1308 296, 1520 212"
          stroke="url(#archiveBrushA)"
          strokeWidth="88"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: sweepA }}
        />
        <motion.path
          d="M-60 274 C264 168, 534 388, 876 254 C1152 148, 1308 286, 1500 204"
          stroke="#0f5c51"
          strokeOpacity="0.22"
          strokeWidth="3.4"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: sweepA }}
        />
        <motion.path
          d="M1520 846 C1180 740, 912 958, 578 824 C288 708, 128 854, -80 772"
          stroke="url(#archiveBrushB)"
          strokeWidth="82"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: sweepB }}
        />
        <motion.path
          d="M1500 834 C1176 730, 908 946, 574 814 C288 700, 128 844, -60 764"
          stroke="#0f5c51"
          strokeOpacity="0.2"
          strokeWidth="3"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: sweepB }}
        />
      </svg>
    </div>
  );
}
