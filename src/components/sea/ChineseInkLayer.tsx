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
 * Scroll-triggered Chinese ink-wash (Shuimohua) background engine.
 * Combines calligraphic brush strokes (pathLength drawn on scroll) with
 * multi-layered ink-in-water blooms (organic translucent pigment pools
 * diffusing outward on wet sea-green paper). Pure GPU transform/opacity,
 * zero WebGL, zero heavy per-frame SVG filters.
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
    stiffness: 65,
    damping: 24,
    mass: 0.7,
  });

  // Brush strokes paint themselves smoothly as user scrolls into the section
  const brushProgressA = useTransform(smooth, [0.02, 0.58], [0, 1]);
  const brushProgressB = useTransform(smooth, [0.14, 0.78], [0, 1]);

  // Ink-in-water diffusion blooms expand gently outward like pigment hitting wet paper
  const bloomScaleA = useTransform(smooth, [0, 0.55, 1], [0.45, 1.08, 1.24]);
  const bloomScaleB = useTransform(smooth, [0.08, 0.65, 1], [0.38, 1.02, 1.18]);
  const bloomOpacityA = useTransform(smooth, [0, 0.25, 0.85, 1], [0.06, 0.42, 0.36, 0.14]);
  const bloomOpacityB = useTransform(smooth, [0.05, 0.32, 0.88, 1], [0.04, 0.34, 0.3, 0.12]);
  const driftX = useTransform(smooth, [0, 1], [-28, 36]);
  const driftY = useTransform(smooth, [0, 1], [24, -34]);
  const mountainY = useTransform(smooth, [0, 1], [32, -24]);

  if (variant === "hero") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Opening ink-in-water bloom on page load + subtle scroll drift */}
        <motion.div
          initial={reduce ? false : { scale: 0.42, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.1, ease: EASE_OCEAN }}
          style={reduce ? undefined : { y: driftY }}
          className="absolute -left-24 -top-16 h-[560px] w-[620px] will-change-transform sm:h-[680px] sm:w-[760px]"
        >
          <svg viewBox="0 0 600 540" fill="none" className="h-full w-full">
            <defs>
              <radialGradient id="heroInkMain" cx="46%" cy="48%" r="52%">
                <stop offset="0%" stopColor="#1c8070" stopOpacity="0.22" />
                <stop offset="44%" stopColor="#5db5a6" stopOpacity="0.14" />
                <stop offset="76%" stopColor="#9ad8ca" stopOpacity="0.07" />
                <stop offset="100%" stopColor="#edf7f4" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heroInkRim" cx="55%" cy="44%" r="48%">
                <stop offset="0%" stopColor="#146358" stopOpacity="0.15" />
                <stop offset="65%" stopColor="#7dc8b8" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#edf7f4" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* Organic multi-lobe ink diffusion puddle */}
            <path
              d="M118 228 C82 146, 168 62, 272 78 C346 88, 398 54, 466 108 C538 164, 548 282, 474 358 C410 422, 336 470, 232 454 C138 438, 62 346, 118 228 Z"
              fill="url(#heroInkMain)"
            />
            <path
              d="M162 254 C136 184, 214 120, 304 134 C382 146, 444 214, 412 296 C380 374, 278 408, 204 374 C150 350, 178 298, 162 254 Z"
              fill="url(#heroInkRim)"
            />
            {/* Delicate wet-edge watercolor bleed ring */}
            <path
              d="M132 232 C104 162, 184 86, 278 96 C356 104, 434 114, 478 184 C520 250, 484 354, 404 398 C318 446, 186 432, 138 346"
              stroke="#177a6b"
              strokeOpacity="0.11"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        {/* Distant Chinese Shanshui coastal ink mountains & calligraphic brush sweep */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.6, delay: 0.25, ease: EASE_OCEAN }}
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
                <stop offset="0%" stopColor="#1e7b6d" stopOpacity="0.16" />
                <stop offset="68%" stopColor="#6ebdb0" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#edf7f4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="shanshuiNear" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#115b50" stopOpacity="0.14" />
                <stop offset="72%" stopColor="#56ad9f" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#edf7f4" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Misty ink-washed mountain silhouette */}
            <path
              d="M0 320 C140 240, 230 164, 346 196 C440 222, 520 120, 646 156 C760 188, 868 264, 1004 204 C1126 150, 1252 96, 1440 168 L1440 420 L0 420 Z"
              fill="url(#shanshuiFar)"
            />
            <path
              d="M0 356 C190 288, 330 242, 496 276 C650 308, 792 212, 962 248 C1132 284, 1280 214, 1440 256 L1440 420 L0 420 Z"
              fill="url(#shanshuiNear)"
            />

            {/* Calligraphic sweeping ink brush stroke drawn on load */}
            <motion.path
              d="M-40 286 C180 218, 396 312, 654 242 C898 176, 1142 264, 1480 186"
              stroke="#177a6b"
              strokeOpacity="0.22"
              strokeWidth="4"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.2, delay: 0.35, ease: EASE_OCEAN }}
            />
            <motion.path
              d="M60 308 C290 252, 514 334, 774 268 C1010 208, 1220 278, 1460 222"
              stroke="#177a6b"
              strokeOpacity="0.11"
              strokeWidth="12"
              strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.5, delay: 0.5, ease: EASE_OCEAN }}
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
        {/* Scroll-triggered blooming ink cloud upper-right */}
        <motion.div
          style={
            reduce
              ? { opacity: 0.34 }
              : { scale: bloomScaleA, opacity: bloomOpacityA, x: driftX }
          }
          className="absolute -right-24 top-10 h-[520px] w-[580px] origin-center will-change-transform"
        >
          <svg viewBox="0 0 560 500" fill="none" className="h-full w-full">
            <defs>
              <radialGradient id="spreadInkA" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#146c5f" stopOpacity="0.34" />
                <stop offset="48%" stopColor="#4da899" stopOpacity="0.18" />
                <stop offset="82%" stopColor="#94d2c4" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#d7efe7" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M94 214 C72 132, 166 56, 268 74 C362 90, 466 118, 488 214 C510 310, 424 416, 308 424 C192 432, 118 308, 94 214 Z"
              fill="url(#spreadInkA)"
            />
            <path
              d="M144 236 C128 168, 212 108, 294 126 C378 144, 434 218, 404 294 C374 370, 262 394, 194 348"
              stroke="#177a6b"
              strokeOpacity="0.18"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        {/* Scroll-triggered lower-left ink wash bleed */}
        <motion.div
          style={
            reduce
              ? { opacity: 0.28 }
              : { scale: bloomScaleB, opacity: bloomOpacityB, y: driftY }
          }
          className="absolute -left-28 bottom-10 h-[460px] w-[540px] origin-center will-change-transform"
        >
          <svg viewBox="0 0 540 460" fill="none" className="h-full w-full">
            <defs>
              <radialGradient id="spreadInkB" cx="48%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1d7e6f" stopOpacity="0.28" />
                <stop offset="55%" stopColor="#65b8aa" stopOpacity="0.13" />
                <stop offset="100%" stopColor="#d7efe7" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M78 242 C66 156, 148 76, 258 84 C364 92, 454 166, 444 264 C434 362, 330 412, 224 398 C126 384, 90 322, 78 242 Z"
              fill="url(#spreadInkB)"
            />
          </svg>
        </motion.div>

        {/* Sweeping Chinese calligraphy brush strokes painted by scroll */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 h-full w-full"
        >
          <motion.path
            d="M-60 220 C210 116, 468 294, 764 192 C1042 96, 1244 238, 1500 148"
            stroke="#177a6b"
            strokeOpacity="0.2"
            strokeWidth="3.5"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: brushProgressA }}
          />
          <motion.path
            d="M-40 244 C238 148, 490 322, 788 220 C1060 126, 1262 262, 1500 176"
            stroke="#177a6b"
            strokeOpacity="0.09"
            strokeWidth="16"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: brushProgressA }}
          />
          <motion.path
            d="M1500 660 C1190 568, 926 738, 636 642 C360 550, 162 690, -60 612"
            stroke="#146358"
            strokeOpacity="0.18"
            strokeWidth="3"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: brushProgressB }}
          />
          <motion.path
            d="M1500 682 C1198 594, 932 764, 640 666 C364 574, 168 710, -60 636"
            stroke="#3a9889"
            strokeOpacity="0.1"
            strokeWidth="14"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: brushProgressB }}
          />
        </svg>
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
        {/* Underwater diffused ink blossom expanding behind the flat-lay book & jellyfish */}
        <motion.div
          style={
            reduce
              ? { opacity: 0.34 }
              : { scale: bloomScaleA, opacity: bloomOpacityA }
          }
          className="absolute left-[18%] top-[12%] h-[560px] w-[620px] origin-center will-change-transform"
        >
          <svg viewBox="0 0 600 560" fill="none" className="h-full w-full">
            <defs>
              <radialGradient id="editionInkCenter" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#126a5e" stopOpacity="0.34" />
                <stop offset="46%" stopColor="#4ea698" stopOpacity="0.18" />
                <stop offset="78%" stopColor="#89ccc0" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#c1e5db" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="editionInkWarm" cx="62%" cy="38%" r="42%">
                <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.14" />
                <stop offset="65%" stopColor="#e48a3b" stopOpacity="0.04" />
                <stop offset="100%" stopColor="#c1e5db" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              d="M108 264 C80 162, 174 68, 294 82 C406 94, 514 166, 510 284 C506 400, 394 490, 272 478 C156 466, 132 354, 108 264 Z"
              fill="url(#editionInkCenter)"
            />
            <circle cx="358" cy="216" r="142" fill="url(#editionInkWarm)" />
            {/* Fine wet ink-ring dispersion contour */}
            <path
              d="M148 258 C132 178, 206 108, 304 118 C394 126, 472 192, 466 286 C460 374, 368 442, 274 432"
              stroke="#0f5c51"
              strokeOpacity="0.16"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>

        {/* Vertical-curved brush silk ribbons drawn on scroll */}
        <svg
          viewBox="0 0 1440 760"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 h-full w-full"
        >
          <motion.path
            d="M-40 520 C240 420, 440 240, 740 310 C1020 376, 1210 190, 1480 260"
            stroke="#13685c"
            strokeOpacity="0.2"
            strokeWidth="3.2"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: brushProgressA }}
          />
          <motion.path
            d="M-40 546 C248 448, 456 266, 752 338 C1028 402, 1222 216, 1480 286"
            stroke="#177a6b"
            strokeOpacity="0.09"
            strokeWidth="18"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: brushProgressA }}
          />
          <motion.path
            d="M160 740 C380 560, 620 620, 880 490 C1100 380, 1280 460, 1480 390"
            stroke="#e48a3b"
            strokeOpacity="0.18"
            strokeWidth="2.2"
            strokeLinecap="round"
            style={reduce ? undefined : { pathLength: brushProgressB }}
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
      {/* Expanding lagoon ink wash cloud top-left */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.34 }
            : { scale: bloomScaleA, opacity: bloomOpacityA, x: driftX }
        }
        className="absolute -left-24 top-16 h-[560px] w-[620px] origin-center will-change-transform"
      >
        <svg viewBox="0 0 600 540" fill="none" className="h-full w-full">
          <defs>
            <radialGradient id="archiveInkA" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#0f5e53" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#3c9688" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#add9ce" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M96 244 C78 148, 174 62, 294 74 C408 86, 514 166, 502 276 C490 388, 378 468, 260 456 C148 444, 114 336, 96 244 Z"
            fill="url(#archiveInkA)"
          />
        </svg>
      </motion.div>

      {/* Expanding lagoon ink wash cloud bottom-right */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.3 }
            : { scale: bloomScaleB, opacity: bloomOpacityB, y: driftY }
        }
        className="absolute -right-20 bottom-20 h-[520px] w-[580px] origin-center will-change-transform"
      >
        <svg viewBox="0 0 580 520" fill="none" className="h-full w-full">
          <defs>
            <radialGradient id="archiveInkB" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#136559" stopOpacity="0.3" />
              <stop offset="52%" stopColor="#4fa496" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#add9ce" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M90 236 C78 144, 172 68, 286 78 C396 88, 496 170, 484 274 C472 378, 364 446, 250 434 C142 422, 102 324, 90 236 Z"
            fill="url(#archiveInkB)"
          />
        </svg>
      </motion.div>

      {/* Long flowing calligraphy water currents across the Archive scroll */}
      <svg
        viewBox="0 0 1440 1200"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full"
      >
        <motion.path
          d="M-60 280 C260 180, 520 390, 860 260 C1140 152, 1300 290, 1500 210"
          stroke="#0f5c51"
          strokeOpacity="0.2"
          strokeWidth="3.5"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: brushProgressA }}
        />
        <motion.path
          d="M-60 308 C270 212, 534 422, 872 292 C1148 184, 1310 318, 1500 242"
          stroke="#177a6b"
          strokeOpacity="0.1"
          strokeWidth="16"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: brushProgressA }}
        />
        <motion.path
          d="M1500 840 C1180 740, 910 950, 580 820 C290 706, 130 850, -60 770"
          stroke="#0f5c51"
          strokeOpacity="0.18"
          strokeWidth="3.2"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: brushProgressB }}
        />
        <motion.path
          d="M1500 868 C1188 770, 916 980, 586 850 C296 736, 136 878, -60 800"
          stroke="#177a6b"
          strokeOpacity="0.09"
          strokeWidth="16"
          strokeLinecap="round"
          style={reduce ? undefined : { pathLength: brushProgressB }}
        />
      </svg>
    </div>
  );
}
