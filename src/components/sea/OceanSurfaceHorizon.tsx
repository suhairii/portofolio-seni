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
  { left: "4%", top: "48%", size: 7, delay: "0s", dur: "3.8s" },
  { left: "9%", top: "58%", size: 5, delay: "1.1s", dur: "4.4s" },
  { left: "15%", top: "44%", size: 9, delay: "0.5s", dur: "4.0s" },
  { left: "22%", top: "62%", size: 6, delay: "2.2s", dur: "4.6s" },
  { left: "29%", top: "50%", size: 8, delay: "1.6s", dur: "3.9s" },
  { left: "36%", top: "56%", size: 5, delay: "0.8s", dur: "4.2s" },
  { left: "44%", top: "46%", size: 10, delay: "2.6s", dur: "4.5s" },
  { left: "51%", top: "60%", size: 6, delay: "0.3s", dur: "3.7s" },
  { left: "58%", top: "48%", size: 8, delay: "1.9s", dur: "4.3s" },
  { left: "65%", top: "54%", size: 7, delay: "0.9s", dur: "4.1s" },
  { left: "72%", top: "45%", size: 11, delay: "2.4s", dur: "4.8s" },
  { left: "79%", top: "56%", size: 6, delay: "1.4s", dur: "3.9s" },
  { left: "84%", top: "47%", size: 9, delay: "0.2s", dur: "4.2s" },
  { left: "89%", top: "58%", size: 7, delay: "2.8s", dur: "4.4s" },
  { left: "94%", top: "50%", size: 6, delay: "1.2s", dur: "3.8s" },
];

const SUB_SURFACE_BUBBLES = [
  { left: "8%", top: "74%", size: 8, delay: "0.4s", dur: "5.2s" },
  { left: "19%", top: "82%", size: 6, delay: "1.8s", dur: "5.8s" },
  { left: "34%", top: "76%", size: 9, delay: "2.9s", dur: "5.5s" },
  { left: "52%", top: "80%", size: 7, delay: "0.9s", dur: "6.0s" },
  { left: "68%", top: "75%", size: 10, delay: "2.1s", dur: "5.4s" },
  { left: "82%", top: "79%", size: 8, delay: "1.3s", dur: "5.1s" },
  { left: "92%", top: "74%", size: 6, delay: "3.1s", dur: "5.9s" },
];

/**
 * V20 Ocean Surface Horizon - True Sky-to-Sea Plunge Boundary:
 * Positioned right at the bottom edge of the Hero (overlapping the bottom of
 * SilkFilmstripHero) and directly ABOVE "Traditional Arts".
 * Features:
 * 1. Crisp sunlit horizon line + sparkling golden sun-reflection column on water.
 * 2. 3-layer rolling translucent ocean waves with milky white breaking foam crests.
 * 3. Effervescent animated wave-crest foam bubbles & sub-surface plunge bubbles.
 * 4. Refracted underwater god-rays radiating strictly BELOW the surface into Traditional Arts!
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
      className="pointer-events-none relative z-30 -mt-20 w-full select-none sm:-mt-28"
    >
      {/* 1. REFRACTED UNDERWATER GOD RAYS RADIATING STRICTLY BELOW THE WATERLINE */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[56%] h-[360px] overflow-x-clip sm:h-[440px]"
        style={{
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 45%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.55) 45%, transparent 100%)",
        }}
      >
        <div
          className="animate-sunbeam-a absolute top-0 right-[10%] h-full w-[220px] origin-top rotate-[18deg] sm:right-[13%] sm:w-[300px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(236, 252, 247, 0.16) 24%, rgba(255, 252, 236, 0.44) 50%, rgba(236, 252, 247, 0.16) 76%, transparent 100%)",
          }}
        />
        <div
          className="animate-sunbeam-b absolute top-0 right-[2%] h-full w-[150px] origin-top rotate-[5deg] sm:right-[5%] sm:w-[210px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(240, 252, 248, 0.12) 25%, rgba(255, 248, 224, 0.34) 50%, rgba(240, 252, 248, 0.12) 75%, transparent 100%)",
          }}
        />
        <div
          className="animate-sunbeam-b absolute top-0 right-[24%] h-full w-[180px] origin-top rotate-[28deg] sm:right-[26%] sm:w-[240px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(224, 249, 242, 0.1) 25%, rgba(246, 254, 250, 0.28) 50%, rgba(224, 249, 242, 0.1) 75%, transparent 100%)",
          }}
        />
        <div
          className="animate-sunbeam-a absolute top-0 left-[14%] hidden h-full w-[160px] origin-top rotate-[-14deg] md:block"
          style={{
            animationDelay: "2s",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(224, 249, 242, 0.08) 28%, rgba(245, 254, 250, 0.22) 50%, rgba(224, 249, 242, 0.08) 72%, transparent 100%)",
          }}
        />
      </div>

      {/* 2. MAIN HORIZON WATERLINE & 3-LAYER FOAMING OCEAN WAVES */}
      <div className="relative h-40 w-full overflow-hidden sm:h-48">
        {/* Full-bleed atmospheric sky-to-sea mist band softening the bottom of Hero Band 3 edge-to-edge */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(218,238,231,0) 0%, rgba(216,238,231,0.58) 58%, rgba(162,212,201,0.78) 100%)",
          }}
        />
        {/* Crisp Horizon Sky-Sea Interface Glow Line */}
        <div
          className="absolute inset-x-0 top-[24%] h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.65) 45%, rgba(255,244,204,0.95) 82%, rgba(255,255,255,0.45) 100%)",
          }}
        />

        {/* GOLDEN SUNLIGHT REFLECTION COLUMN (Sun Glitter Path dancing on the water surface!) */}
        <div className="absolute top-[22%] right-[6%] h-[72%] w-[210px] sm:right-[10%] sm:w-[320px]">
          <div
            className="animate-sun-breathe absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 18%, rgba(255, 248, 220, 0.88) 0%, rgba(252, 214, 140, 0.44) 36%, rgba(168, 216, 204, 0) 76%)",
            }}
          />
          {/* Individual shimmering horizontal sunlight streaks across ripples */}
          <div className="relative flex flex-col items-center gap-1.5 pt-2">
            {[
              { w: "84%", h: "3px", d: "0s" },
              { w: "68%", h: "2.5px", d: "0.7s" },
              { w: "54%", h: "2px", d: "1.4s" },
              { w: "42%", h: "2px", d: "2.1s" },
              { w: "28%", h: "1.5px", d: "2.8s" },
            ].map((bar, i) => (
              <span
                key={i}
                className="animate-sun-glitter block rounded-full bg-gradient-to-r from-transparent via-[#fff8df] to-transparent"
                style={{
                  width: bar.w,
                  height: bar.h,
                  animationDelay: bar.d,
                }}
              />
            ))}
          </div>
        </div>

        {/* WAVE LAYER 1: Distant Slate-Turquoise Sea Swell (establishes clear ocean surface plane) */}
        <motion.div
          style={reduce ? undefined : { x: backX }}
          className="absolute inset-x-[-12%] top-[20%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-a h-full w-full">
            <svg
              viewBox="0 0 1440 160"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="horizonWaveBack" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#85c4b8" stopOpacity="0.68" />
                  <stop offset="48%" stopColor="#75bbae" stopOpacity="0.58" />
                  <stop offset="82%" stopColor="#78bdb0" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,34 C180,14 340,48 540,26 C740,6 920,46 1120,24 C1260,10 1360,34 1440,22 L1440,160 L0,160 Z"
                fill="url(#horizonWaveBack)"
              />
            </svg>
          </div>
        </motion.div>

        {/* WAVE LAYER 2: Mid Sunlit Emerald-Turquoise Rolling Wave */}
        <motion.div
          style={reduce ? undefined : { x: midX }}
          className="absolute inset-x-[-12%] top-[32%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-b h-full w-full">
            <svg
              viewBox="0 0 1440 150"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="horizonWaveMid" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#5eab9d" stopOpacity="0.72" />
                  <stop offset="42%" stopColor="#72bab0" stopOpacity="0.56" />
                  <stop offset="80%" stopColor="#7abeb1" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#7abeb1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,42 C220,66 440,12 680,38 C920,64 1160,14 1440,40 L1440,150 L0,150 Z"
                fill="url(#horizonWaveMid)"
              />
              {/* Translucent sunlit aqua surface crest line */}
              <path
                d="M0,42 C220,66 440,12 680,38 C920,64 1160,14 1440,40"
                stroke="#ffffff"
                strokeOpacity="0.72"
                strokeWidth="2.4"
                fill="none"
              />
            </svg>
          </div>
        </motion.div>

        {/* WAVE LAYER 3: Foreground Breaking Foam Crest + Underwater Transition Skirt */}
        <motion.div
          style={reduce ? undefined : { x: frontX }}
          className="absolute inset-x-[-12%] top-[44%] bottom-0 will-change-transform"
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
                  <stop offset="0%" stopColor="#62b2a4" stopOpacity="0.84" />
                  <stop offset="36%" stopColor="#74bdb0" stopOpacity="0.62" />
                  <stop offset="76%" stopColor="#7cbeb1" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#7cbeb1" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="foamCrestGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f5fcf9" stopOpacity="0.78" />
                  <stop offset="52%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="82%" stopColor="#fff3d2" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#f5fcf9" stopOpacity="0.76" />
                </linearGradient>
              </defs>
              <path
                d="M0,32 C240,4 480,58 760,28 C1020,2 1240,52 1440,26 L1440,140 L0,140 Z"
                fill="url(#horizonWaveFront)"
              />
              {/* Milky sea-foam band along breaking crest */}
              <path
                d="M0,32 C240,4 480,58 760,28 C1020,2 1240,52 1440,26"
                stroke="url(#foamCrestGrad)"
                strokeWidth="4.5"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M0,41 C248,14 486,66 764,37 C1026,12 1244,60 1440,35"
                stroke="#ffffff"
                strokeOpacity="0.46"
                strokeWidth="1.8"
                strokeDasharray="16 14 6 12"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* WAVE FOAM BUBBLES & BREAKING CREST EFFERVESCENCE */}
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
              className="animate-foam-bubble absolute block rounded-full border border-white/80 bg-white/50 shadow-[inset_-1px_-1px_2px_rgba(19,109,95,0.18)]"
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
              className="animate-bubble-idle absolute block rounded-full border border-[#eefbf7]/70 bg-[#ffffff]/35"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
