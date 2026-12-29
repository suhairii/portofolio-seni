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
          <stop offset="48%" stopColor={backlit ? "#fff2d6" : "#f2f9fd"} stopOpacity="0.82" />
          <stop offset="78%" stopColor="#e2f1f9" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#dceef7" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${idPrefix}-belly`} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor={backlit ? "#f5fafd" : "#f6fbfe"} stopOpacity="0.92" />
          <stop offset="56%" stopColor="#e0eff7" stopOpacity="0.68" />
          <stop offset="84%" stopColor="#cde5f2" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#dceef7" stopOpacity="0" />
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
 * Broad painterly watercolor cloud bank filling mid-sky negative space with gentle
 * fine-art depth (zero harsh contours, soft celadon-ivory translucency).
 */
function PainterlyMistBank({
  idPrefix,
  flip = false,
  className = "",
}: {
  idPrefix: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 640 320"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`${idPrefix}-top`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="48%" stopColor="#e2f1f9" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#b6daee" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-low`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#d2ebf6" stopOpacity="0.46" />
          <stop offset="62%" stopColor="#a2d2e8" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#92cae2" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Billowing watercolor cloud ridge */}
      <path
        d="M20 260 C55 210, 118 190, 174 202 C205 142, 274 102, 356 116 C402 68, 488 64, 548 112 C594 114, 624 148, 634 196 L634 316 L20 316 Z"
        fill={`url(#${idPrefix}-top)`}
      />
      {/* Secondary lower mist billow */}
      <path
        d="M0 292 C86 244, 178 232, 266 254 C330 206, 428 194, 512 228 C568 224, 610 246, 640 278 L640 320 L0 320 Z"
        fill={`url(#${idPrefix}-low)`}
      />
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
          <stop offset="38%" stopColor="#e4f3fa" stopOpacity="0.88" />
          <stop offset="72%" stopColor="#4ba6c2" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#145878" stopOpacity="0.58" />
        </linearGradient>

        <linearGradient id={`wbFar-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d4ecf6" stopOpacity="0.72" />
          <stop offset="58%" stopColor="#3c8eb0" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#114968" stopOpacity="0.46" />
        </linearGradient>

        <linearGradient id={`wbBody-${idSuffix}`} x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#fffef9" stopOpacity="0.94" />
          <stop offset="52%" stopColor="#c4e5f3" stopOpacity="0.84" />
          <stop offset="100%" stopColor="#175e80" stopOpacity="0.68" />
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
 * V25 Zoom-Locked Hero Sky Atmosphere + Painterly Mid-Sky Mist Depth:
 * - Preserves 100% of V24's Rigid-Body Sun Anchor (0.00px zoom drift across 25%-400% zoom).
 * - Adds 3 layered painterly watercolor sky-mist cloud banks across the open side flanks
 *   so the Hero sky feels lush, dimensional, and atmospheric (never sparse/empty).
 * - Preserves all 3 detailed watercolor coastal seabirds soaring cleanly in open sky pockets.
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
  const mistY = useTransform(smooth, [0, 1], [0, 22]);
  const birdsY = useTransform(smooth, [0, 1], [0, 28]);
  const raysOpacity = useTransform(smooth, [0, 0.85], [1, 0.2]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[1120px] overflow-x-clip overflow-y-hidden sm:h-[1360px]"
    >
      {/* 0. PAINTERLY ATMOSPHERIC MID-SKY CLOUD BANKS (Fills side flanks with quiet depth!) */}
      <motion.div
        style={reduce ? undefined : { y: mistY }}
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full w-full max-w-[1440px] will-change-transform"
      >
        {/* Mid-right sunlit cloud billow softly framing the space behind the 2 seabirds */}
        <div className="absolute top-[250px] -right-12 w-[380px] opacity-60 sm:top-[300px] sm:-right-8 sm:w-[620px]">
          <PainterlyMistBank idPrefix="v25-mist-mr" className="h-auto w-full" />
        </div>

        {/* Mid-left airy pastel cloud billow filling the left sky behind Segments 3-4 */}
        <div className="absolute top-[360px] -left-16 w-[340px] opacity-52 sm:top-[420px] sm:-left-10 sm:w-[540px]">
          <PainterlyMistBank idPrefix="v25-mist-ml" flip className="h-auto w-full" />
        </div>

        {/* Lower-left coastal sea-mist billow bridging the lower sky toward the curled waves */}
        <div className="absolute top-[660px] -left-14 w-[380px] opacity-48 sm:top-[790px] sm:-left-6 sm:w-[600px]">
          <PainterlyMistBank idPrefix="v25-mist-ll" className="h-auto w-full" />
        </div>

        {/* Lower-right delicate horizon cloud wisp softly cradling Segments 6-7 */}
        <div className="absolute top-[740px] -right-16 hidden w-[460px] opacity-42 sm:block sm:top-[840px]">
          <PainterlyMistBank idPrefix="v25-mist-lr" flip className="h-auto w-full" />
        </div>
      </motion.div>

      {/* 1. UNIFIED max-w-[1380px] UPPER SKY & RIGID-BODY SUN ANCHOR */}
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

        {/* SINGLE RIGID-BODY CELESTIAL SUN ANCHOR (Origin 0,0 = Exact Sun Center) */}
        <div
          data-sun-anchor="true"
          className="absolute top-[74px] right-[18%] h-0 w-0 sm:top-[96px] sm:right-[18.5%]"
        >
          {/* Concentric Golden Corona Halo (dead-centered at 0,0) */}
          <motion.div
            data-sun-corona="true"
            style={reduce ? undefined : { opacity: raysOpacity }}
            className="pointer-events-none absolute top-0 left-0 h-[440px] w-[540px] -translate-x-1/2 -translate-y-1/2 sm:h-[580px] sm:w-[740px]"
          >
            <div
              className="animate-sun-breathe h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 50% 48% at 50% 50%, rgba(255, 246, 218, 0.80) 0%, rgba(249, 210, 138, 0.38) 28%, rgba(235, 178, 110, 0.13) 54%, rgba(220, 238, 247, 0) 76%)",
              }}
            />
          </motion.div>

          {/* 4 Crepuscular Sunbeams anchored strictly at (0,0) */}
          <motion.div
            style={reduce ? undefined : { opacity: raysOpacity }}
            className="pointer-events-none absolute top-0 left-0 h-0 w-0"
          >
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

          {/* Back Haze Cloud locked at fixed px offset */}
          <div className="absolute top-[-34px] left-[-108px] w-[260px] opacity-68 sm:top-[-44px] sm:left-[-130px] sm:w-[355px]">
            <div className="animate-cloud-b h-full w-full" style={{ animationDuration: "38s" }}>
              <SoftCloud idPrefix="cl-sun-back" backlit className="h-auto w-full" />
            </div>
          </div>

          {/* Luminous Golden Sun Orb dead-centered at (0,0) (~65% revealed!) */}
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

          {/* Main Veiling Cloud locked at fixed px offset cradling bottom-right ~35% */}
          <div className="absolute top-[6px] left-[-72px] w-[285px] sm:top-[10px] sm:left-[-96px] sm:w-[390px]">
            <div className="animate-cloud-a h-full w-full">
              <SoftCloud idPrefix="cl-sun-veil" backlit className="h-auto w-full" />
            </div>
          </div>

          {/* Fine Translucent Cirrus Wisp locked at fixed px offset */}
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

      {/* 2. DETAILED LAYERED WATERCOLOR COASTAL SEABIRDS */}
      <motion.div
        style={reduce ? undefined : { y: birdsY }}
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full w-full max-w-[1380px] will-change-transform"
      >
        <div
          className="animate-seabird-soar absolute top-[285px] right-[5%] w-18 opacity-86 sm:top-[335px] sm:right-[10%] sm:w-28 lg:right-[12%] lg:w-32"
          style={{ animationDuration: "13s" }}
        >
          <WatercolorSeabird idSuffix="wb-r1" flip flapDur="3.4s" />
        </div>

        <div
          className="animate-seabird-soar absolute top-[345px] right-[16%] w-12 opacity-64 sm:top-[415px] sm:right-[20%] sm:w-18 lg:right-[22%] lg:w-21"
          style={{ animationDuration: "15.5s", animationDelay: "1.8s" }}
        >
          <WatercolorSeabird idSuffix="wb-r2" flip flapDur="3.0s" flapDelay="0.65s" />
        </div>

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
