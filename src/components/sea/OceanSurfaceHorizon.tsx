"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

const SEA_SPRAY_PEARLS = [
  { left: "6%", top: "44%", size: 5, delay: "0s", dur: "4.6s", op: 0.62 },
  { left: "15%", top: "38%", size: 7, delay: "0.9s", dur: "5.0s", op: 0.68 },
  { left: "23%", top: "52%", size: 4, delay: "1.8s", dur: "4.3s", op: 0.5 },
  { left: "33%", top: "46%", size: 8, delay: "1.1s", dur: "5.2s", op: 0.64 },
  { left: "44%", top: "40%", size: 6, delay: "2.3s", dur: "4.7s", op: 0.58 },
  { left: "54%", top: "50%", size: 9, delay: "0.4s", dur: "5.4s", op: 0.68 },
  { left: "63%", top: "42%", size: 5, delay: "1.6s", dur: "4.5s", op: 0.54 },
  { left: "74%", top: "46%", size: 8, delay: "2.0s", dur: "5.0s", op: 0.66 },
  { left: "84%", top: "39%", size: 7, delay: "0.7s", dur: "4.8s", op: 0.62 },
  { left: "93%", top: "48%", size: 5, delay: "2.5s", dur: "4.4s", op: 0.56 },
];

const SUB_SURFACE_BUBBLES = [
  { left: "10%", top: "76%", size: 7, delay: "0.5s", dur: "5.6s" },
  { left: "27%", top: "84%", size: 6, delay: "2.0s", dur: "6.0s" },
  { left: "46%", top: "79%", size: 8, delay: "1.2s", dur: "5.7s" },
  { left: "66%", top: "82%", size: 7, delay: "2.6s", dur: "5.5s" },
  { left: "82%", top: "75%", size: 9, delay: "0.9s", dur: "5.8s" },
];

/**
 * V25 Graceful Curled Watercolor Ocean Horizon (Refined Editorial Ukiyo-e / Ghibli Balance):
 * - Echoes the painterly curled wave artistry of the user's reference mockup, calibrated
 *   with museum-grade restraint (~50% intensity - graceful curls & tapered translucent
 *   sea-foam ribbons, ZERO violent storm splashes or thick rigid white stroke lines).
 * - Seamless flow connection receiving the liquid-silk tail of Segment 7, paired with
 *   aligned sun-glitter shimmer, sparse glass sea-spray pearls, and 5 volumetric god rays
 *   dissolving smoothly with 0px seam into the turquoise underwater depth of Traditional Arts.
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
  const midX = useTransform(smooth, [0, 1], ["-4%", "5%"]);
  const curlX = useTransform(smooth, [0, 1], ["5%", "-4%"]);
  const frontX = useTransform(smooth, [0, 1], ["-3%", "4%"]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-30 -mt-24 w-full select-none sm:-mt-36"
    >
      {/* 1. 5 VOLUMETRIC UNDERWATER CAUSTIC GOD RAYS STRICTLY BELOW THE WATERLINE */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[54%] h-[420px] overflow-x-clip sm:h-[500px]"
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
        </div>
      </div>

      {/* 2. 4-LAYER GRACEFUL CURLED WATERCOLOR OCEAN HORIZON */}
      <div className="relative h-60 w-full overflow-hidden sm:h-80">
        {/* Soft coastal atmospheric mist bridging lower Hero sky into sea without hard edge */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[40%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(214,236,229,0) 0%, rgba(176,220,212,0.3) 58%, rgba(126,196,186,0.4) 100%)",
          }}
        />

        {/* ALIGNED SUN-GLITTER WATER SHIMMER POOL (Locked to max-w-[1380px] right-[18.5%]) */}
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1380px]">
          <div className="absolute top-[42%] right-[18.5%] h-[150px] w-[340px] translate-x-1/2 -translate-y-1/2 sm:h-[195px] sm:w-[480px]">
            <div
              className="animate-sun-breathe h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 46% 36% at 50% 48%, rgba(255, 250, 226, 0.72) 0%, rgba(252, 218, 148, 0.32) 34%, rgba(164, 216, 204, 0) 68%)",
              }}
            />
          </div>
        </div>

        {/* LAYER 1: Distant Translucent Sea-Mist Swell receiving Hero water-ribbon */}
        <motion.div
          style={reduce ? undefined : { x: backX }}
          className="absolute inset-x-[-12%] top-[14%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-a h-full w-full" style={{ animationDuration: "22s" }}>
            <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v25WaveBack" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#9edbd0" stopOpacity="0.46" />
                  <stop offset="38%" stopColor="#65b7aa" stopOpacity="0.56" />
                  <stop offset="78%" stopColor="#72bbb0" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,58 C180,22 360,82 590,42 C820,4 1060,72 1280,32 C1355,18 1405,36 1440,46 L1440,220 L0,220 Z"
                fill="url(#v25WaveBack)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 2: Mid-Back Gentle Curled Watercolor Swell (2 refined organic crests) */}
        <motion.div
          style={reduce ? undefined : { x: midX }}
          className="absolute inset-x-[-12%] top-[24%] bottom-0 will-change-transform"
        >
          <div className="animate-surface-wave-b h-full w-full" style={{ animationDuration: "18s" }}>
            <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v25WaveMid" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#85d2c5" stopOpacity="0.56" />
                  <stop offset="22%" stopColor="#46a397" stopOpacity="0.68" />
                  <stop offset="64%" stopColor="#66b4a7" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v25FoamSoft" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f2fcf9" stopOpacity="0.08" />
                  <stop offset="45%" stopColor="#ffffff" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#d8f5ee" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              {/* Graceful curling crest silhouettes */}
              <path
                d="M0,78 C130,66 232,26 322,22 C356,20 374,34 362,48 C346,36 320,44 334,64 C394,82 540,92 710,56 C846,28 966,18 1044,24 C1074,26 1086,40 1072,52 C1056,42 1034,48 1048,66 C1132,88 1296,68 1440,54 L1440,220 L0,220 Z"
                fill="url(#v25WaveMid)"
              />
              {/* Soft tapered translucent foam lips hugging the two back curls */}
              <path
                d="M214,48 C264,26 312,18 350,24 C368,28 370,40 356,46 C348,34 322,30 282,40 C252,48 232,54 214,48 Z"
                fill="url(#v25FoamSoft)"
              />
              <path
                d="M936,34 C984,18 1028,18 1062,26 C1078,30 1080,42 1068,48 C1058,36 1032,32 994,38 C968,42 950,44 936,34 Z"
                fill="url(#v25FoamSoft)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 3: SIGNATURE GRACEFUL CURLED WATERCOLOR WAVE (Refined Ukiyo-e / Ghibli Balance!) */}
        <motion.div
          style={reduce ? undefined : { x: curlX }}
          className="absolute inset-x-[-12%] top-[33%] bottom-0 will-change-transform"
        >
          <div
            className="animate-surface-wave-a h-full w-full"
            style={{ animationDuration: "15.5s", animationDelay: "0.9s" }}
          >
            <svg viewBox="0 0 1440 230" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v25WaveCurl" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#9de4d7" stopOpacity="0.72" />
                  <stop offset="16%" stopColor="#3c9e93" stopOpacity="0.78" />
                  <stop offset="50%" stopColor="#2b847e" stopOpacity="0.62" />
                  <stop offset="82%" stopColor="#5aaea2" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v25CrestFoam" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.76" />
                  <stop offset="52%" stopColor="#dcf7f0" stopOpacity="0.58" />
                  <stop offset="100%" stopColor="#98ded2" stopOpacity="0.08" />
                </linearGradient>
                <linearGradient id="v25InnerSwirl" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e8faf5" stopOpacity="0" />
                  <stop offset="45%" stopColor="#d8f5ee" stopOpacity="0.46" />
                  <stop offset="100%" stopColor="#96dad0" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* 3 Harmonious Graceful Curled Ocean Crests (left-mid, focal center, right silk-catch) */}
              <path
                d="M0,74 C76,56 146,24 218,22 C252,20 268,36 254,54 C236,40 206,50 222,74 C296,104 454,102 582,58 C652,34 714,18 776,22 C812,24 830,42 814,62 C792,46 756,56 774,82 C854,112 1034,98 1152,52 C1214,28 1272,18 1326,24 C1358,28 1372,42 1358,58 C1340,46 1314,54 1328,74 C1368,86 1408,84 1440,76 L1440,230 L0,230 Z"
                fill="url(#v25WaveCurl)"
              />

              {/* Tapered calligraphic translucent foam ribbons hugging each curl crest (NOT harsh solid blocks!) */}
              <path
                d="M112,48 C158,24 208,16 244,24 C264,28 268,44 252,54 C244,36 218,32 178,42 C146,50 124,56 112,48 Z"
                fill="url(#v25CrestFoam)"
              />
              <path
                d="M628,44 C684,20 742,14 794,24 C818,28 824,46 808,60 C796,40 762,34 714,44 C674,52 646,54 628,44 Z"
                fill="url(#v25CrestFoam)"
              />
              <path
                d="M1194,40 C1246,20 1296,16 1340,26 C1362,32 1366,46 1352,56 C1342,40 1314,34 1274,42 C1240,48 1212,50 1194,40 Z"
                fill="url(#v25CrestFoam)"
              />

              {/* Delicate painterly inner water swirl ribbons inside the wave troughs */}
              <path
                d="M42,102 C142,84 228,118 358,108 C452,100 524,80 604,70 C526,90 454,114 352,120 C222,128 136,96 42,102 Z"
                fill="url(#v25InnerSwirl)"
              />
              <path
                d="M666,94 C780,122 938,116 1094,84 C1154,72 1206,64 1262,62 C1202,76 1146,90 1084,102 C932,130 778,132 666,94 Z"
                fill="url(#v25InnerSwirl)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 4: Soft Foreground Turquoise Blending Swell (0px seam straight into Traditional Arts!) */}
        <motion.div
          style={reduce ? undefined : { x: frontX }}
          className="absolute inset-x-[-12%] top-[56%] bottom-0 will-change-transform"
        >
          <div
            className="animate-surface-wave-b h-full w-full"
            style={{ animationDuration: "14s", animationDelay: "1.8s" }}
          >
            <svg viewBox="0 0 1440 170" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v25WaveFront" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#d2f3eb" stopOpacity="0.46" />
                  <stop offset="14%" stopColor="#4aa69a" stopOpacity="0.68" />
                  <stop offset="52%" stopColor="#6ab6a9" stopOpacity="0.44" />
                  <stop offset="84%" stopColor="#7abeb1" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#7abeb1" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,42 C240,76 490,8 770,46 C1030,80 1250,20 1440,46 L1440,170 L0,170 Z"
                fill="url(#v25WaveFront)"
              />
            </svg>
          </div>
        </motion.div>

        {/* Delicate Translucent Glass Sea-Spray Pearls & Sub-Surface Plunge Bubbles */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {SEA_SPRAY_PEARLS.map((b, i) => (
            <span
              key={`sp-${i}`}
              style={{
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                opacity: b.op,
                animationDelay: b.delay,
                animationDuration: b.dur,
              }}
              className="animate-foam-bubble absolute block rounded-full border border-white/75 bg-gradient-to-br from-white/65 to-transparent"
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
