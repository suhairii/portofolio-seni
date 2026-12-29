"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

const WAVE_FOAM_BUBBLES = [
  { left: "6%", top: "52%", size: 6, delay: "0s", dur: "4.2s" },
  { left: "14%", top: "48%", size: 8, delay: "0.7s", dur: "4.6s" },
  { left: "24%", top: "60%", size: 5, delay: "1.9s", dur: "4.8s" },
  { left: "34%", top: "52%", size: 7, delay: "1.2s", dur: "4.3s" },
  { left: "46%", top: "48%", size: 9, delay: "2.4s", dur: "4.9s" },
  { left: "58%", top: "54%", size: 7, delay: "0.4s", dur: "4.4s" },
  { left: "69%", top: "49%", size: 8, delay: "1.6s", dur: "4.7s" },
  { left: "79%", top: "56%", size: 6, delay: "2.1s", dur: "4.3s" },
  { left: "88%", top: "50%", size: 8, delay: "0.9s", dur: "4.5s" },
  { left: "94%", top: "55%", size: 5, delay: "2.8s", dur: "4.2s" },
];

const SUB_SURFACE_BUBBLES = [
  { left: "11%", top: "76%", size: 7, delay: "0.5s", dur: "5.4s" },
  { left: "28%", top: "82%", size: 6, delay: "2.1s", dur: "5.9s" },
  { left: "51%", top: "78%", size: 8, delay: "1.1s", dur: "5.6s" },
  { left: "73%", top: "76%", size: 9, delay: "2.5s", dur: "5.5s" },
  { left: "86%", top: "80%", size: 6, delay: "1.4s", dur: "5.3s" },
];

/**
 * V22 Pure Soft-Fade Ocean Surface Horizon (ZERO thick white lines or hard strokes):
 * - Positioned directly at the bottom of Hero / above "Traditional Arts".
 * - Defines the sky-to-sea boundary through 3 translucent watercolor wave swells
 *   that dissolve smoothly into the underwater turquoise gradient.
 * - Soft diffused golden sunlight reflection pool dancing gently on the water,
 *   delicate effervescent wave bubbles, and refracted underwater god rays below.
 */
export function OceanSurfaceHorizon() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 28,
    mass: 0.55,
  });

  const backX = useTransform(smooth, [0, 1], ["4%", "-5%"]);
  const midX = useTransform(smooth, [0, 1], ["-5%", "4%"]);
  const frontX = useTransform(smooth, [0, 1], ["3%", "-4%"]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-30 -mt-16 w-full select-none sm:-mt-24"
    >
      {/* 1. REFRACTED UNDERWATER GOD RAYS RADIATING STRICTLY BELOW THE WATERLINE */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[54%] h-[360px] overflow-x-clip sm:h-[440px]"
        style={{
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.5) 46%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.5) 46%, transparent 100%)",
        }}
      >
        <div
          className="animate-sunbeam-a absolute top-0 right-[10%] h-full w-[220px] origin-top rotate-[18deg] sm:right-[13%] sm:w-[300px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(236, 252, 247, 0.14) 24%, rgba(255, 252, 236, 0.38) 50%, rgba(236, 252, 247, 0.14) 76%, transparent 100%)",
          }}
        />
        <div
          className="animate-sunbeam-b absolute top-0 right-[2%] h-full w-[150px] origin-top rotate-[5deg] sm:right-[5%] sm:w-[210px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(240, 252, 248, 0.1) 25%, rgba(255, 248, 224, 0.3) 50%, rgba(240, 252, 248, 0.1) 75%, transparent 100%)",
          }}
        />
        <div
          className="animate-sunbeam-b absolute top-0 right-[24%] h-full w-[180px] origin-top rotate-[28deg] sm:right-[26%] sm:w-[240px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(224, 249, 242, 0.08) 25%, rgba(246, 254, 250, 0.24) 50%, rgba(224, 249, 242, 0.08) 75%, transparent 100%)",
          }}
        />
      </div>

      {/* 2. SOFT-FADE WATERCOLOR OCEAN WAVES (ZERO HARD OR THICK WHITE LINES) */}
      <div className="relative h-40 w-full overflow-hidden sm:h-48">
        {/* Soft diffused atmospheric mist bridging sky into water without any hard line */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[48%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(218,238,231,0) 0%, rgba(190,226,217,0.36) 56%, rgba(146,204,193,0.48) 100%)",
          }}
        />

        {/* Soft diffused golden sunlight shimmer pool on water surface (zero horizontal bar lines) */}
        <div
          className="animate-sun-breathe absolute top-[14%] right-[4%] h-[78%] w-[280px] rounded-full sm:right-[7%] sm:w-[440px]"
          style={{
            background:
              "radial-gradient(ellipse 46% 42% at 50% 48%, rgba(255, 248, 220, 0.62) 0%, rgba(252, 214, 140, 0.24) 36%, rgba(168, 216, 204, 0) 68%)",
          }}
        />

        {/* WAVE LAYER 1: Distant soft translucent sea swell */}
        <motion.div
          style={reduce ? undefined : { x: backX }}
          className="absolute inset-x-[-12%] top-[22%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-a h-full w-full">
            <svg
              viewBox="0 0 1440 160"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="horizonWaveBack" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#92cfc3" stopOpacity="0.48" />
                  <stop offset="38%" stopColor="#6eb8aa" stopOpacity="0.54" />
                  <stop offset="78%" stopColor="#76bdb0" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#76bdb0" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,34 C180,14 340,48 540,26 C740,6 920,46 1120,24 C1260,10 1360,34 1440,22 L1440,160 L0,160 Z"
                fill="url(#horizonWaveBack)"
              />
            </svg>
          </div>
        </motion.div>

        {/* WAVE LAYER 2: Mid sunlit turquoise watercolor swell (pure soft-fade fill, zero stroke) */}
        <motion.div
          style={reduce ? undefined : { x: midX }}
          className="absolute inset-x-[-12%] top-[34%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-b h-full w-full">
            <svg
              viewBox="0 0 1440 150"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="horizonWaveMid" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#c5ebe2" stopOpacity="0.42" />
                  <stop offset="16%" stopColor="#5eab9d" stopOpacity="0.62" />
                  <stop offset="56%" stopColor="#70b9ad" stopOpacity="0.42" />
                  <stop offset="86%" stopColor="#7abeb1" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#7abeb1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,42 C220,66 440,12 680,38 C920,64 1160,14 1440,40 L1440,150 L0,150 Z"
                fill="url(#horizonWaveMid)"
              />
            </svg>
          </div>
        </motion.div>

        {/* WAVE LAYER 3: Foreground soft misty foam swell dissolving into underwater depth (zero stroke) */}
        <motion.div
          style={reduce ? undefined : { x: frontX }}
          className="absolute inset-x-[-12%] top-[46%] bottom-0 will-change-transform"
        >
          <div
            className="animate-surface-wave-a h-full w-full"
            style={{ animationDuration: "14s", animationDelay: "1.2s" }}
          >
            <svg
              viewBox="0 0 1440 140"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="horizonWaveFront" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e8f8f4" stopOpacity="0.46" />
                  <stop offset="14%" stopColor="#65b4a6" stopOpacity="0.68" />
                  <stop offset="48%" stopColor="#73bcb0" stopOpacity="0.48" />
                  <stop offset="82%" stopColor="#7cbeb1" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#7cbeb1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,32 C240,4 480,58 760,28 C1020,2 1240,52 1440,26 L1440,140 L0,140 Z"
                fill="url(#horizonWaveFront)"
              />
            </svg>
          </div>
        </motion.div>

        {/* Delicate rising wave bubbles & sub-surface plunge bubbles */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {WAVE_FOAM_BUBBLES.map((b, i) => (
            <span
              key={`wf-${i}`}
              style={{
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                animationDelay: b.delay,
                animationDuration: b.dur,
              }}
              className="animate-foam-bubble absolute block rounded-full border border-white/60 bg-white/30"
            />
          ))}
          {SUB_SURFACE_BUBBLES.map((b, i) => (
            <span
              key={`ss-${i}`}
              style={{
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                animationDelay: b.delay,
                animationDuration: b.dur,
              }}
              className="animate-bubble-idle absolute block rounded-full border border-[#eefbf7]/55 bg-[#ffffff]/25"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
