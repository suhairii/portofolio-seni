"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

const WAVE_MIST_BUBBLES = [
  { left: "5%", top: "48%", size: 5, delay: "0s", dur: "4.4s", op: 0.55 },
  { left: "12%", top: "56%", size: 8, delay: "0.9s", dur: "4.9s", op: 0.62 },
  { left: "21%", top: "44%", size: 4, delay: "1.8s", dur: "4.2s", op: 0.45 },
  { left: "29%", top: "62%", size: 7, delay: "1.2s", dur: "5.1s", op: 0.58 },
  { left: "38%", top: "50%", size: 6, delay: "2.4s", dur: "4.6s", op: 0.52 },
  { left: "47%", top: "58%", size: 9, delay: "0.5s", dur: "5.3s", op: 0.64 },
  { left: "56%", top: "46%", size: 5, delay: "1.7s", dur: "4.5s", op: 0.48 },
  { left: "65%", top: "54%", size: 8, delay: "2.1s", dur: "4.8s", op: 0.6 },
  { left: "73%", top: "48%", size: 10, delay: "0.3s", dur: "5.4s", op: 0.66 },
  { left: "81%", top: "58%", size: 6, delay: "1.4s", dur: "4.7s", op: 0.55 },
  { left: "87%", top: "50%", size: 8, delay: "2.6s", dur: "4.9s", op: 0.62 },
  { left: "94%", top: "56%", size: 5, delay: "1.0s", dur: "4.3s", op: 0.5 },
];

const SUB_SURFACE_BUBBLES = [
  { left: "9%", top: "76%", size: 7, delay: "0.4s", dur: "5.6s" },
  { left: "24%", top: "84%", size: 6, delay: "2.0s", dur: "6.1s" },
  { left: "42%", top: "78%", size: 9, delay: "1.1s", dur: "5.8s" },
  { left: "62%", top: "82%", size: 7, delay: "2.7s", dur: "5.5s" },
  { left: "78%", top: "75%", size: 10, delay: "0.8s", dur: "5.9s" },
  { left: "90%", top: "81%", size: 6, delay: "1.6s", dur: "5.4s" },
];

/**
 * V24 Awwwards 5-Layer Luminous Watercolor Ocean Surface Horizon:
 * - Zero thick white lines or harsh strokes: sculpted purely by 5 rhythmic
 *   subsurface-scattering watercolor ocean swells with opposing parallax tide drift.
 * - Sun-glitter water shimmer pool aligned inside max-w-[1380px] directly beneath
 *   the Rigid-Body Sun Anchor so reflection stays aligned at every zoom level.
 * - Seamlessly embraces the fading tail of Segment 7 of the Silk Ribbon and radiates
 *   5 volumetric underwater caustic god rays strictly below the surface into Traditional Arts.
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
  const midBackX = useTransform(smooth, [0, 1], ["-4%", "5%"]);
  const subsurfaceX = useTransform(smooth, [0, 1], ["5%", "-4%"]);
  const frontX = useTransform(smooth, [0, 1], ["-3%", "4%"]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-30 -mt-20 w-full select-none sm:-mt-32"
    >
      {/* 1. 5 VOLUMETRIC UNDERWATER CAUSTIC GOD RAYS STRICTLY BELOW THE WATERLINE */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[52%] h-[400px] overflow-x-clip sm:h-[490px]"
        style={{
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.52) 48%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.52) 48%, transparent 100%)",
        }}
      >
        <div className="relative mx-auto h-full w-full max-w-[1380px]">
          <div className="absolute top-0 right-[16%] h-full w-[240px] origin-top rotate-[18deg] sm:w-[320px]">
            <div
              className="animate-sunbeam-a h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(232, 252, 246, 0.16) 24%, rgba(255, 252, 236, 0.42) 50%, rgba(232, 252, 246, 0.16) 76%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 right-[6%] h-full w-[160px] origin-top rotate-[6deg] sm:w-[220px]">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(236, 252, 248, 0.12) 25%, rgba(255, 248, 224, 0.34) 50%, rgba(236, 252, 248, 0.12) 75%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 right-[28%] h-full w-[190px] origin-top rotate-[27deg] sm:w-[260px]">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                animationDelay: "1.6s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(218, 248, 240, 0.1) 25%, rgba(246, 254, 250, 0.28) 50%, rgba(218, 248, 240, 0.1) 75%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 left-[22%] hidden h-full w-[180px] origin-top rotate-[-12deg] md:block">
            <div
              className="animate-sunbeam-a h-full w-full"
              style={{
                animationDelay: "2.4s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(220, 248, 240, 0.08) 28%, rgba(244, 254, 250, 0.22) 50%, rgba(220, 248, 240, 0.08) 72%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 left-[6%] hidden h-full w-[140px] origin-top rotate-[-20deg] lg:block">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                animationDelay: "3.1s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(220, 248, 240, 0.06) 28%, rgba(242, 254, 250, 0.18) 50%, rgba(220, 248, 240, 0.06) 72%, transparent 100%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. 5-LAYER LUMINOUS SUBSURFACE-SCATTERING WATERCOLOR OCEAN HORIZON */}
      <div className="relative h-52 w-full overflow-hidden sm:h-68">
        {/* Soft coastal atmospheric mist easing Hero sky into water without any hard edge */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(214,236,229,0) 0%, rgba(178,220,211,0.34) 56%, rgba(132,198,187,0.44) 100%)",
          }}
        />

        {/* ALIGNED SUN-GLITTER WATER SHIMMER POOL (Locked to max-w-[1380px] right-[18.5%] right under Sun!) */}
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1380px]">
          <div className="absolute top-[46%] right-[18.5%] h-[150px] w-[340px] translate-x-1/2 -translate-y-1/2 sm:h-[190px] sm:w-[480px]">
            <div
              className="animate-sun-breathe h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 46% 36% at 50% 48%, rgba(255, 250, 226, 0.72) 0%, rgba(252, 218, 148, 0.32) 34%, rgba(164, 216, 204, 0) 68%)",
              }}
            />
          </div>
          {/* Secondary soft shimmering sunlit ripple sparkle cluster */}
          <div className="absolute top-[52%] right-[18.5%] h-[56px] w-[190px] translate-x-1/2 -translate-y-1/2 sm:w-[260px]">
            <div
              className="animate-sun-glitter h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 48% 30% at 50% 50%, rgba(255, 253, 240, 0.68) 0%, rgba(254, 232, 178, 0.22) 48%, transparent 76%)",
              }}
            />
          </div>
        </div>

        {/* LAYER 1: Distant Horizon Mist Swell (organic curve, zero straight ruler line) */}
        <motion.div
          style={reduce ? undefined : { x: backX }}
          className="absolute inset-x-[-12%] top-[14%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-a h-full w-full" style={{ animationDuration: "22s" }}>
            <svg viewBox="0 0 1440 200" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v24Wave1" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#a7ddd2" stopOpacity="0.42" />
                  <stop offset="32%" stopColor="#72bdb0" stopOpacity="0.52" />
                  <stop offset="76%" stopColor="#77beb1" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#77beb1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,48 C210,16 410,76 660,38 C910,2 1150,68 1440,32 L1440,200 L0,200 Z"
                fill="url(#v24Wave1)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 2: Back Rolling Celadon Swell (sweeping opposing rhythm) */}
        <motion.div
          style={reduce ? undefined : { x: midBackX }}
          className="absolute inset-x-[-12%] top-[25%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-b h-full w-full" style={{ animationDuration: "18s" }}>
            <svg viewBox="0 0 1440 190" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v24Wave2" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#c4ede3" stopOpacity="0.45" />
                  <stop offset="16%" stopColor="#5aaea0" stopOpacity="0.62" />
                  <stop offset="56%" stopColor="#6eb8ac" stopOpacity="0.42" />
                  <stop offset="86%" stopColor="#78bdb0" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,58 C240,94 460,12 720,48 C980,84 1210,14 1440,50 L1440,190 L0,190 Z"
                fill="url(#v24Wave2)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 3: Luminous Subsurface-Scattering Jade Wave (sunlit translucent lip, ZERO white stroke!) */}
        <motion.div
          style={reduce ? undefined : { x: subsurfaceX }}
          className="absolute inset-x-[-12%] top-[36%] bottom-0 will-change-transform"
        >
          <div
            className="animate-surface-wave-a h-full w-full"
            style={{ animationDuration: "15s", animationDelay: "1.1s" }}
          >
            <svg viewBox="0 0 1440 180" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v24Wave3" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e4faf4" stopOpacity="0.62" />
                  <stop offset="9%" stopColor="#94dfd0" stopOpacity="0.72" />
                  <stop offset="28%" stopColor="#4aa496" stopOpacity="0.66" />
                  <stop offset="68%" stopColor="#6ab6a9" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,44 C220,4 460,82 740,38 C1000,-2 1230,74 1440,34 L1440,180 L0,180 Z"
                fill="url(#v24Wave3)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 4: Foreground Silk-Merging Emerald Swell dissolving seamlessly into Traditional Arts */}
        <motion.div
          style={reduce ? undefined : { x: frontX }}
          className="absolute inset-x-[-12%] top-[49%] bottom-0 will-change-transform"
        >
          <div
            className="animate-surface-wave-b h-full w-full"
            style={{ animationDuration: "13.5s", animationDelay: "2.2s" }}
          >
            <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v24Wave4" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#eefcf8" stopOpacity="0.52" />
                  <stop offset="11%" stopColor="#63b5a7" stopOpacity="0.74" />
                  <stop offset="44%" stopColor="#6fb9ac" stopOpacity="0.5" />
                  <stop offset="82%" stopColor="#7abeb1" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#7abeb1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,36 C260,72 520,6 800,44 C1060,78 1260,18 1440,42 L1440,160 L0,160 Z"
                fill="url(#v24Wave4)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 5: Effervescent Multi-Scale Sea-Mist Bubbles & Rising Plunge Bubbles */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {WAVE_MIST_BUBBLES.map((b, i) => (
            <span
              key={`wm-${i}`}
              style={{
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                opacity: b.op,
                animationDelay: b.delay,
                animationDuration: b.dur,
              }}
              className="animate-foam-bubble absolute block rounded-full border border-white/70 bg-gradient-to-br from-white/55 to-transparent"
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
              className="animate-bubble-idle absolute block rounded-full border border-[#eefbf7]/60 bg-[#ffffff]/25"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
