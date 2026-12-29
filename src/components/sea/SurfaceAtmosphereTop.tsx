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
 * Velvety soft-feathered watercolor cloud cluster (ZERO harsh edges).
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
          <stop offset="0%" stopColor={backlit ? "#fffaf0" : "#ffffff"} stopOpacity="0.96" />
          <stop offset="48%" stopColor={backlit ? "#fff1d2" : "#f5fbf8"} stopOpacity="0.82" />
          <stop offset="78%" stopColor="#e5f4ee" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ddf0ea" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${idPrefix}-belly`} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor={backlit ? "#f6fbf8" : "#f8fcfa"} stopOpacity="0.92" />
          <stop offset="56%" stopColor="#e4f3ee" stopOpacity="0.68" />
          <stop offset="84%" stopColor="#d4ece5" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ddf0ea" stopOpacity="0" />
        </radialGradient>

        {backlit && (
          <radialGradient id={`${idPrefix}-rim`} cx="54%" cy="32%" r="50%">
            <stop offset="0%" stopColor="#ffe5ad" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#f9cf86" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f9cf86" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {backlit && <ellipse cx="222" cy="70" rx="132" ry="56" fill={`url(#${idPrefix}-rim)`} />}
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
 * V23 Detailed Layered Watercolor Coastal Seabird (Art-Book Quality):
 * Crafted to match the translucent layered watercolor artistry of DelicateJellyfish
 * and WatercolorSeaTurtle: articulated primary wingtip feathers, sunlit golden-ivory
 * leading wing rim, slender sea-emerald plumage, forked tail, and warm amber beak.
 */
function WatercolorSeabird({
  idSuffix,
  flip = false,
  flapDur = "3.4s",
  flapDelay = "0s",
  className = "",
}: {
  idSuffix: string;
  flip?: boolean;
  flapDur?: string;
  flapDelay?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 96"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        {/* Near sweeping sunlit wing: luminous cream-white leading edge into translucent sea-jade */}
        <linearGradient id={`wbNear-${idSuffix}`} x1="15%" y1="10%" x2="88%" y2="85%">
          <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#e8f6f1" stopOpacity="0.88" />
          <stop offset="72%" stopColor="#5aaea0" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#165e53" stopOpacity="0.58" />
        </linearGradient>

        {/* Far receding wing: atmospheric misted sea-slate wash */}
        <linearGradient id={`wbFar-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d9efe8" stopOpacity="0.72" />
          <stop offset="58%" stopColor="#469689" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#134e45" stopOpacity="0.46" />
        </linearGradient>

        {/* Sculpted torso: sunlit ivory belly with soft teal dorsal tone */}
        <linearGradient id={`wbBody-${idSuffix}`} x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#fffef9" stopOpacity="0.94" />
          <stop offset="52%" stopColor="#c9e9df" stopOpacity="0.84" />
          <stop offset="100%" stopColor="#19665b" stopOpacity="0.68" />
        </linearGradient>

        {/* Golden sunlit leading-edge feather highlight */}
        <linearGradient id={`wbSunRim-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffe5ad" stopOpacity="0.92" />
          <stop offset="65%" stopColor="#fffdf7" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#fffdf7" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Articulated flapping wings group */}
      <g
        className="animate-seabird-wing"
        style={{
          animationDuration: flapDur,
          animationDelay: flapDelay,
          transformOrigin: "84px 52px",
        }}
      >
        {/* FAR WING (swept gracefully forward-up with fanned primary feather tips) */}
        <path
          d="M78 48 C64 30, 44 16, 20 12 C28 19, 34 24, 38 28 C28 24, 18 22, 10 23 C22 28, 32 33, 42 38 C34 37, 25 37, 18 39 C34 44, 54 48, 72 52 Z"
          fill={`url(#wbFar-${idSuffix})`}
        />
        <path
          d="M74 46 C58 30, 38 18, 22 14"
          stroke={`url(#wbSunRim-${idSuffix})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* NEAR WING (layered translucent plumage + 4 distinct primary feather tips) */}
        <path
          d="M90 50 C106 28, 128 12, 158 8 C148 16, 140 22, 134 26 C148 22, 160 20, 170 21 C156 28, 144 33, 132 37 C144 36, 154 36, 162 38 C148 44, 134 46, 122 47 C132 49, 142 50, 148 52 C128 56, 108 56, 86 55 Z"
          fill={`url(#wbNear-${idSuffix})`}
        />
        {/* Delicate feather barb lines on inner wing */}
        <path
          d="M104 42 C118 30, 134 20, 150 14 M110 46 C126 38, 144 30, 162 24 M112 50 C128 46, 142 42, 154 39"
          stroke="#13544b"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        {/* Golden sunlit leading edge catching upper-right Sun */}
        <path
          d="M92 48 C108 27, 130 13, 156 9"
          stroke={`url(#wbSunRim-${idSuffix})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      {/* Forked coastal tern tail feathers */}
      <path
        d="M72 55 C56 59, 40 65, 24 72 C38 68, 52 64, 62 62 C48 68, 38 74, 30 80 C46 74, 62 67, 78 60 Z"
        fill="#196157"
        fillOpacity="0.48"
      />

      {/* Sculpted slender bird body & gracefully curved neck */}
      <path
        d="M66 56 C78 49, 96 47, 114 52 C121 54, 126 56, 128 59 C122 61, 114 61, 104 61 C92 63, 78 62, 66 56 Z"
        fill={`url(#wbBody-${idSuffix})`}
      />
      {/* Sunlit dorsal neck rim */}
      <path
        d="M76 53 C92 48, 108 49, 123 55"
        stroke="#fffef7"
        strokeOpacity="0.72"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Warm amber-ochre slender beak & subtle eye */}
      <path
        d="M126 57 L140 59 L126 60.5 Z"
        fill="#df8d3e"
        fillOpacity="0.82"
      />
      <circle cx="121.5" cy="56.5" r="1.25" fill="#092d28" fillOpacity="0.82" />
    </svg>
  );
}

/**
 * V23 Refined Hero Sky Atmosphere:
 * - Sun Orb lifted & clouds gently shifted down-right so ~65% of the radiant golden sun
 *   shines clearly while backlit velvety clouds romantically cradle its lower-right rim.
 * - 4 soft-feathered crepuscular sunbeams fanning diagonally down-left toward the Silk Flow.
 * - 3 detailed layered watercolor coastal seabirds soaring peacefully in open sky pockets
 *   (zero M-shaped strokes, zero boats, zero upper wave line).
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

  const skyY = useTransform(smooth, [0, 1], [0, 48]);
  const birdsY = useTransform(smooth, [0, 1], [0, 32]);
  const raysOpacity = useTransform(smooth, [0, 0.85], [1, 0.18]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[960px] overflow-hidden sm:h-[1180px]"
    >
      {/* 1. FEATHERED ATMOSPHERIC SUNLIGHT CORONA & 4 CREPUSCULAR RAYS */}
      <motion.div
        style={reduce ? undefined : { y: skyY, opacity: raysOpacity }}
        className="absolute inset-x-0 top-0 h-[820px] will-change-transform"
      >
        <div
          className="animate-sun-breathe absolute -top-24 right-[-4%] h-[440px] w-[560px] rounded-full sm:-top-22 sm:right-[2%] sm:h-[560px] sm:w-[720px]"
          style={{
            background:
              "radial-gradient(ellipse at 54% 44%, rgba(255, 246, 218, 0.78) 0%, rgba(249, 210, 138, 0.38) 28%, rgba(235, 178, 110, 0.13) 54%, rgba(221, 240, 234, 0) 76%)",
          }}
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.95) 22%, rgba(0,0,0,0.55) 66%, transparent 98%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.95) 22%, rgba(0,0,0,0.55) 66%, transparent 98%)",
          }}
        >
          <div
            className="animate-sunbeam-a absolute top-14 right-[10%] h-[760px] w-[220px] origin-top rotate-[24deg] sm:right-[14%] sm:w-[300px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 247, 222, 0.14) 24%, rgba(255, 251, 236, 0.42) 50%, rgba(255, 247, 222, 0.14) 76%, transparent 100%)",
            }}
          />

          <div
            className="animate-sunbeam-b absolute top-16 right-[2%] h-[700px] w-[170px] origin-top rotate-[8deg] sm:right-[6%] sm:w-[230px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 244, 210, 0.12) 25%, rgba(255, 249, 230, 0.34) 50%, rgba(255, 244, 210, 0.12) 75%, transparent 100%)",
            }}
          />

          <div
            className="animate-sunbeam-b absolute top-24 right-[20%] h-[680px] w-[200px] origin-top rotate-[33deg] sm:right-[24%] sm:w-[260px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(242, 252, 248, 0.1) 25%, rgba(255, 253, 245, 0.28) 50%, rgba(242, 252, 248, 0.1) 75%, transparent 100%)",
            }}
          />

          <div
            className="animate-sunbeam-a absolute top-28 right-[36%] hidden h-[600px] w-[190px] origin-top rotate-[38deg] sm:block"
            style={{
              animationDelay: "2.2s",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(240, 252, 248, 0.08) 28%, rgba(255, 252, 242, 0.22) 50%, rgba(240, 252, 248, 0.08) 72%, transparent 100%)",
            }}
          />
        </div>
      </motion.div>

      {/* 2. RADIANT SUN (~65% REVEALED) WITH SHIFTED VELVETY BACKLIT CLOUDS */}
      <motion.div
        style={reduce ? undefined : { y: skyY }}
        className="absolute inset-x-0 top-0 h-72 will-change-transform sm:h-80"
      >
        <div className="animate-cloud-b absolute top-8 -left-10 w-[260px] opacity-80 sm:left-[2%] sm:w-[340px]">
          <SoftCloud idPrefix="cl-left" className="h-auto w-full" />
        </div>

        <div
          className="animate-cloud-a absolute top-4 left-[30%] hidden w-[260px] opacity-56 md:block"
          style={{ animationDuration: "36s", animationDelay: "4s" }}
        >
          <SoftCloud idPrefix="cl-mid" className="h-auto w-full" />
        </div>

        {/* Soft haze cloud behind the lower-right side of the Sun */}
        <div
          className="animate-cloud-b absolute top-10 right-[0%] w-[270px] opacity-70 sm:top-11 sm:right-[3%] sm:w-[360px]"
          style={{ animationDuration: "38s" }}
        >
          <SoftCloud idPrefix="cl-sun-back" backlit className="h-auto w-full" />
        </div>

        {/* Luminous Soft-Edged Golden Sun Orb (~65% cleanly shining above & left of the veiling cloud!) */}
        <div
          className="animate-sun-breathe absolute top-5 right-[12%] h-28 w-28 rounded-full sm:top-6 sm:right-[15.5%] sm:h-36 sm:w-36"
          style={{
            background:
              "radial-gradient(circle at 46% 44%, #fffef6 0%, #fee7b3 34%, #f4b362 62%, rgba(235, 152, 68, 0.34) 80%, rgba(235, 152, 68, 0) 100%)",
          }}
        />

        {/* MAIN VEILING CLOUD shifted gently down-right to cradle only the lower-right ~35% of the Sun */}
        <div className="animate-cloud-a absolute top-16 right-[-4%] w-[295px] sm:top-20 sm:right-[1.5%] sm:w-[395px]">
          <SoftCloud idPrefix="cl-sun-veil" backlit className="h-auto w-full" />
        </div>

        {/* Delicate translucent cirrus wisp brushing lightly past the Sun's lower-left edge */}
        <div
          className="animate-cloud-b absolute top-15 right-[12%] w-[200px] opacity-44 sm:top-18 sm:right-[16.5%] sm:w-[265px]"
          style={{ animationDuration: "30s", animationDelay: "1.8s" }}
        >
          <SoftCloud idPrefix="cl-sun-wisp" backlit className="h-auto w-full" />
        </div>
      </motion.div>

      {/* 3. DETAILED LAYERED WATERCOLOR COASTAL SEABIRDS IN OPEN SKY NEGATIVE-SPACE POCKETS */}
      <motion.div
        style={reduce ? undefined : { y: birdsY }}
        className="absolute inset-0 will-change-transform"
      >
        {/* Main sunlit coastal seabird pair soaring in the wide open upper-right sky pocket (beside Seg 2-4) */}
        <div
          className="animate-seabird-soar absolute top-[290px] right-[5%] w-18 opacity-86 sm:top-[320px] sm:right-[10%] sm:w-28 lg:right-[12%] lg:w-32"
          style={{ animationDuration: "13s" }}
        >
          <WatercolorSeabird idSuffix="wb-r1" flip flapDur="3.4s" />
        </div>

        <div
          className="animate-seabird-soar absolute top-[350px] right-[16%] w-12 opacity-64 sm:top-[405px] sm:right-[20%] sm:w-18 lg:right-[22%] lg:w-21"
          style={{ animationDuration: "15.5s", animationDelay: "1.8s" }}
        >
          <WatercolorSeabird idSuffix="wb-r2" flip flapDur="3.0s" flapDelay="0.65s" />
        </div>

        {/* Distant quiet watercolor seabird gliding across the open lower-left sea sky (beside Seg 6) */}
        <div
          className="animate-seabird-soar absolute top-[690px] left-[4%] hidden w-14 opacity-54 sm:block sm:top-[820px] sm:left-[8%] sm:w-18 lg:top-[900px] lg:left-[10%] lg:w-20"
          style={{ animationDuration: "16.5s", animationDelay: "3.2s" }}
        >
          <WatercolorSeabird idSuffix="wb-l1" flapDur="3.6s" flapDelay="1.1s" />
        </div>
      </motion.div>
    </div>
  );
}
