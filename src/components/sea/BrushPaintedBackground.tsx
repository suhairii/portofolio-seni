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
 * Scroll-driven Ghost of Tsushima Brush-Mask Background Painter.
 * Instead of scribbling over the screen, 3 broad staggered jagged feibai
 * Sumi-e brush bands act as an SVG <mask> that literally PAINTS and REVEALS
 * each section's sea-green illustrated landscape onto bare pale washi paper
 * as the user scrolls into the section (or on opening load for Hero).
 */
export function BrushPaintedBackground({
  variant,
  direction = "ltr",
}: BrushPaintedBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rawId = useId();
  const safeId = rawId.replace(/:/g, "");
  const maskId = `brush-mask-${variant}-${safeId}`;
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "center 42%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 62,
    damping: 22,
    mass: 0.7,
  });

  // 3 staggered broad brush bands sweep horizontally across the mask canvas (1600px wide)
  const isRtl = direction === "rtl";
  const band1X = useTransform(smooth, [0, 0.72], isRtl ? [1680, 0] : [-1680, 0]);
  const band2X = useTransform(smooth, [0.1, 0.88], isRtl ? [1680, 0] : [-1680, 0]);
  const band3X = useTransform(smooth, [0.22, 1.0], isRtl ? [1680, 0] : [-1680, 0]);

  // Wet Sumi-e leading bristle edge appears ONLY while actively painting, then disappears cleanly
  const wetEdgeOpacity = useTransform(smooth, [0.02, 0.25, 0.82, 0.98], [0, 0.55, 0.45, 0]);
  const wetEdgeX = useTransform(smooth, [0, 0.92], isRtl ? ["105%", "-10%"] : ["-10%", "105%"]);

  const isHero = variant === "hero";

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
          {/* Jagged feibai Sumi-e brush-stroke reveal mask (white = painted bg revealed, black = bare paper) */}
          <mask id={maskId}>
            <rect x="0" y="0" width="1440" height="900" fill="black" />

            {reduce ? (
              <rect x="0" y="0" width="1440" height="900" fill="white" />
            ) : isHero ? (
              <>
                {/* Hero paints itself immediately on load with 3 dramatic overlapping Tsushima brush wipes */}
                <motion.g
                  initial={{ x: -1680 }}
                  animate={{ x: 0 }}
                  transition={{ duration: 1.25, ease: EASE_OCEAN }}
                >
                  <path
                    d="M-120 -40 L1520 -40 C1472 28, 1546 82, 1484 148 C1532 206, 1456 266, 1510 330 L-120 355 Z"
                    fill="white"
                  />
                  {/* Feibai bristle teeth at leading edge */}
                  <path
                    d="M1450 20 L1610 12 L1470 58 L1635 72 L1462 126 L1600 158 L1448 214 L1620 250 L1460 315 Z"
                    fill="white"
                    fillOpacity="0.88"
                  />
                </motion.g>

                <motion.g
                  initial={{ x: 1680 }}
                  animate={{ x: 0 }}
                  transition={{ duration: 1.35, delay: 0.16, ease: EASE_OCEAN }}
                >
                  <path
                    d="M-120 270 L1560 250 L1560 650 L-120 675 C-70 600, -145 520, -82 440 C-135 375, -62 325, -120 270 Z"
                    fill="white"
                  />
                  <path
                    d="M-40 310 L-185 332 L-55 395 L-210 436 L-48 498 L-175 545 L-52 612 Z"
                    fill="white"
                    fillOpacity="0.86"
                  />
                </motion.g>

                <motion.g
                  initial={{ x: -1680 }}
                  animate={{ x: 0 }}
                  transition={{ duration: 1.4, delay: 0.28, ease: EASE_OCEAN }}
                >
                  <path
                    d="M-120 570 L1530 550 C1475 622, 1548 692, 1490 765 C1540 822, 1480 875, 1530 940 L-120 940 Z"
                    fill="white"
                  />
                  <path
                    d="M1455 605 L1625 595 L1478 672 L1640 712 L1465 785 L1612 838 L1470 905 Z"
                    fill="white"
                    fillOpacity="0.88"
                  />
                </motion.g>
              </>
            ) : (
              <>
                {/* Scroll-scrubbed 3-band jagged Sumi-e brush mask that PAINTS the background as you scroll */}
                <motion.g style={{ x: band1X }}>
                  <path
                    d="M-140 -40 L1560 -40 C1505 32, 1575 94, 1510 162 C1565 224, 1488 286, 1544 352 L-140 375 Z"
                    fill="white"
                  />
                  <path
                    d={
                      isRtl
                        ? "M-60 22 L-220 14 L-82 78 L-240 120 L-72 184 L-208 232 L-64 316 Z"
                        : "M1470 22 L1640 14 L1495 78 L1660 120 L1484 184 L1628 232 L1476 316 Z"
                    }
                    fill="white"
                    fillOpacity="0.88"
                  />
                </motion.g>

                <motion.g style={{ x: band2X }}>
                  <path
                    d="M-140 278 L1560 258 C1508 334, 1582 406, 1514 480 C1570 550, 1492 612, 1548 678 L-140 695 Z"
                    fill="white"
                  />
                  <path
                    d={
                      isRtl
                        ? "M-55 316 L-230 330 L-75 408 L-245 456 L-68 530 L-210 582 L-62 648 Z"
                        : "M1465 316 L1650 330 L1490 408 L1665 456 L1482 530 L1630 582 L1475 648 Z"
                    }
                    fill="white"
                    fillOpacity="0.88"
                  />
                </motion.g>

                <motion.g style={{ x: band3X }}>
                  <path
                    d="M-140 584 L1560 564 C1506 640, 1578 712, 1512 786 C1566 846, 1496 894, 1554 950 L-140 950 Z"
                    fill="white"
                  />
                  <path
                    d={
                      isRtl
                        ? "M-58 618 L-225 636 L-78 712 L-238 764 L-70 832 L-205 884 L-60 932 Z"
                        : "M1468 618 L1645 636 L1492 712 L1658 764 L1484 832 L1625 884 L1472 932 Z"
                    }
                    fill="white"
                    fillOpacity="0.88"
                  />
                </motion.g>
              </>
            )}
          </mask>

          {/* Scene gradients tailored per sea-green map region */}
          <linearGradient id={`bgWash-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            {variant === "hero" && (
              <>
                <stop offset="0%" stopColor="#e2f3ee" />
                <stop offset="52%" stopColor="#cceae1" />
                <stop offset="100%" stopColor="#b5e0d4" />
              </>
            )}
            {variant === "spreads" && (
              <>
                <stop offset="0%" stopColor="#d7efe7" />
                <stop offset="55%" stopColor="#bce3d8" />
                <stop offset="100%" stopColor="#a7d7ca" />
              </>
            )}
            {variant === "edition" && (
              <>
                <stop offset="0%" stopColor="#c5e7dd" />
                <stop offset="55%" stopColor="#a9dacd" />
                <stop offset="100%" stopColor="#92cebf" />
              </>
            )}
            {variant === "archive" && (
              <>
                <stop offset="0%" stopColor="#b4dfd3" />
                <stop offset="55%" stopColor="#9ad1c3" />
                <stop offset="100%" stopColor="#85c4b5" />
              </>
            )}
          </linearGradient>

          <linearGradient id={`mtnFar-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1d7d6e" stopOpacity="0.28" />
            <stop offset="65%" stopColor="#69beb0" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#b5e0d4" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`mtnNear-${safeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f5d52" stopOpacity="0.26" />
            <stop offset="70%" stopColor="#4da899" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#9ad1c3" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`lightShaft-${safeId}`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#f7fcfa" stopOpacity="0.52" />
            <stop offset="65%" stopColor="#dff4ed" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#92cebf" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={`sunHalo-${safeId}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#f3be7a" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#e2f3ee" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* THE PAINTED SEA-GREEN LANDSCAPE - revealed strictly by the jagged Sumi-e brush mask */}
        <g mask={`url(#${maskId})`}>
          {/* Base sea-green watercolor pigment wash */}
          <rect x="0" y="0" width="1440" height="900" fill={`url(#bgWash-${safeId})`} />

          {/* Subtle horizontal watercolor paper wash bands (real wet-on-wet pigment variation) */}
          <path
            d="M0 190 C340 130, 680 250, 1060 175 C1240 140, 1360 175, 1440 165 L1440 380 C1120 430, 740 310, 380 390 C190 432, 70 390, 0 375 Z"
            fill="#ffffff"
            fillOpacity="0.22"
          />

          {variant === "hero" && (
            <>
              {/* Sunlit horizon glow */}
              <circle cx="1220" cy="175" r="240" fill={`url(#sunHalo-${safeId})`} />

              {/* Layered Chinese Shanshui coastal islands & mountain peaks */}
              <path
                d="M0 540 C150 435, 245 345, 378 395 C490 438, 590 312, 738 362 C868 406, 982 496, 1138 418 C1262 356, 1348 310, 1440 368 L1440 900 L0 900 Z"
                fill={`url(#mtnFar-${safeId})`}
              />
              <path
                d="M0 645 C210 568, 365 512, 548 564 C718 612, 868 492, 1054 548 C1222 598, 1332 528, 1440 572 L1440 900 L0 900 Z"
                fill={`url(#mtnNear-${safeId})`}
              />

              {/* Delicate painterly sea swells at hero shore */}
              <path
                d="M-40 778 C210 726, 460 822, 740 762 C1020 702, 1230 792, 1480 738 L1480 900 L-40 900 Z"
                fill="#197b6c"
                fillOpacity="0.14"
              />

              {/* Tiny distant ink-brush soaring sea cranes */}
              <g stroke="#0e5a4f" strokeWidth="1.8" strokeLinecap="round" opacity="0.42">
                <path d="M982 232 Q992 222 1002 232 Q1012 222 1022 232" />
                <path d="M1038 206 Q1046 198 1054 206 Q1062 198 1070 206" />
                <path d="M944 256 Q951 249 958 256 Q965 249 972 256" />
              </g>
            </>
          )}

          {variant === "spreads" && (
            <>
              {/* Sweeping painterly ocean-current mist ridges */}
              <path
                d="M0 240 C260 150, 520 320, 840 218 C1110 132, 1290 250, 1440 198 L1440 520 C1180 578, 860 442, 540 518 C280 580, 120 492, 0 512 Z"
                fill={`url(#mtnFar-${safeId})`}
              />
              <path
                d="M0 648 C290 562, 590 718, 920 624 C1180 550, 1320 646, 1440 604 L1440 900 L0 900 Z"
                fill={`url(#mtnNear-${safeId})`}
              />
              {/* Crisp white foam-crest contour echoing East-Asian wave prints */}
              <path
                d="M-20 426 C240 364, 510 472, 810 402 C1080 338, 1280 434, 1460 384"
                stroke="#f7fcfa"
                strokeOpacity="0.62"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Faint crane silhouettes gliding across spreads sky */}
              <g stroke="#0f5f53" strokeWidth="1.7" strokeLinecap="round" opacity="0.34">
                <path d="M210 156 Q220 146 230 156 Q240 146 250 156" />
                <path d="M266 132 Q274 124 282 132 Q290 124 298 132" />
              </g>
            </>
          )}

          {variant === "edition" && (
            <>
              {/* Sunlit underwater shafts descending into jade-sea depths */}
              <polygon
                points="210,0 440,0 640,900 320,900"
                fill={`url(#lightShaft-${safeId})`}
              />
              <polygon
                points="680,0 880,0 1090,900 790,900"
                fill={`url(#lightShaft-${safeId})`}
                opacity="0.82"
              />
              <polygon
                points="1060,0 1240,0 1390,900 1140,900"
                fill={`url(#lightShaft-${safeId})`}
                opacity="0.65"
              />
              {/* Soft submerged reef & tidal floor washes */}
              <path
                d="M0 680 C240 612, 480 738, 780 658 C1060 582, 1280 688, 1440 638 L1440 900 L0 900 Z"
                fill={`url(#mtnNear-${safeId})`}
              />
            </>
          )}

          {variant === "archive" && (
            <>
              {/* Tranquil sea-lagoon depth bands & underwater light glow */}
              <polygon
                points="320,0 620,0 820,900 420,900"
                fill={`url(#lightShaft-${safeId})`}
                opacity="0.7"
              />
              <path
                d="M0 280 C320 200, 620 350, 960 256 C1190 192, 1340 272, 1440 242 L1440 580 C1140 634, 820 510, 480 578 C240 626, 90 562, 0 580 Z"
                fill={`url(#mtnFar-${safeId})`}
              />
              <path
                d="M0 712 C260 650, 560 760, 880 686 C1140 626, 1320 716, 1440 680 L1440 900 L0 900 Z"
                fill={`url(#mtnNear-${safeId})`}
              />
            </>
          )}
        </g>
      </svg>

      {/* Subtle wet Sumi-e brush leading edge visible ONLY while actively painting on scroll */}
      {!reduce && !isHero && (
        <motion.div
          style={{ x: wetEdgeX, opacity: wetEdgeOpacity }}
          className="pointer-events-none absolute inset-y-0 left-0 w-36 will-change-transform"
        >
          <svg
            viewBox="0 0 120 900"
            preserveAspectRatio="none"
            fill="none"
            className="h-full w-full"
          >
            <defs>
              <linearGradient id={`wetEdge-${safeId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0f5c51" stopOpacity="0" />
                <stop offset="50%" stopColor="#0f5c51" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#0f5c51" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M42 0 C74 110, 22 230, 68 350 C106 460, 28 580, 74 710 C96 790, 46 850, 60 900"
              stroke={`url(#wetEdge-${safeId})`}
              strokeWidth="44"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      )}
    </div>
  );
}
