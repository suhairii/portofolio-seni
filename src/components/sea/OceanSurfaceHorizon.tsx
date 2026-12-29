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
 * Varied translucent sea-spray glass pearls hovering softly above the breaking
 * watercolor crests & silk-merge splash zone (asymmetric coastal scatter).
 */
const SEA_SPRAY_PEARLS: Array<{
  left: string;
  top: string;
  size: number;
  delay: string;
  dur: string;
  op: number;
}> = [
  { left: "4%", top: "48%", size: 4, delay: "0.2s", dur: "4.8s", op: 0.58 },
  { left: "11%", top: "42%", size: 7, delay: "1.1s", dur: "5.4s", op: 0.7 },
  { left: "16%", top: "53%", size: 3, delay: "2.2s", dur: "4.4s", op: 0.52 },
  { left: "23%", top: "39%", size: 6, delay: "0.7s", dur: "5.1s", op: 0.66 },
  { left: "29%", top: "47%", size: 4, delay: "1.9s", dur: "4.7s", op: 0.56 },
  { left: "34%", top: "36%", size: 8, delay: "0.4s", dur: "5.6s", op: 0.74 },
  { left: "39%", top: "44%", size: 5, delay: "2.4s", dur: "4.9s", op: 0.62 },
  { left: "44%", top: "33%", size: 7, delay: "1.3s", dur: "5.2s", op: 0.72 },
  { left: "49%", top: "49%", size: 4, delay: "0.8s", dur: "4.6s", op: 0.58 },
  { left: "55%", top: "43%", size: 6, delay: "2.0s", dur: "5.3s", op: 0.64 },
  { left: "61%", top: "38%", size: 5, delay: "0.5s", dur: "4.8s", op: 0.62 },
  { left: "66%", top: "30%", size: 9, delay: "1.5s", dur: "5.5s", op: 0.78 },
  { left: "70%", top: "41%", size: 4, delay: "2.6s", dur: "4.5s", op: 0.6 },
  { left: "73%", top: "26%", size: 7, delay: "0.3s", dur: "5.0s", op: 0.76 },
  { left: "77%", top: "35%", size: 5, delay: "1.7s", dur: "4.9s", op: 0.68 },
  { left: "81%", top: "29%", size: 8, delay: "0.9s", dur: "5.4s", op: 0.78 },
  { left: "85%", top: "38%", size: 4, delay: "2.1s", dur: "4.6s", op: 0.62 },
  { left: "89%", top: "33%", size: 6, delay: "1.2s", dur: "5.2s", op: 0.7 },
  { left: "94%", top: "44%", size: 5, delay: "0.6s", dur: "4.8s", op: 0.6 },
];

const SUB_SURFACE_BUBBLES: Array<{
  left: string;
  top: string;
  size: number;
  delay: string;
  dur: string;
}> = [
  { left: "8%", top: "74%", size: 6, delay: "0.4s", dur: "6.0s" },
  { left: "21%", top: "82%", size: 8, delay: "1.8s", dur: "6.4s" },
  { left: "36%", top: "76%", size: 5, delay: "0.9s", dur: "5.8s" },
  { left: "51%", top: "84%", size: 7, delay: "2.4s", dur: "6.2s" },
  { left: "67%", top: "77%", size: 9, delay: "1.2s", dur: "5.9s" },
  { left: "79%", top: "80%", size: 6, delay: "2.7s", dur: "6.3s" },
  { left: "91%", top: "75%", size: 7, delay: "0.7s", dur: "5.7s" },
];

/**
 * V26 Ultra-Smooth Asymmetric Painterly Watercolor Ocean Horizon:
 * - Completely replaces repetitive hook patterns & glossy oval foam stickers with
 *   wide, fluid, non-repeating painterly watercolor swells.
 * - Uses `preserveAspectRatio="xMidYMid slice"` across all sculpted wave layers so
 *   mobile screens (390px) NEVER horizontally squish or sharpen the wave geometry.
 * - Features internal translucent liquid silk currents, feathered calligraphic foam
 *   lace & subtle mist glow, an expressive silk-catch wave shoulder on the right-center
 *   welcoming Segment 7's descending water stream, aligned sun-glitter, 5 volumetric
 *   underwater god rays, and a 0px seamless fade into Traditional Arts.
 */
export function OceanSurfaceHorizon() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 30,
    mass: 0.6,
  });

  const backX = useTransform(smooth, [0, 1], ["3%", "-3.5%"]);
  const midX = useTransform(smooth, [0, 1], ["-3%", "3.5%"]);
  const heroX = useTransform(smooth, [0, 1], ["3.5%", "-3%"]);
  const frontX = useTransform(smooth, [0, 1], ["-2.2%", "2.6%"]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-30 -mt-28 w-full select-none sm:-mt-40"
    >
      {/* 1. 5 VOLUMETRIC UNDERWATER CAUSTIC GOD RAYS STRICTLY BELOW THE WATERLINE */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[54%] h-[440px] overflow-x-clip sm:h-[520px]"
        style={{
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.54) 48%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.54) 48%, transparent 100%)",
        }}
      >
        <div className="relative mx-auto h-full w-full max-w-[1380px]">
          <div className="absolute top-0 right-[16%] h-full w-[250px] origin-top rotate-[18deg] sm:w-[330px]">
            <div
              className="animate-sunbeam-a h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(232, 252, 246, 0.16) 24%, rgba(255, 252, 236, 0.44) 50%, rgba(232, 252, 246, 0.16) 76%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 right-[6%] h-full w-[165px] origin-top rotate-[6deg] sm:w-[225px]">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(236, 252, 248, 0.12) 25%, rgba(255, 248, 224, 0.34) 50%, rgba(236, 252, 248, 0.12) 75%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 right-[28%] h-full w-[195px] origin-top rotate-[27deg] sm:w-[265px]">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                animationDelay: "1.6s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(218, 248, 240, 0.1) 25%, rgba(246, 254, 250, 0.28) 50%, rgba(218, 248, 240, 0.1) 75%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 left-[22%] hidden h-full w-[185px] origin-top rotate-[-12deg] md:block">
            <div
              className="animate-sunbeam-a h-full w-full"
              style={{
                animationDelay: "2.4s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(220, 248, 240, 0.08) 28%, rgba(244, 254, 250, 0.22) 50%, rgba(220, 248, 240, 0.08) 72%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 left-[44%] hidden h-full w-[150px] origin-top rotate-[10deg] lg:block">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                animationDelay: "3.1s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(226, 252, 246, 0.08) 26%, rgba(250, 255, 252, 0.22) 50%, rgba(226, 252, 246, 0.08) 74%, transparent 100%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. ULTRA-SMOOTH 5-LAYER ASYMMETRIC PAINTERLY WATERCOLOR OCEAN HORIZON */}
      <div className="relative h-72 w-full overflow-hidden sm:h-96">
        {/* Soft atmospheric sea-mist veil dissolving lower Hero sky into horizon water */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
          style={{
            background:
              "linear-gradient(180deg, rgba(216,238,232,0) 0%, rgba(178,224,218,0.28) 55%, rgba(118,196,190,0.38) 100%)",
          }}
        />

        {/* ALIGNED SUN-GLITTER WATER SHIMMER POOL (Locked to max-w-[1380px] right-[18.5%]) */}
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1380px]">
          <div className="absolute top-[42%] right-[18.5%] h-[165px] w-[360px] translate-x-1/2 -translate-y-1/2 sm:h-[220px] sm:w-[520px]">
            <div
              className="animate-sun-breathe h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 46% 36% at 50% 48%, rgba(255, 251, 230, 0.74) 0%, rgba(252, 222, 158, 0.3) 34%, rgba(154, 216, 208, 0) 70%)",
              }}
            />
          </div>
        </div>

        {/* LAYER 1: Distant Ultra-Smooth Misty Horizon Swell (soft blur, zero sharp edge) */}
        <motion.div
          style={reduce ? undefined : { x: backX }}
          className="absolute inset-x-[-10%] top-[6%] bottom-0 will-change-transform"
        >
          <div className="animate-ocean-glide-a h-full w-full">
            <svg
              viewBox="0 0 1600 360"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="v26OceanFar" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#b2ece3" stopOpacity="0.46" />
                  <stop offset="32%" stopColor="#6dc4bc" stopOpacity="0.52" />
                  <stop offset="74%" stopColor="#6bb8b0" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
                <filter id="v26HorizonMist" x="-5%" y="-10%" width="110%" height="120%">
                  <feGaussianBlur stdDeviation="5.5" />
                </filter>
              </defs>
              <path
                d="M0,118 C240,76 480,126 760,94 C1020,64 1280,108 1600,82 L1600,360 L0,360 Z"
                fill="url(#v26OceanFar)"
              />
              <path
                d="M0,118 C240,76 480,126 760,94 C1020,64 1280,108 1600,82"
                fill="none"
                stroke="#e8fbf7"
                strokeWidth="12"
                strokeOpacity="0.48"
                filter="url(#v26HorizonMist)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 2: Mid-Ocean Sweeping Translucent Swell + Internal Painterly Silk Currents */}
        <motion.div
          style={reduce ? undefined : { x: midX }}
          className="absolute inset-x-[-10%] top-[14%] bottom-0 will-change-transform"
        >
          <div className="animate-ocean-glide-b h-full w-full">
            <svg
              viewBox="0 0 1600 360"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="v26OceanMid" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#92e3d8" stopOpacity="0.62" />
                  <stop offset="22%" stopColor="#43a6a2" stopOpacity="0.72" />
                  <stop offset="62%" stopColor="#358d8e" stopOpacity="0.48" />
                  <stop offset="88%" stopColor="#5daea5" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v26MidHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="28%" stopColor="#e8fcf8" stopOpacity="0.64" />
                  <stop offset="64%" stopColor="#c4f3ec" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v26MidUnder" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#1b6f76" stopOpacity="0" />
                  <stop offset="50%" stopColor="#186870" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#1b6f76" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Broad, asymmetric, ultra-smooth ocean rolling swell (ZERO repeating hooks!) */}
              <path
                d="M0,128 C160,92 310,72 480,104 C610,128 700,82 848,74 C968,68 1044,116 1168,94 C1310,68 1455,78 1600,102 L1600,360 L0,360 Z"
                fill="url(#v26OceanMid)"
              />

              {/* Soft internal watercolor current ribbons inside mid-swell for 3D glass depth */}
              <path
                d="M110,148 C300,114 480,152 678,124 C832,102 974,142 1184,118 C1340,100 1470,118 1560,128"
                fill="none"
                stroke="url(#v26MidHighlight)"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <path
                d="M460,158 C610,174 756,118 914,126 C1050,134 1170,154 1340,126"
                fill="none"
                stroke="url(#v26MidUnder)"
                strokeWidth="9"
                strokeLinecap="round"
              />
              {/* Gossamer ridge glint tracing the smooth crest */}
              <path
                d="M210,88 C320,76 410,86 500,104 M680,94 C770,74 862,68 954,84 M1152,94 C1268,74 1388,72 1500,88"
                fill="none"
                stroke="url(#v26MidHighlight)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 3: HERO SCULPTED PAINTERLY WATERCOLOR WAVE + FEATHERED FOAM LACE */}
        {/* Designed cleanly across mobile center slice (x=460..1140) AND panoramic desktop (0..1600) */}
        <motion.div
          style={reduce ? undefined : { x: heroX }}
          className="absolute inset-x-[-10%] top-[20%] bottom-0 will-change-transform"
        >
          <div className="animate-ocean-glide-c h-full w-full">
            <svg
              viewBox="0 0 1600 360"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              <defs>
                {/* Rich sunlit aqua -> luminous marine teal -> deep watercolor blue -> 0% fade */}
                <linearGradient id="v26HeroBody" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#9cebe0" stopOpacity="0.78" />
                  <stop offset="16%" stopColor="#3fa5a3" stopOpacity="0.84" />
                  <stop offset="44%" stopColor="#217d86" stopOpacity="0.76" />
                  <stop offset="76%" stopColor="#267980" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#78bdb0" stopOpacity="0" />
                </linearGradient>

                {/* Translucent deep shaded trough for authentic 3D wave belly curvature */}
                <linearGradient id="v26BellyShade" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#135d67" stopOpacity="0.46" />
                  <stop offset="55%" stopColor="#1a6c75" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#1a6c75" stopOpacity="0" />
                </linearGradient>

                {/* Feathered watercolor sea-foam gradient (NO solid white stickers!) */}
                <linearGradient id="v26FoamLace" x1="0%" y1="0%" x2="100%" y2="12%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
                  <stop offset="28%" stopColor="#f5fffd" stopOpacity="0.82" />
                  <stop offset="68%" stopColor="#d4f7f0" stopOpacity="0.62" />
                  <stop offset="100%" stopColor="#9ce3da" stopOpacity="0.04" />
                </linearGradient>

                {/* Delicate translucent internal silk currents flowing inside the wave body */}
                <linearGradient id="v26SilkStream" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e8fcf8" stopOpacity="0" />
                  <stop offset="32%" stopColor="#dcf9f3" stopOpacity="0.56" />
                  <stop offset="68%" stopColor="#9ae2d8" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#e8fcf8" stopOpacity="0" />
                </linearGradient>

                <filter id="v26FoamGlow" x="-8%" y="-20%" width="116%" height="140%">
                  <feGaussianBlur stdDeviation="3.2" />
                </filter>
              </defs>

              {/* Soft misty glow cushioning the upper breaking edge */}
              <path
                d="M0,148 C150,116 290,104 440,136 C548,158 626,112 722,108 C816,104 868,162 968,148 C1050,136 1094,88 1172,90 C1250,92 1324,148 1444,132 C1510,124 1560,118 1600,126"
                fill="none"
                stroke="#e6fbf7"
                strokeWidth="16"
                strokeOpacity="0.4"
                filter="url(#v26FoamGlow)"
              />

              {/* MAIN ASYMMETRIC SMOOTH WATERCOLOR WAVE BODY
                  - Smooth sweeping swell left (x=0..460)
                  - Graceful flowing swell left-center (x=540..810, hero focus on mobile left)
                  - Calm sunlit valley center (x=810..990)
                  - Slightly more expressive silk-catch shoulder right-center (x=990..1240, catches Seg 7!)
                  - Panoramic coastal glide right (x=1240..1600) */}
              <path
                d="M0,152 C148,118 292,106 440,138 C544,160 624,112 724,108 C818,104 870,162 968,148 C1048,136 1092,90 1172,92 C1218,93 1252,114 1288,128 C1344,150 1408,140 1472,126 C1526,116 1568,118 1600,128 L1600,360 L0,360 Z"
                fill="url(#v26HeroBody)"
              />

              {/* 3D Shaded Deep-Teal Underside Belly Pockets (gives rich fluid depth, zero flat feel!) */}
              <path
                d="M440,154 C544,174 636,136 734,134 C812,132 872,180 976,166 C1054,156 1106,120 1184,122 C1256,124 1316,166 1420,158 C1320,186 1236,154 1166,158 C1088,162 1034,196 942,196 C838,196 774,158 696,162 C606,166 524,196 440,154 Z"
                fill="url(#v26BellyShade)"
              />

              {/* Internal Silky Translucent Water Flow Lines (Multi-strand liquid volume inside the wave!) */}
              <path
                d="M54,178 C206,144 352,158 498,176 C622,190 706,138 824,152 C924,164 1004,174 1114,138 C1202,110 1288,154 1406,160 C1488,164 1546,150 1588,146"
                fill="none"
                stroke="url(#v26SilkStream)"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M180,204 C338,178 464,194 596,184 C702,176 774,152 880,178 C986,204 1084,172 1196,152 C1292,136 1384,178 1510,172"
                fill="none"
                stroke="url(#v26SilkStream)"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.82"
              />
              <path
                d="M510,148 C606,162 674,124 756,122 C832,120 886,168 972,158 C1048,150 1102,106 1178,108"
                fill="none"
                stroke="url(#v26SilkStream)"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.9"
              />
              <path
                d="M620,214 C746,192 856,222 998,204 C1126,188 1228,176 1356,196"
                fill="none"
                stroke="url(#v26SilkStream)"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.58"
              />

              {/* FEATHERED CALLIGRAPHIC WATERCOLOR FOAM LACE (ZERO glossy oval stickers!) */}
              {/* Crest 1 (Desktop left scenic swell) */}
              <path
                d="M158,128 C236,104 316,104 388,126 C322,118 248,116 158,128 Z"
                fill="url(#v26FoamLace)"
              />
              {/* Crest 2 (Left-Center Smooth Rolling Swell - focal on mobile & desktop!) */}
              <path
                d="M574,142 C636,114 704,98 766,110 C794,116 814,128 824,136 C788,122 738,114 684,122 C638,130 604,144 574,142 Z"
                fill="url(#v26FoamLace)"
              />
              {/* Delicate lacy mist filament & tiny airy spray wisp lifting gently off Crest 2 */}
              <path
                d="M622,118 C674,100 726,96 776,108"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeOpacity="0.72"
              />
              <path
                d="M694,104 C724,86 758,82 784,92 C762,90 732,94 694,104 Z"
                fill="url(#v26FoamLace)"
                opacity="0.78"
              />

              {/* Crest 3 (Expressive Right-Center Silk-Catch Shoulder welcoming Segment 7!) */}
              <path
                d="M1018,136 C1078,104 1134,82 1194,90 C1232,96 1258,112 1278,124 C1242,108 1196,98 1144,106 C1094,114 1054,134 1018,136 Z"
                fill="url(#v26FoamLace)"
              />
              {/* Fine calligraphic branching spray wisps where Seg 7's water meets the wave */}
              <g className="animate-splash-sway">
                <path
                  d="M1076,108 C1108,80 1152,64 1198,68 C1158,74 1120,88 1076,108 Z"
                  fill="url(#v26FoamLace)"
                  opacity="0.88"
                />
                <path
                  d="M1134,88 C1168,62 1212,56 1246,72 C1214,68 1176,74 1134,88 Z"
                  fill="url(#v26FoamLace)"
                  opacity="0.74"
                />
                <path
                  d="M1044,120 C1076,92 1114,76 1156,76"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeOpacity="0.76"
                />
                {/* Tiny organic water mist flecks around silk-catch crest */}
                <circle cx="1118" cy="68" r="2.6" fill="#ffffff" fillOpacity="0.78" />
                <circle cx="1174" cy="58" r="3.2" fill="#e8fcf8" fillOpacity="0.74" />
                <circle cx="1226" cy="60" r="2.1" fill="#ffffff" fillOpacity="0.7" />
                <circle cx="1064" cy="88" r="2.0" fill="#e6fbf6" fillOpacity="0.68" />
                <circle cx="748" cy="84" r="2.4" fill="#ffffff" fillOpacity="0.74" />
                <circle cx="792" cy="90" r="1.9" fill="#e8fcf8" fillOpacity="0.66" />
              </g>

              {/* Soft far-right feathered crest highlight */}
              <path
                d="M1398,134 C1460,118 1524,114 1578,124 C1526,122 1466,126 1398,134 Z"
                fill="url(#v26FoamLace)"
                opacity="0.72"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 4: Soft Foreground Velvet Sea-Current Dissolution (0px seam into Traditional Arts!) */}
        <motion.div
          style={reduce ? undefined : { x: frontX }}
          className="absolute inset-x-[-10%] top-[52%] bottom-0 will-change-transform"
        >
          <div className="animate-ocean-glide-b h-full w-full" style={{ animationDuration: "16s" }}>
            <svg
              viewBox="0 0 1600 220"
              preserveAspectRatio="xMidYMid slice"
              className="h-full w-full"
            >
              <defs>
                <linearGradient id="v26OceanFront" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#c4f3ea" stopOpacity="0.34" />
                  <stop offset="16%" stopColor="#3f9f9c" stopOpacity="0.64" />
                  <stop offset="54%" stopColor="#58afa7" stopOpacity="0.38" />
                  <stop offset="86%" stopColor="#74bbb0" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#7abeb1" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v26FrontRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#dffaf4" stopOpacity="0" />
                  <stop offset="50%" stopColor="#dffaf4" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#dffaf4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,52 C260,82 540,22 840,56 C1120,86 1360,30 1600,56 L1600,220 L0,220 Z"
                fill="url(#v26OceanFront)"
              />
              <path
                d="M140,74 C420,94 670,48 940,76 C1190,100 1390,62 1540,74"
                fill="none"
                stroke="url(#v26FrontRibbon)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 5: Varied Translucent Glass Sea-Spray Pearls & Sub-Surface Plunge Bubbles */}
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
              className="animate-foam-bubble absolute block rounded-full border border-white/80 bg-gradient-to-br from-white/75 via-[#d8f8f2]/35 to-transparent shadow-[0_1px_4px_rgba(14,90,96,0.18)]"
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
