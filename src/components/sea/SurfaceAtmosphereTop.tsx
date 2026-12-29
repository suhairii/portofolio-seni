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
 * Velvety soft-feathered watercolor cloud cluster (zero harsh borders).
 * Exported so SilkFilmstripHero can also veil parts of the silk ribbon with matching clouds.
 */
export function SoftCloud({
  idPrefix,
  backlit = false,
  className = "",
}: {
  idPrefix: string;
  backlit?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 420 170" fill="none" className={className}>
      <defs>
        <radialGradient id={`${idPrefix}-crown`} cx="52%" cy="28%" r="60%">
          <stop
            offset="0%"
            stopColor={backlit ? "#fffaf0" : "#ffffff"}
            stopOpacity="0.96"
          />
          <stop
            offset="48%"
            stopColor={backlit ? "#fff1d2" : "#f5fbf8"}
            stopOpacity="0.82"
          />
          <stop offset="78%" stopColor="#e5f4ee" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#eef7f4" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${idPrefix}-belly`} cx="50%" cy="46%" r="54%">
          <stop
            offset="0%"
            stopColor={backlit ? "#f6fbf8" : "#f8fcfa"}
            stopOpacity="0.92"
          />
          <stop offset="56%" stopColor="#e4f3ee" stopOpacity="0.68" />
          <stop offset="84%" stopColor="#d4ece5" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#eef7f4" stopOpacity="0" />
        </radialGradient>

        {backlit && (
          <radialGradient id={`${idPrefix}-rim`} cx="54%" cy="32%" r="50%">
            <stop offset="0%" stopColor="#ffe5ad" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#f9cf86" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f9cf86" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {backlit && (
        <ellipse
          cx="222"
          cy="70"
          rx="132"
          ry="56"
          fill={`url(#${idPrefix}-rim)`}
        />
      )}
      <ellipse cx="136" cy="96" rx="108" ry="44" fill={`url(#${idPrefix}-belly)`} />
      <ellipse cx="294" cy="98" rx="106" ry="42" fill={`url(#${idPrefix}-belly)`} />
      <ellipse cx="212" cy="74" rx="124" ry="56" fill={`url(#${idPrefix}-crown)`} />
      <ellipse cx="174" cy="86" rx="92" ry="44" fill={`url(#${idPrefix}-crown)`} />
      <ellipse cx="256" cy="88" rx="96" ry="44" fill={`url(#${idPrefix}-belly)`} />
      <ellipse cx="210" cy="112" rx="166" ry="38" fill={`url(#${idPrefix}-belly)`} />
    </svg>
  );
}

/**
 * Graceful coastal seabird / sea-crane soaring above water with gentle wing flap.
 */
function CoastalSeabird({
  idSuffix,
  className = "",
  flapDelay = "0s",
  flapDur = "3.1s",
  flip = false,
}: {
  idSuffix: string;
  className?: string;
  flapDelay?: string;
  flapDur?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 60"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`birdG-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#14584e" stopOpacity="0.58" />
          <stop offset="65%" stopColor="#2e7c70" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.82" />
        </linearGradient>
      </defs>
      <g
        className="animate-seabird-wing"
        style={{ animationDelay: flapDelay, animationDuration: flapDur }}
      >
        {/* Far sunlit wing */}
        <path
          d="M54 32 C42 16, 22 10, 8 15 C22 18, 36 24, 48 34 Z"
          fill={`url(#birdG-${idSuffix})`}
          opacity="0.72"
        />
        {/* Near sweeping wing */}
        <path
          d="M64 33 C76 14, 96 6, 114 13 C98 18, 82 24, 70 36 Z"
          fill={`url(#birdG-${idSuffix})`}
        />
      </g>
      {/* Slender body & warm beak */}
      <path
        d="M44 35 C54 31, 68 31, 80 35 C70 39, 56 39, 44 35 Z"
        fill="#135249"
        fillOpacity="0.54"
      />
      <path
        d="M78 34 L88 33 L79 36 Z"
        fill="#d9853b"
        fillOpacity="0.65"
      />
      <path
        d="M46 35 L34 38 L44 37 Z"
        fill="#135249"
        fillOpacity="0.44"
      />
    </svg>
  );
}

/**
 * Tiny painterly coastal sailboat gliding lazily along the far sunlit horizon.
 */
function DistantSailboat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 86" fill="none" className={className}>
      <defs>
        <linearGradient id="sailMainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fffdf7" stopOpacity="0.92" />
          <stop offset="68%" stopColor="#e8f4ef" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#a4d3c7" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="sailJibGrad" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff4dc" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#d9ece5" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      {/* Slender mast */}
      <line
        x1="54"
        y1="10"
        x2="54"
        y2="66"
        stroke="#15574d"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      {/* Mainsail */}
      <path
        d="M52 13 C36 28, 28 48, 24 63 L52 63 Z"
        fill="url(#sailMainGrad)"
      />
      {/* Sunlit foresail / jib */}
      <path
        d="M56 19 C70 34, 78 49, 82 63 L56 63 Z"
        fill="url(#sailJibGrad)"
      />
      {/* Warm wood/emerald hull */}
      <path
        d="M16 65 L92 65 C84 74, 70 76, 54 76 C36 76, 24 73, 16 65 Z"
        fill="#15564d"
        fillOpacity="0.48"
      />
      {/* Soft reflected shadow beneath hull */}
      <ellipse
        cx="54"
        cy="79"
        rx="34"
        ry="3"
        fill="#176a5e"
        fillOpacity="0.16"
      />
    </svg>
  );
}

/**
 * Pure ABOVE-WATER Sky & Coastal Horizon Atmosphere (V20):
 * - Luminous golden sun genuinely nestled behind velvety feathered clouds.
 * - Soft sky crepuscular beams fanning toward the distant ocean horizon.
 * - Above-water coastal wildlife & objects: soaring seabirds, distant misty
 *   coastal headland, and a tiny sailboat gliding along the horizon.
 * (The rolling ocean waves & underwater plunge boundary live at the bottom of
 * the Hero in `OceanSurfaceHorizon.tsx` directly above "Traditional Arts".)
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
  const horizonY = useTransform(smooth, [0, 1], [0, 28]);
  const raysOpacity = useTransform(smooth, [0, 0.9], [1, 0.25]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* 1. WARM ATMOSPHERIC SUNLIGHT CORONA & FEATHERED SKY CREPUSCULAR RAYS */}
      <motion.div
        style={reduce ? undefined : { y: skyY, opacity: raysOpacity }}
        className="absolute inset-x-0 top-0 h-[820px] will-change-transform"
      >
        {/* Warm golden sky bloom behind the veiled sun */}
        <div
          className="animate-sun-breathe absolute -top-24 right-[-6%] h-[440px] w-[540px] rounded-full sm:-top-20 sm:right-[1%] sm:h-[540px] sm:w-[700px]"
          style={{
            background:
              "radial-gradient(ellipse at 54% 46%, rgba(255, 244, 212, 0.78) 0%, rgba(248, 206, 134, 0.36) 28%, rgba(235, 178, 110, 0.13) 54%, rgba(238, 247, 244, 0) 76%)",
          }}
        />

        {/* Soft sky sunlight rays radiating downward toward the sea surface */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.95) 26%, rgba(0,0,0,0.5) 75%, transparent 98%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.95) 26%, rgba(0,0,0,0.5) 75%, transparent 98%)",
          }}
        >
          <div
            className="animate-sunbeam-a absolute top-14 right-[10%] h-[760px] w-[220px] origin-top rotate-[22deg] sm:right-[14%] sm:w-[300px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 247, 222, 0.14) 24%, rgba(255, 251, 236, 0.42) 50%, rgba(255, 247, 222, 0.14) 76%, transparent 100%)",
            }}
          />
          <div
            className="animate-sunbeam-b absolute top-16 right-[2%] h-[700px] w-[170px] origin-top rotate-[7deg] sm:right-[6%] sm:w-[230px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 244, 210, 0.12) 25%, rgba(255, 249, 230, 0.34) 50%, rgba(255, 244, 210, 0.12) 75%, transparent 100%)",
            }}
          />
          <div
            className="animate-sunbeam-b absolute top-24 right-[20%] h-[680px] w-[200px] origin-top rotate-[32deg] sm:right-[24%] sm:w-[260px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(242, 252, 248, 0.1) 25%, rgba(255, 253, 245, 0.28) 50%, rgba(242, 252, 248, 0.1) 75%, transparent 100%)",
            }}
          />
        </div>
      </motion.div>

      {/* 2. VEILED SUN & VELVETY LAYERED SKY CLOUDS */}
      <motion.div
        style={reduce ? undefined : { y: skyY }}
        className="absolute inset-x-0 top-0 h-72 will-change-transform sm:h-80"
      >
        <div className="animate-cloud-b absolute top-8 -left-10 w-[260px] opacity-85 sm:left-[2%] sm:w-[350px]">
          <SoftCloud idPrefix="cl-left" className="h-auto w-full" />
        </div>

        <div
          className="animate-cloud-a absolute top-4 left-[30%] hidden w-[260px] opacity-65 md:block"
          style={{ animationDuration: "36s", animationDelay: "4s" }}
        >
          <SoftCloud idPrefix="cl-mid" className="h-auto w-full" />
        </div>

        <div
          className="animate-cloud-b absolute top-6 right-[3%] w-[280px] opacity-78 sm:right-[7%] sm:w-[360px]"
          style={{ animationDuration: "38s" }}
        >
          <SoftCloud idPrefix="cl-sun-back" backlit className="h-auto w-full" />
        </div>

        {/* Luminous Soft-Edged Golden Sun Orb */}
        <div
          className="animate-sun-breathe absolute top-11 right-[11%] h-24 w-24 rounded-full sm:top-12 sm:right-[14.5%] sm:h-32 sm:w-32"
          style={{
            background:
              "radial-gradient(circle at 46% 44%, #fffcf2 0%, #fce0a4 34%, #f1aa59 64%, rgba(232, 144, 62, 0.35) 82%, rgba(232, 144, 62, 0) 100%)",
          }}
        />

        {/* Main veiling cloud passing IN FRONT of the Sun */}
        <div className="animate-cloud-a absolute top-12 right-[1%] w-[310px] sm:top-14 sm:right-[4.5%] sm:w-[420px]">
          <SoftCloud idPrefix="cl-sun-veil" backlit className="h-auto w-full" />
        </div>

        {/* Translucent foreground wisp brushing across upper sun rim */}
        <div
          className="animate-cloud-b absolute top-10 right-[6%] w-[220px] opacity-72 sm:top-11 sm:right-[10%] sm:w-[300px]"
          style={{ animationDuration: "30s", animationDelay: "1.8s" }}
        >
          <SoftCloud idPrefix="cl-sun-wisp" backlit className="h-auto w-full" />
        </div>
      </motion.div>

      {/* 3. ABOVE-WATER COASTAL WILDLIFE: SOARING SEABIRDS */}
      <motion.div
        style={reduce ? undefined : { y: skyY }}
        className="absolute inset-x-0 top-16 h-[420px] will-change-transform"
      >
        {/* Left-sky gliding coastal bird pair */}
        <div
          className="animate-seabird-soar absolute left-[4%] top-20 w-14 opacity-80 sm:left-[7%] sm:w-20"
          style={{ animationDuration: "13s" }}
        >
          <CoastalSeabird idSuffix="sb-l1" flapDur="3.2s" />
        </div>
        <div
          className="animate-seabird-soar absolute left-[11%] top-32 w-10 opacity-60 sm:left-[13%] sm:w-14"
          style={{ animationDuration: "15s", animationDelay: "1.8s" }}
        >
          <CoastalSeabird idSuffix="sb-l2" flapDur="2.8s" flapDelay="0.6s" />
        </div>

        {/* Right-sky graceful soaring birds near the sunlit clouds */}
        <div
          className="animate-seabird-soar absolute right-[5%] top-36 w-12 opacity-72 sm:right-[9%] sm:w-16"
          style={{ animationDuration: "14s", animationDelay: "2.4s" }}
        >
          <CoastalSeabird idSuffix="sb-r1" flip flapDur="3.0s" flapDelay="0.4s" />
        </div>
        <div
          className="animate-seabird-soar absolute right-[18%] top-24 hidden w-9 opacity-50 md:block"
          style={{ animationDuration: "16s", animationDelay: "4.1s" }}
        >
          <CoastalSeabird idSuffix="sb-r2" flip flapDur="2.6s" flapDelay="1.1s" />
        </div>
      </motion.div>

      {/* 4. DISTANT MISTY COASTAL HEADLAND & TINY SAILBOAT ALONG LOWER HORIZON */}
      <motion.div
        style={reduce ? undefined : { y: horizonY }}
        className="absolute inset-x-0 bottom-24 h-44 will-change-transform sm:bottom-28 sm:h-52"
      >
        {/* Painterly far misty island & headland sitting softly on the horizon */}
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-x-0 bottom-0 h-full w-full"
        >
          <defs>
            <linearGradient id="farIslandGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6eb4a7" stopOpacity="0.22" />
              <stop offset="70%" stopColor="#a7d7cc" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#d8eee7" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 154 C140 112, 240 108, 370 132 C470 150, 560 158, 690 154 L690 200 L0 200 Z"
            fill="url(#farIslandGrad)"
          />
          <path
            d="M940 162 C1060 124, 1180 96, 1300 116 C1370 128, 1410 140, 1440 146 L1440 200 L940 200 Z"
            fill="url(#farIslandGrad)"
            opacity="0.82"
          />
        </svg>

        {/* Tiny distant coastal sailboat resting gracefully near left-mid horizon */}
        <div className="animate-sailboat-bob absolute bottom-5 left-[8%] w-12 opacity-75 sm:left-[12%] sm:w-16">
          <DistantSailboat className="h-auto w-full" />
        </div>
      </motion.div>
    </div>
  );
}
