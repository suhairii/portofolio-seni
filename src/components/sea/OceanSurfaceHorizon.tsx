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
 * Varied translucent sea-spray glass pearls floating delicately across the
 * Ocean Blue wave crests and silk-merge zone (asymmetric coastal scatter).
 */
const SEA_SPRAY_PEARLS: Array<{
  left: string;
  top: string;
  size: number;
  delay: string;
  dur: string;
  op: number;
}> = [
  { left: "6%", top: "40%", size: 4, delay: "0.2s", dur: "4.8s", op: 0.56 },
  { left: "14%", top: "34%", size: 6, delay: "1.1s", dur: "5.4s", op: 0.68 },
  { left: "22%", top: "44%", size: 3, delay: "2.2s", dur: "4.4s", op: 0.5 },
  { left: "31%", top: "32%", size: 6, delay: "0.7s", dur: "5.1s", op: 0.66 },
  { left: "38%", top: "40%", size: 4, delay: "1.9s", dur: "4.7s", op: 0.56 },
  { left: "45%", top: "30%", size: 7, delay: "0.4s", dur: "5.6s", op: 0.72 },
  { left: "53%", top: "41%", size: 4, delay: "2.0s", dur: "5.1s", op: 0.58 },
  { left: "62%", top: "33%", size: 5, delay: "0.5s", dur: "4.8s", op: 0.62 },
  { left: "69%", top: "28%", size: 7, delay: "1.5s", dur: "5.5s", op: 0.76 },
  { left: "76%", top: "36%", size: 4, delay: "2.4s", dur: "4.6s", op: 0.6 },
  { left: "82%", top: "29%", size: 6, delay: "0.9s", dur: "5.2s", op: 0.74 },
  { left: "89%", top: "37%", size: 5, delay: "1.7s", dur: "4.9s", op: 0.64 },
  { left: "94%", top: "42%", size: 4, delay: "0.6s", dur: "4.8s", op: 0.56 },
];

const SUB_SURFACE_BUBBLES: Array<{
  left: string;
  top: string;
  size: number;
  delay: string;
  dur: string;
}> = [
  { left: "11%", top: "64%", size: 5, delay: "0.4s", dur: "6.0s" },
  { left: "26%", top: "68%", size: 7, delay: "1.8s", dur: "6.4s" },
  { left: "43%", top: "63%", size: 5, delay: "0.9s", dur: "5.8s" },
  { left: "61%", top: "69%", size: 6, delay: "2.4s", dur: "6.2s" },
  { left: "76%", top: "65%", size: 7, delay: "1.2s", dur: "5.9s" },
  { left: "89%", top: "67%", size: 5, delay: "2.7s", dur: "6.3s" },
];

/**
 * V27 100% Zoom-Proof 0px-Seam Ocean Blue Watercolor Horizon (with Sea-Green Touches):
 * - Eliminates BOTH top and bottom clipping lines at EVERY viewport & zoom level
 *   (390px mobile, 1440px desktop, and 25%-50% zoomed-out / 4K ultrawide!):
 *   1. Replaces `preserveAspectRatio="xMidYMid slice"` (which chopped top crests and
 *      bottom fade-out on zoom-out!) with `left-1/2 -translate-x-1/2 w-[114%] min-w-[1560px] h-full`
 *      + `preserveAspectRatio="none"` + generous transparent sky headroom (`y=0..72`)
 *      so mobile stays 0% squished and zoom-out NEVER clips vertically.
 *   2. Removes the V26 hard-stop mist div (`h-[44%]` stopping at opacity 0.38).
 *   3. Wraps all wave layers in a smooth two-way CSS alpha-dissolve mask (`0% -> 100%`
 *      at very top + `100% -> 0.000` across `50%..100%` bottom) AND pulls every SVG
 *      gradient fade to `stopOpacity="0"` by `74%-80%`, making a straight cutoff line
 *      physically impossible.
 *   4. Feathers the top of the 5 volumetric underwater god rays (`0% -> 82% -> 0%`)
 *      starting inside the wave body so rays emerge organically without any seam.
 * - Styled in luminous Ocean Blue with subtle turquoise sea-green highlights.
 */
export function OceanSurfaceHorizon() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 72,
    damping: 30,
    mass: 0.6,
  });

  const backX = useTransform(smooth, [0, 1], ["2.8%", "-3.2%"]);
  const midX = useTransform(smooth, [0, 1], ["-2.8%", "3.2%"]);
  const heroX = useTransform(smooth, [0, 1], ["3.2%", "-2.8%"]);
  const frontX = useTransform(smooth, [0, 1], ["-2.0%", "2.4%"]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-30 -mt-32 w-full select-none sm:-mt-44"
    >
      {/* 1. 5 VOLUMETRIC UNDERWATER CAUSTIC GOD RAYS (Feathered top & bottom - ZERO seam line!) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[30%] h-[460px] overflow-x-clip sm:h-[560px]"
        style={{
          maskImage:
            "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.82) 24%, rgba(0,0,0,0.46) 58%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.82) 24%, rgba(0,0,0,0.46) 58%, transparent 100%)",
        }}
      >
        <div className="relative mx-auto h-full w-full max-w-[1380px]">
          <div className="absolute top-0 right-[16%] h-full w-[250px] origin-top rotate-[18deg] sm:w-[330px]">
            <div
              className="animate-sunbeam-a h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(214, 245, 255, 0.15) 24%, rgba(248, 253, 246, 0.4) 50%, rgba(214, 245, 255, 0.15) 76%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 right-[6%] h-full w-[165px] origin-top rotate-[6deg] sm:w-[225px]">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(218, 247, 255, 0.11) 25%, rgba(252, 250, 232, 0.32) 50%, rgba(218, 247, 255, 0.11) 75%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 right-[28%] h-full w-[195px] origin-top rotate-[27deg] sm:w-[265px]">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                animationDelay: "1.6s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(196, 238, 248, 0.1) 25%, rgba(238, 252, 255, 0.28) 50%, rgba(196, 238, 248, 0.1) 75%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 left-[22%] hidden h-full w-[185px] origin-top rotate-[-12deg] md:block">
            <div
              className="animate-sunbeam-a h-full w-full"
              style={{
                animationDelay: "2.4s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(198, 240, 248, 0.08) 28%, rgba(236, 252, 255, 0.22) 50%, rgba(198, 240, 248, 0.08) 72%, transparent 100%)",
              }}
            />
          </div>
          <div className="absolute top-0 left-[44%] hidden h-full w-[150px] origin-top rotate-[10deg] lg:block">
            <div
              className="animate-sunbeam-b h-full w-full"
              style={{
                animationDelay: "3.1s",
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(204, 244, 252, 0.08) 26%, rgba(242, 254, 255, 0.22) 50%, rgba(204, 244, 252, 0.08) 74%, transparent 100%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* 2. ZOOM-PROOF ULTRA-SMOOTH OCEAN BLUE WAVE HORIZON WITH TWO-WAY CSS ALPHA-DISSOLVE MASK */}
      <div
        className="relative h-80 w-full overflow-x-clip sm:h-[420px]"
        style={{
          maskImage:
            "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.48) 5%, black 14%, black 48%, rgba(0,0,0,0.68) 65%, rgba(0,0,0,0.22) 82%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.48) 5%, black 14%, black 48%, rgba(0,0,0,0.68) 65%, rgba(0,0,0,0.22) 82%, transparent 100%)",
        }}
      >
        {/* ALIGNED SUN-GLITTER WATER SHIMMER POOL (Locked to max-w-[1380px] right-[18.5%]) */}
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1380px]">
          <div className="absolute top-[38%] right-[18.5%] h-[165px] w-[360px] translate-x-1/2 -translate-y-1/2 sm:h-[220px] sm:w-[520px]">
            <div
              className="animate-sun-breathe h-full w-full rounded-full"
              style={{
                background:
                  "radial-gradient(ellipse 46% 36% at 50% 48%, rgba(255, 251, 232, 0.72) 0%, rgba(246, 224, 168, 0.28) 34%, rgba(140, 212, 232, 0) 70%)",
              }}
            />
          </div>
        </div>

        {/* LAYER 1: Distant Ultra-Smooth Misty Ocean-Blue Horizon Swell */}
        <motion.div
          style={reduce ? undefined : { x: backX }}
          className="absolute inset-y-0 left-1/2 w-[114%] min-w-[1560px] -translate-x-1/2 will-change-transform"
        >
          <div className="animate-ocean-glide-a h-full w-full">
            <svg viewBox="0 0 1600 360" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v27OceanFar" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#9ceae0" stopOpacity="0.52" />
                  <stop offset="28%" stopColor="#4ec2bf" stopOpacity="0.52" />
                  <stop offset="60%" stopColor="#45a8c6" stopOpacity="0.2" />
                  <stop offset="78%" stopColor="#4ea5cb" stopOpacity="0" />
                  <stop offset="100%" stopColor="#4ea5cb" stopOpacity="0" />
                </linearGradient>
                <filter id="v27HorizonMist" x="-5%" y="-15%" width="110%" height="130%">
                  <feGaussianBlur stdDeviation="6" />
                </filter>
              </defs>
              {/* Generous empty sky headroom (y=0..82) so top crests NEVER clip at any zoom! */}
              <path
                d="M0,114 C240,80 480,122 760,94 C1020,68 1280,108 1600,84 L1600,360 L0,360 Z"
                fill="url(#v27OceanFar)"
              />
              <path
                d="M0,114 C240,80 480,122 760,94 C1020,68 1280,108 1600,84"
                fill="none"
                stroke="#e6f7ff"
                strokeWidth="12"
                strokeOpacity="0.46"
                filter="url(#v27HorizonMist)"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 2: Mid-Ocean Sweeping Translucent Ocean Blue + Sea-Green Swell */}
        <motion.div
          style={reduce ? undefined : { x: midX }}
          className="absolute inset-y-0 left-1/2 w-[114%] min-w-[1560px] -translate-x-1/2 will-change-transform"
        >
          <div className="animate-ocean-glide-b h-full w-full">
            <svg viewBox="0 0 1600 360" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v27OceanMid" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#84e4da" stopOpacity="0.64" />
                  <stop offset="20%" stopColor="#35b6ba" stopOpacity="0.7" />
                  <stop offset="48%" stopColor="#1e88b8" stopOpacity="0.48" />
                  <stop offset="70%" stopColor="#3e95c2" stopOpacity="0.14" />
                  <stop offset="82%" stopColor="#4ea5cb" stopOpacity="0" />
                  <stop offset="100%" stopColor="#4ea5cb" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v27MidHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="28%" stopColor="#eefef9" stopOpacity="0.72" />
                  <stop offset="64%" stopColor="#a4eee4" stopOpacity="0.56" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v27MidUnder" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#125580" stopOpacity="0" />
                  <stop offset="50%" stopColor="#125580" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#125580" stopOpacity="0" />
                </linearGradient>
              </defs>

              <path
                d="M0,136 C168,104 316,86 488,116 C616,138 704,96 850,90 C970,84 1046,126 1170,106 C1312,84 1456,92 1600,114 L1600,360 L0,360 Z"
                fill="url(#v27OceanMid)"
              />

              {/* Internal silky liquid current ribbons for 3D glassy volume */}
              <path
                d="M110,158 C300,126 480,160 678,136 C832,116 974,152 1184,130 C1340,114 1470,130 1560,138"
                fill="none"
                stroke="url(#v27MidHighlight)"
                strokeWidth="3.0"
                strokeLinecap="round"
              />
              <path
                d="M460,168 C610,182 756,132 914,138 C1050,146 1170,164 1340,138"
                fill="none"
                stroke="url(#v27MidUnder)"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M210,100 C320,90 410,98 500,114 M680,108 C770,90 862,84 954,98 M1152,108 C1268,90 1388,88 1500,102"
                fill="none"
                stroke="url(#v27MidHighlight)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 3: HERO SCULPTED PAINTERLY OCEAN BLUE WAVE + TURQUOISE SEA-GREEN GLINT */}
        <motion.div
          style={reduce ? undefined : { x: heroX }}
          className="absolute inset-y-0 left-1/2 w-[114%] min-w-[1560px] -translate-x-1/2 will-change-transform"
        >
          <div className="animate-ocean-glide-c h-full w-full">
            <svg viewBox="0 0 1600 360" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                {/* Sunlit coastal sea-green turquoise lip -> rich Tropical Ocean Blue body -> 0% fade */}
                <linearGradient id="v27HeroBody" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8ee8dc" stopOpacity="0.82" />
                  <stop offset="15%" stopColor="#3ab7ba" stopOpacity="0.84" />
                  <stop offset="36%" stopColor="#1b80b2" stopOpacity="0.78" />
                  <stop offset="58%" stopColor="#1b6da0" stopOpacity="0.36" />
                  <stop offset="76%" stopColor="#4ea5cb" stopOpacity="0" />
                  <stop offset="100%" stopColor="#4ea5cb" stopOpacity="0" />
                </linearGradient>

                {/* Shaded deep marine-blue underside curvature */}
                <linearGradient id="v27BellyShade" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#0d4e7a" stopOpacity="0.48" />
                  <stop offset="52%" stopColor="#146292" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#146292" stopOpacity="0" />
                </linearGradient>

                {/* Feathered coastal lacy sea-foam (crisp white + sunlit sea-green aqua tint) */}
                <linearGradient id="v27FoamLace" x1="0%" y1="0%" x2="100%" y2="12%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
                  <stop offset="28%" stopColor="#ffffff" stopOpacity="0.9" />
                  <stop offset="66%" stopColor="#b8f4eb" stopOpacity="0.68" />
                  <stop offset="100%" stopColor="#72d8dc" stopOpacity="0.06" />
                </linearGradient>

                {/* Internal silky sea-green-to-ocean-blue water streams */}
                <linearGradient id="v27SilkStream" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e8fcf9" stopOpacity="0" />
                  <stop offset="32%" stopColor="#d4faf4" stopOpacity="0.6" />
                  <stop offset="68%" stopColor="#76ded6" stopOpacity="0.44" />
                  <stop offset="100%" stopColor="#e6f9ff" stopOpacity="0" />
                </linearGradient>

                <filter id="v27FoamGlow" x="-8%" y="-20%" width="116%" height="140%">
                  <feGaussianBlur stdDeviation="3.2" />
                </filter>
              </defs>

              {/* Soft misty glow cushioning the smooth breaking ridge */}
              <path
                d="M0,158 C150,128 290,118 440,148 C548,168 626,126 722,122 C816,118 868,172 968,158 C1050,148 1094,104 1172,106 C1250,108 1324,158 1444,144 C1510,136 1560,132 1600,138"
                fill="none"
                stroke="#e4f7ff"
                strokeWidth="15"
                strokeOpacity="0.38"
                filter="url(#v27FoamGlow)"
              />

              {/* MAIN ASYMMETRIC SMOOTH OCEAN BLUE WAVE BODY (Right-center crest rises slightly higher to weld seamlessly into Seg 7 climbing waves!) */}
              <path
                d="M0,162 C148,130 292,120 440,150 C544,170 624,126 724,122 C818,118 870,168 964,150 C1044,136 1094,94 1176,96 C1222,97 1256,120 1292,136 C1346,158 1408,150 1472,138 C1526,128 1568,132 1600,140 L1600,360 L0,360 Z"
                fill="url(#v27HeroBody)"
              />

              {/* 3D Shaded Marine-Blue Underside Curvature */}
              <path
                d="M440,164 C544,182 636,148 734,146 C812,144 872,188 976,174 C1054,164 1106,132 1184,134 C1256,136 1316,174 1420,166 C1320,192 1236,162 1166,166 C1088,170 1034,200 942,200 C838,200 774,166 696,170 C606,174 524,200 440,164 Z"
                fill="url(#v27BellyShade)"
              />

              {/* Internal Silky Translucent Water Flow Lines */}
              <path
                d="M54,186 C206,154 352,168 498,184 C622,196 706,150 824,162 C924,174 1004,182 1114,150 C1202,124 1288,164 1406,168 C1488,172 1546,160 1588,156"
                fill="none"
                stroke="url(#v27SilkStream)"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M180,208 C338,184 464,198 596,190 C702,182 774,162 880,186 C986,208 1084,180 1196,162 C1292,148 1384,186 1510,180"
                fill="none"
                stroke="url(#v27SilkStream)"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.82"
              />
              <path
                d="M510,158 C606,170 674,136 756,134 C832,132 886,176 972,168 C1048,160 1102,120 1178,122"
                fill="none"
                stroke="url(#v27SilkStream)"
                strokeWidth="1.7"
                strokeLinecap="round"
                opacity="0.9"
              />

              {/* Feathered Calligraphic Sea-Foam Lace (Zero cartoon oval stickers!) */}
              <path
                d="M158,140 C236,118 316,118 388,138 C322,130 248,128 158,140 Z"
                fill="url(#v27FoamLace)"
              />
              <path
                d="M574,152 C636,126 704,112 766,124 C794,130 814,140 824,148 C788,134 738,128 684,134 C638,142 604,154 574,152 Z"
                fill="url(#v27FoamLace)"
              />
              <path
                d="M622,130 C674,114 726,110 776,122"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.0"
                strokeLinecap="round"
                strokeOpacity="0.74"
              />

              {/* Right-Center Silk-Catch Shoulder welcoming Segment 7 */}
              <path
                d="M1018,146 C1078,118 1134,98 1194,106 C1232,112 1258,126 1278,136 C1242,122 1196,114 1144,120 C1094,128 1054,144 1018,146 Z"
                fill="url(#v27FoamLace)"
              />
              <g className="animate-splash-sway">
                <path
                  d="M1076,122 C1108,96 1152,82 1198,86 C1158,92 1120,104 1076,122 Z"
                  fill="url(#v27FoamLace)"
                  opacity="0.86"
                />
                <path
                  d="M1134,104 C1168,80 1212,76 1246,90 C1214,86 1176,92 1134,104 Z"
                  fill="url(#v27FoamLace)"
                  opacity="0.72"
                />
                <path
                  d="M1044,132 C1076,108 1114,94 1156,94"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeOpacity="0.76"
                />
                <circle cx="1118" cy="86" r="2.4" fill="#ffffff" fillOpacity="0.78" />
                <circle cx="1174" cy="76" r="3.0" fill="#e6f8ff" fillOpacity="0.74" />
                <circle cx="1226" cy="78" r="2.0" fill="#ffffff" fillOpacity="0.7" />
                <circle cx="748" cy="98" r="2.2" fill="#ffffff" fillOpacity="0.74" />
              </g>

              <path
                d="M1398,146 C1460,130 1524,128 1578,136 C1526,134 1466,138 1398,146 Z"
                fill="url(#v27FoamLace)"
                opacity="0.72"
              />
            </svg>
          </div>
        </motion.div>

        {/* LAYER 4: Soft Foreground Ocean-Blue Blending Swell (Dissolves completely by 74%!) */}
        <motion.div
          style={reduce ? undefined : { x: frontX }}
          className="absolute inset-y-0 left-1/2 w-[114%] min-w-[1560px] -translate-x-1/2 will-change-transform"
        >
          <div className="animate-ocean-glide-b h-full w-full" style={{ animationDuration: "16s" }}>
            <svg viewBox="0 0 1600 360" preserveAspectRatio="none" className="h-full w-full">
              <defs>
                <linearGradient id="v27OceanFront" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#a6eee6" stopOpacity="0.34" />
                  <stop offset="16%" stopColor="#268eb8" stopOpacity="0.62" />
                  <stop offset="46%" stopColor="#358cba" stopOpacity="0.3" />
                  <stop offset="70%" stopColor="#4ea5cb" stopOpacity="0" />
                  <stop offset="100%" stopColor="#4ea5cb" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="v27FrontRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#dcf6ff" stopOpacity="0" />
                  <stop offset="50%" stopColor="#dcf6ff" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#dcf6ff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,192 C260,218 540,168 840,196 C1120,222 1360,176 1600,196 L1600,360 L0,360 Z"
                fill="url(#v27OceanFront)"
              />
              <path
                d="M140,210 C420,228 670,188 940,212 C1190,232 1390,198 1540,210"
                fill="none"
                stroke="url(#v27FrontRibbon)"
                strokeWidth="2.2"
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
              className="animate-foam-bubble absolute block rounded-full border border-white/80 bg-gradient-to-br from-white/75 via-[#cceffa]/35 to-transparent shadow-[0_1px_4px_rgba(12,72,110,0.18)]"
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
              className="animate-bubble-idle absolute block rounded-full border border-[#e6f7ff]/60 bg-[#ffffff]/25"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
