"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

/**
 * Sky-to-Sea Surface Atmosphere at the very top of the page:
 * 1. Warm Amber Sun partially veiled by softly drifting coastal clouds.
 * 2. Subtle crepuscular glow breaking through cloud gaps.
 * 3. 3-layer calm rolling surface ocean waves along the upper shoreline.
 * 4. Volumetric underwater sunbeams (god rays) refracting down into the sea.
 * Pure GPU transform/opacity, zero WebGL, 60fps mobile-ready.
 */
export function SurfaceAtmosphereTop() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    mass: 0.55,
  });

  const skyY = useTransform(smooth, [0, 1], [0, 56]);
  const waveY = useTransform(smooth, [0, 1], [0, 32]);
  const raysOpacity = useTransform(smooth, [0, 0.85], [1, 0.18]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[760px] overflow-hidden sm:h-[860px]"
    >
      {/* 1. SKY BAND: Warm Sun + Cloud-Filtered Glow + Soft Drifting Clouds */}
      <motion.div
        style={reduce ? undefined : { y: skyY }}
        className="absolute inset-x-0 top-0 h-56 will-change-transform sm:h-64"
      >
        {/* Warm Horizon Sun with soft golden atmospheric halo */}
        <div
          className="animate-sun-breathe absolute top-11 right-[9%] h-20 w-20 rounded-full sm:top-12 sm:right-[13%] sm:h-28 sm:w-28"
          style={{
            background:
              "radial-gradient(circle at 42% 38%, #fde3a8 0%, #f0a452 46%, #e48a3b 76%, rgba(228, 138, 59, 0) 100%)",
            boxShadow:
              "0 0 90px 30px rgba(242, 178, 102, 0.28), 0 0 180px 70px rgba(247, 224, 172, 0.24)",
          }}
        />

        {/* Subtle sunlit crepuscular haze radiating through cloud break */}
        <svg
          viewBox="0 0 1440 300"
          preserveAspectRatio="xMidYMin slice"
          fill="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="cloudGapGlow" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#fff4d6" stopOpacity="0.46" />
              <stop offset="65%" stopColor="#eef9f4" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#ddf0ea" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="cloudFillSoft" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#eef8f5" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#d7ede6" stopOpacity="0.12" />
            </linearGradient>
          </defs>

          {/* Soft light fans escaping from behind the drifting cloud */}
          <polygon points="1160,64 1260,64 1020,290 790,290" fill="url(#cloudGapGlow)" />
          <polygon points="1220,76 1310,76 1410,290 1180,290" fill="url(#cloudGapGlow)" opacity="0.72" />

          {/* Cloud 1: Gently passing right across lower edge of the Sun (veiling sunlight) */}
          <g className="animate-cloud-a">
            <path
              d="M990 128 C1006 102, 1044 96, 1076 106 C1098 84, 1148 80, 1182 98 C1214 88, 1258 96, 1278 118 C1304 114, 1332 126, 1344 142 C1232 152, 1086 150, 990 128 Z"
              fill="url(#cloudFillSoft)"
            />
          </g>

          {/* Cloud 2: Quiet distant cloud drifting across upper-left sky */}
          <g className="animate-cloud-b" opacity="0.78">
            <path
              d="M78 114 C96 92, 134 86, 166 96 C192 74, 244 74, 276 92 C308 86, 344 98, 362 116 C272 126, 164 126, 78 114 Z"
              fill="url(#cloudFillSoft)"
            />
          </g>

          {/* Cloud 3: High thin mist cloud mid-center */}
          <g className="animate-cloud-a" style={{ animationDuration: "34s", animationDelay: "3s" }} opacity="0.58">
            <path
              d="M520 86 C542 68, 584 66, 616 76 C644 60, 694 62, 722 80 C658 92, 578 92, 520 86 Z"
              fill="url(#cloudFillSoft)"
            />
          </g>
        </svg>
      </motion.div>

      {/* 2. UNDERWATER SUNBEAMS (GOD RAYS) refracting from surface waves down into the sea */}
      <motion.div
        style={reduce ? undefined : { opacity: raysOpacity }}
        className="absolute inset-x-0 top-24 bottom-0 will-change-transform sm:top-28"
      >
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          fill="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="godRayWarm" x1="50%" y1="0%" x2="45%" y2="100%">
              <stop offset="0%" stopColor="#fff8e3" stopOpacity="0.46" />
              <stop offset="32%" stopColor="#eefaf5" stopOpacity="0.22" />
              <stop offset="72%" stopColor="#c5e6dc" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#c4e4db" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="godRayCool" x1="50%" y1="0%" x2="48%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
              <stop offset="45%" stopColor="#def4ec" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#c4e4db" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g className="animate-sunbeam-a">
            <polygon points="1040,0 1170,0 820,700 590,700" fill="url(#godRayWarm)" />
            <polygon points="1220,0 1330,0 1160,680 980,680" fill="url(#godRayWarm)" opacity="0.78" />
          </g>

          <g className="animate-sunbeam-b">
            <polygon points="780,0 890,0 560,640 390,640" fill="url(#godRayCool)" />
            <polygon points="440,0 530,0 260,560 130,560" fill="url(#godRayCool)" opacity="0.65" />
          </g>
        </svg>
      </motion.div>

      {/* 3. CALM 3-LAYER SURFACE OCEAN WAVES along the very top horizon */}
      <motion.div
        style={reduce ? undefined : { y: waveY }}
        className="absolute inset-x-0 top-14 h-24 overflow-hidden will-change-transform sm:top-16 sm:h-28"
      >
        {/* Back gentle sea swell */}
        <div className="animate-surface-wave-a absolute inset-x-[-10%] inset-y-0">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0,52 C220,24 440,78 720,46 C1000,16 1220,74 1440,44 C1260,88 1010,36 730,66 C450,96 210,44 0,72 Z"
              fill="#97cfc2"
              fillOpacity="0.32"
            />
          </svg>
        </div>

        {/* Mid sunlit translucent wave ribbon */}
        <div className="animate-surface-wave-b absolute inset-x-[-10%] inset-y-0">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0,64 C260,92 500,34 780,62 C1040,88 1240,38 1440,60 C1230,56 1020,100 760,76 C480,50 250,102 0,78 Z"
              fill="#72b9ab"
              fillOpacity="0.28"
            />
          </svg>
        </div>

        {/* Crisp sunlit sea-foam surface shimmer line */}
        <div
          className="animate-surface-wave-a absolute inset-x-[-10%] inset-y-0"
          style={{ animationDuration: "15s", animationDelay: "1.6s" }}
        >
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0,68 C260,42 520,88 800,60 C1060,36 1260,78 1440,56"
              stroke="#ffffff"
              strokeOpacity="0.68"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M0,76 C280,52 540,94 820,68 C1080,46 1270,84 1440,64"
              stroke="#1a7d6d"
              strokeOpacity="0.2"
              strokeWidth="1.2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}
