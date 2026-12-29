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
 * Detailed Layered Watercolor Coastal Seabird (Art-Book Quality):
 * Articulated primary wingtip feathers, sunlit golden-ivory leading rim,
 * translucent sea-emerald plumage, forked tail, and warm amber beak.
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
        <linearGradient id={`wbNear-${idSuffix}`} x1="15%" y1="10%" x2="88%" y2="85%">
          <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.95" />
          <stop offset="38%" stopColor="#e8f6f1" stopOpacity="0.88" />
          <stop offset="72%" stopColor="#5aaea0" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#165e53" stopOpacity="0.58" />
        </linearGradient>

        <linearGradient id={`wbFar-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d9efe8" stopOpacity="0.72" />
          <stop offset="58%" stopColor="#469689" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#134e45" stopOpacity="0.46" />
        </linearGradient>

        <linearGradient id={`wbBody-${idSuffix}`} x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#fffef9" stopOpacity="0.94" />
          <stop offset="52%" stopColor="#c9e9df" stopOpacity="0.84" />
          <stop offset="100%" stopColor="#19665b" stopOpacity="0.68" />
        </linearGradient>

        <linearGradient id={`wbSunRim-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffe5ad" stopOpacity="0.92" />
          <stop offset="65%" stopColor="#fffdf7" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#fffdf7" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g
        className="animate-seabird-wing"
        style={{
          animationDuration: flapDur,
          animationDelay: flapDelay,
          transformOrigin: "84px 52px",
        }}
      >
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

        <path
          d="M90 50 C106 28, 128 12, 158 8 C148 16, 140 22, 134 26 C148 22, 160 20, 170 21 C156 28, 144 33, 132 37 C144 36, 154 36, 162 38 C148 44, 134 46, 122 47 C132 49, 142 50, 148 52 C128 56, 108 56, 86 55 Z"
          fill={`url(#wbNear-${idSuffix})`}
        />
        <path
          d="M104 42 C118 30, 134 20, 150 14 M110 46 C126 38, 144 30, 162 24 M112 50 C128 46, 142 42, 154 39"
          stroke="#13544b"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <path
          d="M92 48 C108 27, 130 13, 156 9"
          stroke={`url(#wbSunRim-${idSuffix})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M72 55 C56 59, 40 65, 24 72 C38 68, 52 64, 62 62 C48 68, 38 74, 30 80 C46 74, 62 67, 78 60 Z"
        fill="#196157"
        fillOpacity="0.48"
      />

      <path
        d="M66 56 C78 49, 96 47, 114 52 C121 54, 126 56, 128 59 C122 61, 114 61, 104 61 C92 63, 78 62, 66 56 Z"
        fill={`url(#wbBody-${idSuffix})`}
      />
      <path
        d="M76 53 C92 48, 108 49, 123 55"
        stroke="#fffef7"
        strokeOpacity="0.72"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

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
 * V24 Zoom-Locked Rigid-Body Hero Sky Atmosphere:
 * - Sun Orb, Concentric Corona Halo, 4 Diagonal Crepuscular Sunbeams, and 3 Veiling
 *   Cloud Layers are ALL locked to ONE single rigid-body SunAnchor origin (0, 0) inside
 *   the Hero's max-w-[1380px] coordinate frame -> mathematically guaranteed 0.00px drift
 *   across ANY browser zoom (25% to 400%) or monitor width!
 * - Outer wrappers hold fixed translation/rotation while inner elements run gentle GPU
 *   breathing/sway animations so CSS transforms never clobber alignment.
 * - Preserves ~65% revealed warm golden sun & 3 detailed watercolor coastal seabirds.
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

  const skyY = useTransform(smooth, [0, 1], [0, 44]);
  const birdsY = useTransform(smooth, [0, 1], [0, 28]);
  const raysOpacity = useTransform(smooth, [0, 0.85], [1, 0.2]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[1040px] overflow-x-clip overflow-y-hidden sm:h-[1260px]"
    >
      {/* Unified max-w-[1380px] Sky Coordinate Frame matching Hero content alignment */}
      <motion.div
        style={reduce ? undefined : { y: skyY }}
        className="relative mx-auto h-full w-full max-w-[1380px] will-change-transform"
      >
        {/* Distant calm left & mid sky clouds */}
        <div className="animate-cloud-b absolute top-8 -left-6 w-[250px] opacity-78 sm:left-4 sm:w-[340px]">
          <SoftCloud idPrefix="cl-left" className="h-auto w-full" />
        </div>

        <div
          className="animate-cloud-a absolute top-4 left-[31%] hidden w-[255px] opacity-55 md:block"
          style={{ animationDuration: "36s", animationDelay: "4s" }}
        >
          <SoftCloud idPrefix="cl-mid" className="h-auto w-full" />
        </div>

        {/* ===================================================================== */}
        {/* SINGLE RIGID-BODY CELESTIAL SUN ANCHOR (Origin 0,0 = Exact Sun Center) */}
        {/* Zero drift between Sun, Corona, Beams, & Clouds at ANY browser zoom!  */}
        {/* ===================================================================== */}
        <div
          data-sun-anchor="true"
          className="absolute top-[74px] right-[18%] h-0 w-0 sm:top-[96px] sm:right-[18.5%]"
        >
          {/* 1. CONCENTRIC GOLDEN CORONA HALO (Mathematically dead-centered at 0,0!) */}
          <motion.div
            data-sun-corona="true"
            style={reduce ? undefined : { opacity: raysOpacity }}
            className="pointer-events-none absolute top-0 left-0 h-[440px] w-[540px] -translate-x-1/2 -translate-y-1/2 sm:h-[580px] sm:w-[740px]"
          >
            <div
              className="animate-sun-breathe h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 50% 48% at 50% 50%, rgba(255, 246, 218, 0.80) 0%, rgba(249, 210, 138, 0.38) 28%, rgba(235, 178, 110, 0.13) 54%, rgba(221, 240, 234, 0) 76%)",
              }}
            />
          </motion.div>

          {/* 2. ALL 4 CREPUSCULAR SUNBEAMS ANCHORED AT SUN CENTER (0,0) */}
          <motion.div
            style={reduce ? undefined : { opacity: raysOpacity }}
            className="pointer-events-none absolute top-0 left-0 h-0 w-0"
          >
            {/* Beam 1: Primary warm beam fanning down-left toward Silk Flow */}
            <div
              className="absolute top-0 left-0 h-[760px] w-[220px] -translate-x-1/2 origin-top rotate-[24deg] sm:w-[290px]"
              style={{
                maskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.92) 14%, rgba(0,0,0,0.5) 62%, transparent 98%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.92) 14%, rgba(0,0,0,0.5) 62%, transparent 98%)",
              }}
            >
              <div
                className="animate-sunbeam-a h-full w-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255, 247, 222, 0.14) 24%, rgba(255, 251, 236, 0.42) 50%, rgba(255, 247, 222, 0.14) 76%, transparent 100%)",
                }}
              />
            </div>

            {/* Beam 2: Warm-gold beam angling gently down-right */}
            <div
              className="absolute top-0 left-0 h-[690px] w-[160px] -translate-x-1/2 origin-top rotate-[6deg] sm:w-[220px]"
              style={{
                maskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 16%, rgba(0,0,0,0.45) 64%, transparent 98%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 16%, rgba(0,0,0,0.45) 64%, transparent 98%)",
              }}
            >
              <div
                className="animate-sunbeam-b h-full w-full"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255, 244, 210, 0.12) 25%, rgba(255, 249, 230, 0.34) 50%, rgba(255, 244, 210, 0.12) 75%, transparent 100%)",
                }}
              />
            </div>

            {/* Beam 3: Wide translucent aqua-cream shaft angling across open sky */}
            <div
              className="absolute top-0 left-0 h-[720px] w-[185px] -translate-x-1/2 origin-top rotate-[36deg] sm:w-[250px]"
              style={{
                maskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 16%, rgba(0,0,0,0.42) 64%, transparent 98%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 16%, rgba(0,0,0,0.42) 64%, transparent 98%)",
              }}
            >
              <div
                className="animate-sunbeam-b h-full w-full"
                style={{
                  animationDelay: "1.4s",
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(242, 252, 248, 0.1) 25%, rgba(255, 253, 245, 0.28) 50%, rgba(242, 252, 248, 0.1) 75%, transparent 100%)",
                }}
              />
            </div>

            {/* Beam 4: Delicate wide shaft fanning toward the upper silk curves */}
            <div
              className="absolute top-0 left-0 hidden h-[650px] w-[180px] -translate-x-1/2 origin-top rotate-[48deg] sm:block"
              style={{
                maskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 18%, rgba(0,0,0,0.34) 64%, transparent 98%)",
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 18%, rgba(0,0,0,0.34) 64%, transparent 98%)",
              }}
            >
              <div
                className="animate-sunbeam-a h-full w-full"
                style={{
                  animationDelay: "2.2s",
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(240, 252, 248, 0.08) 28%, rgba(255, 252, 242, 0.22) 50%, rgba(240, 252, 248, 0.08) 72%, transparent 100%)",
                }}
              />
            </div>
          </motion.div>

          {/* 3. BACK HAZE CLOUD (Fixed px offset relative to Sun Center) */}
          <div className="absolute top-[-34px] left-[-108px] w-[260px] opacity-68 sm:top-[-44px] sm:left-[-130px] sm:w-[355px]">
            <div className="animate-cloud-b h-full w-full" style={{ animationDuration: "38s" }}>
              <SoftCloud idPrefix="cl-sun-back" backlit className="h-auto w-full" />
            </div>
          </div>

          {/* 4. LUMINOUS GOLDEN SUN ORB (Dead-centered at 0,0, ~65% cleanly revealed!) */}
          <div
            data-sun-orb="true"
            className="absolute top-0 left-0 h-[108px] w-[108px] -translate-x-1/2 -translate-y-1/2 sm:h-[144px] sm:w-[144px]"
          >
            <div
              className="animate-sun-breathe h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 46% 44%, #fffef6 0%, #fee7b3 34%, #f4b362 62%, rgba(235, 152, 68, 0.34) 80%, rgba(235, 152, 68, 0) 100%)",
              }}
            />
          </div>

          {/* 5. MAIN VEILING CLOUD (Fixed px offset cradling only bottom-right ~35% of Sun!) */}
          <div className="absolute top-[6px] left-[-72px] w-[285px] sm:top-[10px] sm:left-[-96px] sm:w-[390px]">
            <div className="animate-cloud-a h-full w-full">
              <SoftCloud idPrefix="cl-sun-veil" backlit className="h-auto w-full" />
            </div>
          </div>

          {/* 6. FINE TRANSLUCENT CIRRUS WISP (Fixed px offset kissing bottom-left rim) */}
          <div className="absolute top-[-2px] left-[-146px] w-[190px] opacity-42 sm:top-[4px] sm:left-[-194px] sm:w-[260px]">
            <div
              className="animate-cloud-b h-full w-full"
              style={{ animationDuration: "30s", animationDelay: "1.8s" }}
            >
              <SoftCloud idPrefix="cl-sun-wisp" backlit className="h-auto w-full" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* 3. DETAILED LAYERED WATERCOLOR COASTAL SEABIRDS (Inside matching max-w-[1380px] frame) */}
      <motion.div
        style={reduce ? undefined : { y: birdsY }}
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full w-full max-w-[1380px] will-change-transform"
      >
        {/* Main sunlit coastal seabird pair soaring in open right-mid sky */}
        <div
          className="animate-seabird-soar absolute top-[290px] right-[5%] w-18 opacity-86 sm:top-[335px] sm:right-[10%] sm:w-28 lg:right-[12%] lg:w-32"
          style={{ animationDuration: "13s" }}
        >
          <WatercolorSeabird idSuffix="wb-r1" flip flapDur="3.4s" />
        </div>

        <div
          className="animate-seabird-soar absolute top-[350px] right-[16%] w-12 opacity-64 sm:top-[415px] sm:right-[20%] sm:w-18 lg:right-[22%] lg:w-21"
          style={{ animationDuration: "15.5s", animationDelay: "1.8s" }}
        >
          <WatercolorSeabird idSuffix="wb-r2" flip flapDur="3.0s" flapDelay="0.65s" />
        </div>

        {/* Distant quiet watercolor seabird gliding across open lower-left sea sky */}
        <div
          className="animate-seabird-soar absolute top-[690px] left-[4%] hidden w-14 opacity-54 sm:block sm:top-[840px] sm:left-[8%] sm:w-18 lg:top-[920px] lg:left-[10%] lg:w-20"
          style={{ animationDuration: "16.5s", animationDelay: "3.2s" }}
        >
          <WatercolorSeabird idSuffix="wb-l1" flapDur="3.6s" flapDelay="1.1s" />
        </div>
      </motion.div>
    </div>
  );
}
