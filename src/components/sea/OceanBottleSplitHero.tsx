"use client";

import { memo, useMemo, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  isExternalUnoptimizedUrl,
  type Artwork,
  type SiteSettings,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";
import { SoftCloud } from "@/components/sea/SurfaceAtmosphereTop";
import { RealisticOceanCanvas } from "@/components/sea/RealisticOceanCanvas";

interface OceanBottleSplitHeroProps {
  site: SiteSettings;
  artworks: Artwork[];
  onInspect: (art: Artwork) => void;
}

interface InnerBubbleSlot {
  leftPct: number;
  topPct: number;
  sizePct: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
}

interface WaterlineOuterBubbleSlot {
  leftPct: number;
  offsetY: number; // Positive px strictly below the 50/50 waterline anchor (0px zoom drift)
  sizePx: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
}

/**
 * 4 Varied-Size Live Art Bubbles inside the glass bottle cavity:
 * Calibrated with >=12px wall clearance and positioned cleanly above/below the
 * gravity-true horizontal internal waterline (counter-tilted -22deg).
 */
const BOTTLE_INNER_SLOTS: InnerBubbleSlot[] = [
  { leftPct: 41, topPct: 41, sizePct: 26.5, bobClass: "animate-bubble-bob-a", delay: "0s" },
  { leftPct: 64, topPct: 42.5, sizePct: 18, bobClass: "animate-bubble-bob-b", delay: "1.1s" },
  { leftPct: 38.5, topPct: 69, sizePct: 24, bobClass: "animate-bubble-bob-c", delay: "0.6s" },
  { leftPct: 61.5, topPct: 75, sizePct: 19.5, bobClass: "animate-bubble-bob-a", delay: "1.7s" },
];

const BOTTLE_MICRO_BUBBLES = [
  { leftPct: 53, topPct: 62, sizePx: 7, delay: "0s", dur: "5.8s" },
  { leftPct: 48, topPct: 80, sizePx: 5, delay: "1.4s", dur: "6.6s" },
  { leftPct: 68, topPct: 62, sizePx: 6, delay: "2.6s", dur: "6.1s" },
  { leftPct: 28, topPct: 61, sizePx: 5, delay: "0.8s", dur: "7.0s" },
  { leftPct: 55, topPct: 85, sizePx: 7, delay: "3.2s", dur: "6.4s" },
  { leftPct: 43, topPct: 56, sizePx: 4, delay: "2.0s", dur: "5.5s" },
];

/**
 * 5 Curated Outer Underwater Art Bubbles on Desktop (Zero-Overlap >=24px from bottle walls).
 */
const OCEAN_OUTER_ART_SLOTS_DESKTOP: WaterlineOuterBubbleSlot[] = [
  { leftPct: 16.5, offsetY: 68, sizePx: 110, bobClass: "animate-bubble-bob-a", delay: "0.3s" },
  { leftPct: 45.5, offsetY: 56, sizePx: 76, bobClass: "animate-bubble-bob-c", delay: "1.6s" },
  { leftPct: 41.5, offsetY: 268, sizePx: 116, bobClass: "animate-bubble-bob-c", delay: "1.2s" },
  { leftPct: 92, offsetY: 56, sizePx: 82, bobClass: "animate-bubble-bob-c", delay: "1.8s" },
  { leftPct: 73.5, offsetY: 344, sizePx: 68, bobClass: "animate-bubble-bob-a", delay: "2.4s" },
];

/**
 * 3 Large Iridescent Clear Empty Ocean Glass Bubbles (exact 3 user-marked spots, no artwork inside).
 */
const OCEAN_CLEAR_HERO_BUBBLES_DESKTOP: WaterlineOuterBubbleSlot[] = [
  { leftPct: 29.5, offsetY: 152, sizePx: 88, bobClass: "animate-bubble-bob-b", delay: "0.9s" },
  { leftPct: 57.5, offsetY: 272, sizePx: 86, bobClass: "animate-bubble-bob-a", delay: "2.0s" },
  { leftPct: 87.5, offsetY: 204, sizePx: 94, bobClass: "animate-bubble-bob-b", delay: "0.6s" },
];

/**
 * Mobile curated layout: 4 outer art bubbles + 2 clear glass bubbles (0 overlap with bottle).
 */
const OCEAN_OUTER_ART_SLOTS_MOBILE: WaterlineOuterBubbleSlot[] = [
  { leftPct: 15, offsetY: 66, sizePx: 70, bobClass: "animate-bubble-bob-a", delay: "0.4s" },
  { leftPct: 18, offsetY: 278, sizePx: 76, bobClass: "animate-bubble-bob-c", delay: "1.6s" },
  { leftPct: 86, offsetY: 214, sizePx: 72, bobClass: "animate-bubble-bob-b", delay: "1.9s" },
  { leftPct: 76, offsetY: 332, sizePx: 56, bobClass: "animate-bubble-bob-c", delay: "1.3s" },
];

const OCEAN_CLEAR_HERO_BUBBLES_MOBILE: WaterlineOuterBubbleSlot[] = [
  { leftPct: 26, offsetY: 170, sizePx: 60, bobClass: "animate-bubble-bob-b", delay: "1.1s" },
  { leftPct: 48, offsetY: 282, sizePx: 62, bobClass: "animate-bubble-bob-a", delay: "0.8s" },
];

const EMPTY_AMBIENT_BUBBLES_DESKTOP: WaterlineOuterBubbleSlot[] = [
  { leftPct: 9.5, offsetY: 158, sizePx: 18, bobClass: "animate-bubble-bob-c", delay: "0.7s" },
  { leftPct: 23.5, offsetY: 236, sizePx: 26, bobClass: "animate-bubble-bob-a", delay: "1.9s" },
  { leftPct: 37.5, offsetY: 96, sizePx: 15, bobClass: "animate-bubble-bob-b", delay: "1.3s" },
  { leftPct: 52.5, offsetY: 184, sizePx: 18, bobClass: "animate-bubble-bob-c", delay: "0.4s" },
  { leftPct: 65.5, offsetY: 344, sizePx: 20, bobClass: "animate-bubble-bob-a", delay: "2.2s" },
  { leftPct: 90, offsetY: 132, sizePx: 16, bobClass: "animate-bubble-bob-b", delay: "1.5s" },
  { leftPct: 95.5, offsetY: 260, sizePx: 22, bobClass: "animate-bubble-bob-c", delay: "0.9s" },
];

function selectBubbleArtworks(
  allItems: Artwork[],
  explicitIds?: string[]
): Artwork[] {
  const byId = new Map(allItems.map((a) => [a.id, a]));
  const picked: Artwork[] = [];
  const used = new Set<string>();

  const pushUnique = (art?: Artwork) => {
    if (!art || used.has(art.id)) return;
    picked.push(art);
    used.add(art.id);
  };

  if (explicitIds && explicitIds.length > 0) {
    explicitIds.forEach((id) => pushUnique(byId.get(id)));
  }

  const upright = allItems.filter((a) => normalizeRotationDeg(a.rotation) === 0);
  const pool = upright.length >= 9 ? upright : allItems;

  const ranked = [...pool].sort((a, b) => {
    const score = (item: Artwork) => {
      const m = `${item.medium} ${item.series} ${item.title}`.toLowerCase();
      if (m.includes("portrait") || m.includes("bird") || m.includes("watercolor")) return 0;
      if (m.includes("colored pencil") || m.includes("pencil")) return 1;
      return 2;
    };
    return score(a) - score(b);
  });

  if (picked.length < 9 && ranked.length > 0) {
    const needed = 9 - picked.length;
    const step = ranked.length / Math.max(1, needed);
    for (let i = 0; i < needed; i++) {
      const idx = Math.min(ranked.length - 1, Math.floor(i * step));
      pushUnique(ranked[idx]);
    }
    for (const item of ranked) {
      if (picked.length >= 9) break;
      pushUnique(item);
    }
    for (const item of allItems) {
      if (picked.length >= 9) break;
      pushUnique(item);
    }
  }

  return picked.slice(0, 9);
}

/**
 * V34 Underwater-Integrated Iridescent Art Bubble:
 * - Zero dark underwater drop-shadow: uses luminous cool-aqua optical refraction halo
 *   and gentle ocean color integration so bubbles feel suspended inside the water volume.
 */
const FloatingArtBubble = memo(function FloatingArtBubble({
  art,
  stylePos,
  bobClass,
  delay,
  insideBottle = false,
  sizesAttr,
  reduce,
  onInspect,
  onHoverChange,
}: {
  art: Artwork;
  stylePos: React.CSSProperties;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
  insideBottle?: boolean;
  sizesAttr: string;
  reduce: boolean;
  onInspect: (art: Artwork) => void;
  onHoverChange: (art: Artwork | null) => void;
}) {
  const rotDeg = normalizeRotationDeg(art.rotation);

  return (
    <div
      style={stylePos}
      className="pointer-events-auto absolute aspect-square -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={reduce ? "h-full w-full" : `${bobClass} h-full w-full`}
        style={reduce ? undefined : { animationDelay: delay }}
      >
        <button
          type="button"
          onClick={() => onInspect(art)}
          onMouseEnter={() => onHoverChange(art)}
          onMouseLeave={() => onHoverChange(null)}
          onFocus={() => onHoverChange(art)}
          onBlur={() => onHoverChange(null)}
          aria-label={`Inspect ${art.title}`}
          className="group relative block h-full w-full cursor-pointer rounded-full transition-transform duration-300 ease-out hover:z-40 hover:scale-[1.08] focus-visible:z-40 focus-visible:scale-[1.08] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {/* Soft expanding glass ripple halo on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 rounded-full border border-white/0 transition-all duration-300 group-hover:border-white/55 group-hover:bg-white/10 group-hover:shadow-[0_0_24px_rgba(196,244,255,0.42)]"
          />

          {/* Outer iridescent soap-bubble glass sphere (zero dark drop-shadow underwater!) */}
          <span
            className="relative block h-full w-full overflow-hidden rounded-full transition-shadow duration-300"
            style={{
              boxShadow: insideBottle
                ? "0 0 14px rgba(154, 232, 252, 0.16), inset 0 0 0 1.2px rgba(255,255,255,0.68), inset 3px 4px 10px rgba(255,255,255,0.44), inset -4px -5px 12px rgba(14,96,136,0.28)"
                : "0 0 22px rgba(126, 228, 252, 0.22), inset 0 0 0 1.3px rgba(255,255,255,0.78), inset 4px 5px 12px rgba(255,255,255,0.52), inset -4px -6px 14px rgba(14,88,128,0.34)",
            }}
          >
            {/* Artwork inset cleanly inside curved translucent membrane */}
            <span className="absolute inset-[5.5%] overflow-hidden rounded-full bg-[#dff0f7]">
              <Image
                src={art.image}
                alt={art.title}
                fill
                sizes={sizesAttr}
                unoptimized={isExternalUnoptimizedUrl(art.image)}
                style={getArtworkRotationStyle(rotDeg)}
                className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
                  insideBottle ? "opacity-[0.93] saturate-[0.95]" : "opacity-[0.97]"
                }`}
              />
              {/* Subtle water-glass curvature tint so artwork sits INSIDE the bubble */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: insideBottle
                    ? "radial-gradient(circle at 36% 28%, rgba(255,255,255,0.22) 0%, rgba(164,228,248,0.08) 54%, rgba(14,88,126,0.24) 100%)"
                    : "radial-gradient(circle at 36% 28%, rgba(255,255,255,0.16) 0%, rgba(154,226,248,0.08) 56%, rgba(12,78,116,0.28) 100%)",
                }}
              />
            </span>

            {/* Iridescent turquoise-lilac glass sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 26% 22%, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.12) 26%, transparent 56%), radial-gradient(circle at 78% 82%, rgba(140,232,252,0.44) 0%, rgba(226,184,248,0.24) 36%, transparent 66%)",
              }}
            />

            {/* Upper-left crescent specular highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[11%] left-[15%] h-[22%] w-[38%] -rotate-[28deg] rounded-full bg-white/85 blur-[0.7px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[35%] left-[11%] h-[8%] w-[9%] rounded-full bg-white/80"
            />
            {/* Lower-right refracted cyan caustic rim */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[14%] bottom-[10%] h-[12%] w-[30%] -rotate-[26deg] rounded-full bg-[#b4f2ff]/62 blur-[1px]"
            />

            {/* Soft luminous bubble rim */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-white/65 transition-colors duration-300 group-hover:border-white"
            />
          </span>
        </button>
      </div>
    </div>
  );
});

/**
 * V34 Large Clear Iridescent Ocean Glass Bubble (Empty, No Artwork Inside):
 * Placed at the 3 red-marked spots so the underwater stage breathes naturally with pure glass spheres.
 */
const ClearOceanGlassBubble = memo(function ClearOceanGlassBubble({
  leftPct,
  offsetY,
  sizePx,
  bobClass,
  delay,
  reduce,
}: WaterlineOuterBubbleSlot & { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{
        left: `${leftPct}%`,
        top: `${offsetY}px`,
        width: `${sizePx}px`,
        height: `${sizePx}px`,
      }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={reduce ? "h-full w-full" : `${bobClass} h-full w-full`}
        style={reduce ? undefined : { animationDelay: delay }}
      >
        <span
          className="relative block h-full w-full rounded-full border border-white/62"
          style={{
            background:
              "radial-gradient(circle at 30% 26%, rgba(255,255,255,0.52) 0%, rgba(196,244,255,0.14) 36%, rgba(92,196,232,0.12) 66%, rgba(164,234,254,0.34) 88%, rgba(232,202,250,0.30) 100%)",
            boxShadow:
              "0 0 22px rgba(136, 232, 255, 0.18), inset 4px 5px 14px rgba(255,255,255,0.58), inset -4px -6px 14px rgba(14,96,138,0.28)",
          }}
        >
          {/* Crisp curved upper-left window catchlight */}
          <span className="absolute top-[12%] left-[16%] h-[22%] w-[36%] -rotate-[28deg] rounded-full bg-white/86 blur-[0.6px]" />
          <span className="absolute top-[36%] left-[12%] h-[7.5%] w-[8.5%] rounded-full bg-white/76" />
          {/* Refracted cyan-pearl lower bounce arc */}
          <span className="absolute right-[15%] bottom-[11%] h-[13%] w-[34%] -rotate-[24deg] rounded-full bg-[#bcf4ff]/58 blur-[1px]" />
          {/* Inner iridescent thin ring */}
          <span className="absolute inset-[7%] rounded-full border border-[#c8f4ff]/28" />
        </span>
      </div>
    </div>
  );
});

function EmptyAmbientBubble({
  leftPct,
  offsetY,
  sizePx,
  bobClass,
  delay,
  reduce,
}: WaterlineOuterBubbleSlot & { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{
        left: `${leftPct}%`,
        top: `${offsetY}px`,
        width: `${sizePx}px`,
        height: `${sizePx}px`,
      }}
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={reduce ? "h-full w-full" : `${bobClass} h-full w-full`}
        style={reduce ? undefined : { animationDelay: delay }}
      >
        <span
          className="relative block h-full w-full rounded-full border border-white/54"
          style={{
            background:
              "radial-gradient(circle at 34% 28%, rgba(255,255,255,0.62) 0%, rgba(188,238,252,0.14) 46%, rgba(154,224,248,0.26) 84%, rgba(240,210,248,0.26) 100%)",
            boxShadow:
              "inset 2px 3px 6px rgba(255,255,255,0.62), inset -2px -3px 6px rgba(14,88,128,0.22)",
          }}
        >
          <span className="absolute top-[15%] left-[20%] h-[22%] w-[34%] -rotate-[28deg] rounded-full bg-white/85 blur-[0.4px]" />
        </span>
      </div>
    </div>
  );
}

/**
 * Restrained Airy Painterly Cloud Cluster (45% less cloud mass, open breathable blue sky).
 */
function AiryPainterlyCloud({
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
      viewBox="0 0 560 160"
      fill="none"
      preserveAspectRatio="xMidYMax meet"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`${idPrefix}-lit`} x1="35%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#eef8ff" stopOpacity="0.62" />
          <stop offset="82%" stopColor="#cde8f8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#b5dff4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-soft`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#f8fcff" stopOpacity="0.58" />
          <stop offset="68%" stopColor="#cde8f8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#b5dff4" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d="M 28,150 C 56,120 96,104 148,112 C 178,76 238,66 286,92 C 334,74 394,86 432,114 C 468,108 504,122 534,150 Z"
        fill={`url(#${idPrefix}-soft)`}
      />
      <path
        d="M 76,154 C 102,126 140,114 184,120 C 216,84 274,78 318,104 C 356,92 404,104 434,128 C 460,126 488,136 508,154 Z"
        fill={`url(#${idPrefix}-lit)`}
      />
    </svg>
  );
}

/**
 * Detailed Painterly Coastal Seabird Silhouette (layered tapered wings & tail).
 */
function CoastalSeabird({
  className = "",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 74 30"
      fill="none"
      aria-hidden="true"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <path
        d="M 33,15 C 40,8 50,4 61,5 C 53,9 46,12 39,16 Z"
        fill="#1e5375"
        fillOpacity="0.48"
      />
      <path
        d="M 18,18 C 25,15 35,14 44,16 C 48,17 50,18 47,19 C 39,20 28,20 18,18 Z"
        fill="#174565"
        fillOpacity="0.62"
      />
      <path d="M 18,18 L 10,16 L 13,20 Z" fill="#1e5375" fillOpacity="0.46" />
      <path
        d="M 34,16 C 24,10 13,6 3,9 C 12,13 21,16 30,19 Z"
        fill="#133d5a"
        fillOpacity="0.58"
      />
      <path
        d="M 32,15 C 23,10 14,7 6,9"
        stroke="#e8f7ff"
        strokeOpacity="0.52"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Subtle Drifting School of 4 Translucent Sunlit Underwater Reef Fish.
 */
function HeroUnderwaterFishSchool({ className = "" }: { className?: string }) {
  const fishOffsets = [
    { x: 0, y: 18, s: 1.0, op: 0.52 },
    { x: 34, y: 4, s: 0.82, op: 0.42 },
    { x: 26, y: 34, s: 0.74, op: 0.38 },
    { x: 58, y: 20, s: 0.9, op: 0.46 },
  ];

  return (
    <svg viewBox="0 0 110 56" fill="none" aria-hidden="true" className={className}>
      {fishOffsets.map((f, idx) => (
        <g
          key={idx}
          transform={`translate(${f.x} ${f.y}) scale(${f.s})`}
          opacity={f.op}
        >
          <path d="M 8,8 L 0,3 L 2.5,8 L 0,13 Z" fill="#9ee5fa" />
          <path
            d="M 7,8 C 14,2.5 26,2.5 34,8 C 26,13.5 14,13.5 7,8 Z"
            fill="#bceeff"
          />
          <path
            d="M 12,6.5 C 18,4.8 25,5 30,7.2"
            stroke="#ffffff"
            strokeOpacity="0.55"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

/**
 * Delicate Mini Translucent Moon Jellyfish Drifting in Far-Left Deep Water.
 */
function HeroMiniJellyfish({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 96" fill="none" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="heroMiniJellyBell" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#e8f9ff" stopOpacity="0.62" />
          <stop offset="55%" stopColor="#8edcf4" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#3aa2ca" stopOpacity="0.08" />
        </radialGradient>
      </defs>
      <path
        d="M 12,34 C 12,14 21,6 32,6 C 43,6 52,14 52,34 C 45,38 38,35 32,37 C 26,35 19,38 12,34 Z"
        fill="url(#heroMiniJellyBell)"
        stroke="#d8f5ff"
        strokeOpacity="0.46"
        strokeWidth="1.2"
      />
      <g className="animate-jelly-tentacles" style={{ transformOrigin: "32px 36px" }}>
        <path
          d="M 21,36 C 18,52 24,66 19,82 M 28,37 C 31,54 25,70 29,90 M 36,37 C 34,56 40,70 35,88 M 43,36 C 47,50 41,66 45,80"
          stroke="#bceeff"
          strokeOpacity="0.36"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Rigid-Body Celestial Sun Anchor (0px Zoom Drift, seamless feathered sky halo).
 */
function HeroCelestialSunAnchor({ reduce }: { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[9%] left-[72%] z-10 h-0 w-0 md:top-[17%] md:left-[47%]"
    >
      <div
        className={`absolute top-1/2 left-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full md:h-[340px] md:w-[340px] ${
          reduce ? "" : "animate-sun-breathe"
        }`}
        style={{
          background:
            "radial-gradient(circle, rgba(255,246,214,0.62) 0%, rgba(255,224,162,0.24) 32%, rgba(252,204,136,0.07) 52%, transparent 72%)",
        }}
      />

      <div
        className="absolute top-1/2 left-1/2 h-[82px] w-[82px] -translate-x-1/2 -translate-y-1/2 rounded-full md:h-[104px] md:w-[104px]"
        style={{
          background:
            "radial-gradient(circle at 46% 42%, #fffef8 0%, #fff2cc 32%, #ffd78e 66%, rgba(246,192,118,0.52) 86%, rgba(242,178,100,0) 100%)",
          boxShadow:
            "0 0 42px rgba(255,224,158,0.62), 0 0 88px rgba(255,210,140,0.32)",
        }}
      />

      <div
        className={`absolute top-1/2 left-1/2 -translate-x-[36%] -translate-y-[8%] opacity-[0.82] ${
          reduce ? "" : "animate-cloud-a"
        }`}
      >
        <SoftCloud
          idPrefix="v34-sun-wisp"
          backlit
          className="h-[58px] w-[142px] md:h-[76px] md:w-[196px]"
        />
      </div>
    </div>
  );
}

/**
 * V34 Optically Fused Semi-Realistic 3-Layer Glass Apothecary Bottle:
 * - ZERO fake dark underwater contact shadow! Replaced with luminous downward aqua-cyan lens caustics.
 * - Gravity-true horizontal internal water level (counter-tilted -22deg so water inside stays level
 *   with the outside ocean surface!).
 * - Optical refractive-index wall stroke: bright sunlit white-ice above water -> softly dissolving
 *   into translucent aqua-teal below water, plus a submerged ocean-blue water veil & waterline collar!
 */
function LayeredGlassBottle({
  uid,
  artworks,
  reduce,
  onInspect,
  onHoverChange,
  compact = false,
}: {
  uid: string;
  artworks: Artwork[];
  reduce: boolean;
  onInspect: (art: Artwork) => void;
  onHoverChange: (art: Artwork | null) => void;
  compact?: boolean;
}) {
  return (
    <div
      className={`relative aspect-[360/560] select-none ${
        compact ? "w-[210px] sm:w-[244px]" : "w-[332px] lg:w-[364px] xl:w-[382px]"
      } ${reduce ? "rotate-[22deg]" : "animate-bottle-buoyancy"}`}
    >
      {/* LAYER A (z-10): Luminous Downward Lens Caustics, Cork Stopper, Back Glass & Gravity-Level Interior Water */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`corkGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b613a" />
            <stop offset="28%" stopColor="#d9b080" />
            <stop offset="56%" stopColor="#c79763" />
            <stop offset="84%" stopColor="#9c6e42" />
            <stop offset="100%" stopColor="#6f4a28" />
          </linearGradient>
          <linearGradient id={`corkSubmerged-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#69503b" stopOpacity="0.62" />
            <stop offset="45%" stopColor="#a98562" stopOpacity="0.54" />
            <stop offset="100%" stopColor="#584333" stopOpacity="0.64" />
          </linearGradient>
          {/* Back glass transitions seamlessly from sunlit sky tint to submerged ocean refraction */}
          <linearGradient id={`bottleBackGlass-${uid}`} x1="25%" y1="0%" x2="72%" y2="100%">
            <stop offset="0%" stopColor="#eefaff" stopOpacity="0.46" />
            <stop offset="38%" stopColor="#bce8fb" stopOpacity="0.22" />
            <stop offset="56%" stopColor="#54b6de" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#146c98" stopOpacity="0.34" />
          </linearGradient>
          <linearGradient id={`bottleInnerWater-${uid}`} x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#72d2f0" stopOpacity="0.38" />
            <stop offset="38%" stopColor="#248ebc" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#10628c" stopOpacity="0.48" />
          </linearGradient>
          {/* Luminous open-water refracted glass lens caustics (replaces unrealistic dark contact shadow!) */}
          <radialGradient id={`bottleLensCaustic-${uid}`} cx="50%" cy="22%" r="64%">
            <stop offset="0%" stopColor="#aef2ff" stopOpacity="0.32" />
            <stop offset="42%" stopColor="#58c4e6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#16729e" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`bottleInteriorClip-${uid}`}>
            <path d="M 142,108 L 218,108 L 222,164 C 224,186 286,204 294,264 L 296,474 C 296,506 254,522 180,522 C 106,522 64,506 64,474 L 66,264 C 74,204 136,186 138,164 Z" />
          </clipPath>
        </defs>

        {/* Luminous refracted aqua lens caustics softly fanning below submerged glass base (0 dark shadow!) */}
        <ellipse
          cx="186"
          cy="546"
          rx="126"
          ry="44"
          fill={`url(#bottleLensCaustic-${uid})`}
        />

        {/* Submerged lower cork plug visible through translucent glass neck */}
        <path
          d="M 150,104 L 210,104 L 206,138 C 194,142 166,142 154,138 Z"
          fill={`url(#corkSubmerged-${uid})`}
        />

        {/* Porous Natural Cork Stopper with bevelled crown & grain texture */}
        <path
          d="M 143,34 C 143,24 217,24 217,34 L 210,108 C 196,112 164,112 150,108 Z"
          fill={`url(#corkGrad-${uid})`}
        />
        <ellipse cx="180" cy="33" rx="37" ry="8.5" fill="#e8c89c" />
        <ellipse
          cx="180"
          cy="33"
          rx="32"
          ry="5.5"
          stroke="#fff2db"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <g fill="#5f3d1e" fillOpacity="0.36">
          <circle cx="163" cy="52" r="2.2" />
          <circle cx="189" cy="47" r="1.7" />
          <circle cx="174" cy="66" r="2.5" />
          <circle cx="197" cy="70" r="2.1" />
          <circle cx="159" cy="82" r="1.8" />
          <circle cx="184" cy="88" r="2.3" />
          <circle cx="199" cy="56" r="1.5" />
          <ellipse cx="169" cy="95" rx="3.4" ry="1.3" />
          <ellipse cx="192" cy="81" rx="2.8" ry="1.1" />
        </g>
        <g stroke="#fff0d4" strokeOpacity="0.22" strokeWidth="1.1" strokeLinecap="round">
          <path d="M 156,48 L 159,64 M 176,44 L 178,56 M 192,62 L 191,75" />
        </g>

        {/* Molded Double-Rim Glass Neck Lip (above water -> crisp sunlit specular) */}
        <rect
          x="128"
          y="96"
          width="104"
          height="22"
          rx="10"
          fill="#d9f3fe"
          fillOpacity="0.52"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="2.0"
        />
        <line
          x1="138"
          y1="103"
          x2="222"
          y2="103"
          stroke="#ffffff"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Main Bottle Back Glass Body */}
        <path
          d="M 138,116 L 222,116 L 226,164 C 228,186 296,204 304,266 L 306,478 C 306,514 260,532 180,532 C 100,532 54,514 54,478 L 56,266 C 64,204 132,186 134,164 Z"
          fill={`url(#bottleBackGlass-${uid})`}
        />

        {/* GRAVITY-TRUE HORIZONTAL INTERIOR WATER VOLUME (counter-tilted -22deg to match ocean outside!) */}
        <g clipPath={`url(#bottleInteriorClip-${uid})`}>
          <path
            d="M 30,358 C 122,324 228,280 330,238 L 340,545 L 30,545 Z"
            fill={`url(#bottleInnerWater-${uid})`}
          />
          {/* Subtle back meniscus sheen along gravity-level interior surface */}
          <path
            d="M 52,344 C 132,312 226,274 308,242"
            stroke="#d8f7ff"
            strokeOpacity="0.42"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* LAYER B (z-20): 4 Varied-Size Art Bubbles + 6 Rising Air Micro-Bubbles INSIDE the Glass Cavity */}
      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          clipPath: "inset(22% 15.5% 7% 15.5% round 32% 32% 18% 18%)",
        }}
      >
        {BOTTLE_MICRO_BUBBLES.map((mb, i) => (
          <span
            key={`mb-${uid}-${i}`}
            aria-hidden="true"
            style={{
              left: `${mb.leftPct}%`,
              top: `${mb.topPct}%`,
              width: `${mb.sizePx}px`,
              height: `${mb.sizePx}px`,
              animationDelay: mb.delay,
              animationDuration: mb.dur,
            }}
            className={`absolute rounded-full border border-white/75 bg-white/35 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.85)] ${
              reduce ? "opacity-55" : "animate-inner-bubble-rise"
            }`}
          />
        ))}

        {BOTTLE_INNER_SLOTS.map((slot, idx) => {
          const art = artworks[idx];
          if (!art) return null;
          return (
            <FloatingArtBubble
              key={`inner-art-${uid}-${art.id}-${idx}`}
              art={art}
              stylePos={{
                left: `${slot.leftPct}%`,
                top: `${slot.topPct}%`,
                width: `${slot.sizePct}%`,
              }}
              bobClass={slot.bobClass}
              delay={slot.delay}
              insideBottle
              sizesAttr={compact ? "68px" : "104px"}
              reduce={reduce}
              onInspect={onInspect}
              onHoverChange={onHoverChange}
            />
          );
        })}
      </div>

      {/* LAYER C (z-30, pointer-events-none): Optical Refractive-Index Glass Walls, Submerged Water Veil & Water Collar */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
      >
        <defs>
          {/* Optical refractive-index outer glass contour: bright above water -> softly cyan-fused below water! */}
          <linearGradient id={`bottleOpticalStroke-${uid}`} x1="28%" y1="0%" x2="72%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
            <stop offset="44%" stopColor="#f2fcff" stopOpacity="0.76" />
            <stop offset="56%" stopColor="#a2e9ff" stopOpacity="0.54" />
            <stop offset="76%" stopColor="#66c8e8" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#46add0" stopOpacity="0.30" />
          </linearGradient>
          <linearGradient id={`bottleInnerWallStroke-${uid}`} x1="28%" y1="0%" x2="72%" y2="100%">
            <stop offset="0%" stopColor="#e6f9ff" stopOpacity="0.46" />
            <stop offset="48%" stopColor="#b8eeff" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#5cc0e2" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={`frontGlassSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.52" />
            <stop offset="12%" stopColor="#dff7ff" stopOpacity="0.16" />
            <stop offset="32%" stopColor="#c8f0ff" stopOpacity="0.04" />
            <stop offset="76%" stopColor="#c8f0ff" stopOpacity="0.05" />
            <stop offset="90%" stopColor="#dff7ff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.40" />
          </linearGradient>
          {/* Soft underwater color integration veil washing over submerged lower half of bottle + inner bubbles */}
          <linearGradient id={`submergedVeil-${uid}`} x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#60c8e8" stopOpacity="0.16" />
            <stop offset="48%" stopColor="#1e84b2" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#0d5e86" stopOpacity="0.36" />
          </linearGradient>
          <linearGradient id={`glassBottomRim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8ce0f8" stopOpacity="0.10" />
            <stop offset="56%" stopColor="#72d2f0" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#c8f4ff" stopOpacity="0.56" />
          </linearGradient>
          <linearGradient id={`glassShoulderGlare-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.76" />
            <stop offset="46%" stopColor="#e4f8ff" stopOpacity="0.26" />
            <stop offset="78%" stopColor="#9ce4fa" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#74d0ee" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`bottleFrontClip-${uid}`}>
            <path d="M 138,116 L 222,116 L 226,164 C 228,186 296,204 304,266 L 306,478 C 306,514 260,532 180,532 C 100,532 54,514 54,478 L 56,266 C 64,204 132,186 134,164 Z" />
          </clipPath>
        </defs>

        {/* Subtle ocean-blue underwater depth veil over submerged half (fuses bottle & submerged bubbles into sea!) */}
        <g clipPath={`url(#bottleFrontClip-${uid})`}>
          <path
            d="M 30,358 C 122,324 228,280 330,238 L 340,545 L 30,545 Z"
            fill={`url(#submergedVeil-${uid})`}
          />
          {/* Subtle diagonal underwater light shaft passing through the submerged glass */}
          <path
            d="M 110,330 L 190,295 L 246,526 L 154,530 Z"
            fill="#c4f4ff"
            fillOpacity="0.09"
          />
        </g>

        {/* Outer optical-index glass contour (white above water -> soft cyan-aqua underwater!) */}
        <path
          d="M 138,116 L 222,116 L 226,164 C 228,186 296,204 304,266 L 306,478 C 306,514 260,532 180,532 C 100,532 54,514 54,478 L 56,266 C 64,204 132,186 134,164 Z"
          fill={`url(#frontGlassSheen-${uid})`}
          stroke={`url(#bottleOpticalStroke-${uid})`}
          strokeWidth="2.2"
        />

        {/* Inner double-walled blown glass contour (also softens underwater) */}
        <path
          d="M 145,122 L 215,122 L 219,166 C 221,190 286,208 294,266 L 296,474 C 296,504 254,520 180,520 C 106,520 64,504 64,474 L 66,266 C 74,208 139,190 141,166 Z"
          stroke={`url(#bottleInnerWallStroke-${uid})`}
          strokeWidth="1.3"
        />

        {/* Broad Painterly Sky Window Reflection (bright on upper shoulder, softly dissolves underwater) */}
        <path
          d="M 76,266 C 82,222 122,196 144,180 C 138,194 114,218 96,264 L 94,458 C 86,456 79,450 75,442 Z"
          fill={`url(#glassShoulderGlare-${uid})`}
        />
        <path
          d="M 85,264 C 90,226 124,202 142,188"
          stroke="#ffffff"
          strokeOpacity="0.80"
          strokeWidth="4.0"
          strokeLinecap="round"
        />
        <path
          d="M 77,360 L 77,458"
          stroke="#a4e8ff"
          strokeOpacity="0.34"
          strokeWidth="3.0"
          strokeLinecap="round"
        />

        {/* Right Rim Highlight (crisp above water, soft aqua below water) */}
        <path
          d="M 256,206 C 268,215 276,227 282,240"
          stroke="#ffffff"
          strokeOpacity="0.62"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 293,274 L 293,462"
          stroke="#9ae6ff"
          strokeOpacity="0.34"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* GRAVITY-TRUE HORIZONTAL INTERNAL WATER MENISCUS + WATERLINE SURFACE-TENSION COLLAR */}
        <path
          d="M 55,347 C 128,325 224,282 304,246"
          stroke="#ecfcff"
          strokeOpacity="0.86"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M 62,352 C 132,331 226,288 298,253"
          stroke="#8ce4ff"
          strokeOpacity="0.46"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        {/* Curved surface-tension meniscus collar hugging left & right glass walls at ocean surface */}
        <path
          d="M 42,350 C 52,349 58,344 63,337"
          stroke="#f4fdff"
          strokeOpacity="0.84"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 296,243 C 302,247 308,248 318,245"
          stroke="#f4fdff"
          strokeOpacity="0.84"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Tiny glistening waterline foam/refraction specks clinging to the glass rim */}
        <circle cx="58" cy="346" r="2.2" fill="#ffffff" fillOpacity="0.78" />
        <circle cx="67" cy="343" r="1.5" fill="#d8f8ff" fillOpacity="0.68" />
        <circle cx="301" cy="247" r="2.1" fill="#ffffff" fillOpacity="0.78" />
        <circle cx="292" cy="251" r="1.4" fill="#d8f8ff" fillOpacity="0.66" />

        {/* Softly Submerged Refracting Glass Punt Base (no harsh chalk-white edge!) */}
        <path
          d="M 60,478 C 65,512 112,528 180,528 C 248,528 295,512 300,478 C 282,498 238,507 180,507 C 122,507 78,498 60,478 Z"
          fill={`url(#glassBottomRim-${uid})`}
        />
        <ellipse
          cx="180"
          cy="498"
          rx="98"
          ry="11"
          stroke="#a8ecff"
          strokeOpacity="0.34"
          strokeWidth="1.4"
        />
        <path
          d="M 122,515 C 148,522 212,522 238,515"
          stroke="#ccf5ff"
          strokeOpacity="0.46"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function HeroEditorialMasthead({
  site,
  reduce,
}: {
  site: SiteSettings;
  reduce: boolean;
}) {
  const prefix = (site.heroPrefix || "Illustration &").trim();
  const accent = (site.heroAccent || "Fine").trim();
  const suffix = (site.heroSuffix || "Art").trim();
  const ampMatch = prefix.match(/^(.*?)(\s*&)$/);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.78, ease: EASE_OCEAN }}
      className="pointer-events-auto max-w-[330px] text-left sm:max-w-[440px] md:max-w-[520px]"
    >
      <h1
        className="typo-hero-title font-display font-medium tracking-[-0.025em] text-[#092b42]"
        style={{ textShadow: "0 1px 18px rgba(255,255,255,0.68)" }}
      >
        {ampMatch ? (
          <>
            <span className="block">{ampMatch[1]}</span>
            <span className="block">
              <span className="font-normal italic text-[#0b334e]">
                {ampMatch[2].trim()}
              </span>{" "}
              <em className="font-normal italic text-[#1a788d]">{accent}</em>{" "}
              {suffix}
            </span>
          </>
        ) : (
          <>
            {prefix}{" "}
            <em className="font-normal italic text-[#1a788d]">{accent}</em>{" "}
            {suffix}
          </>
        )}
      </h1>

      <p
        className="typo-hero-sub mt-2.5 max-w-[36ch] font-medium text-[#113d59] md:mt-3.5"
        style={{ textShadow: "0 1px 14px rgba(255,255,255,0.72)" }}
      >
        {site.heroSubtitle ||
          "Traditional Pencil, Watercolor & Digital Illustration"}
      </p>
    </motion.div>
  );
}

/**
 * V34 Awwwards Optically Fused Over-Under 50/50 Ocean & Glass Bottle Hero:
 * - Waterline-Locked Rigid Stage (`md:h-[clamp(780px,100svh,930px)]`, 0px zoom-out drift).
 * - Physically grounded underwater optics: zero fake dark shadows on bottle or bubbles,
 *   luminous downward glass-lens caustics, gravity-true horizontal interior waterline,
 *   refractive-index-accurate glass outline + submerged veil + surface-tension water collar.
 * - Curated 9 Art Bubbles (4 inner + 5 outer) + 3 large iridescent clear empty glass bubbles
 *   with >=24px clear ocean channel around the glass bottle (zero overlap).
 */
export function OceanBottleSplitHero({
  site,
  artworks,
  onInspect,
}: OceanBottleSplitHeroProps) {
  const reduce = useReducedMotion();
  const [hoveredArt, setHoveredArt] = useState<Artwork | null>(null);

  const selectedArtworks = useMemo(
    () => selectBubbleArtworks(artworks, site.heroArtworkIds),
    [artworks, site.heroArtworkIds]
  );

  const innerArtworks = selectedArtworks.slice(0, 4);
  const outerArtworks = selectedArtworks.slice(4, 9);

  return (
    <div className="relative h-[830px] w-full overflow-hidden md:h-[clamp(780px,100svh,930px)]">
      {/* 1. FULL-BLEED 100vw ATMOSPHERIC SKY -> SUNLIT OCEAN DEPTH GRADIENT */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(180deg, #5daee0 0%, #86c7eb 19%, #b8e1f7 37%, #d8f0fc 47%, #3092c2 52%, #1978a6 68%, #0f6087 86%, #0d5a7c 100%)",
        }}
      />

      {/* 2. GOLDEN SUN ANCHOR (0px Zoom Drift) */}
      <HeroCelestialSunAnchor reduce={Boolean(reduce)} />

      {/* 3. RESTRAINED AIRY PAINTERLY CLOUDS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[26%] z-10 h-[23%] overflow-hidden md:top-[28%] md:h-[22%]"
      >
        <div
          className={`absolute bottom-0 left-[-6%] w-[52vw] min-w-[300px] max-w-[640px] opacity-[0.72] ${
            reduce ? "" : "animate-cloud-a"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v34-cloud-left" className="h-auto w-full" />
        </div>
        <div
          className={`absolute bottom-[-6%] left-[38%] hidden w-[36vw] max-w-[480px] opacity-[0.44] md:block ${
            reduce ? "" : "animate-cloud-b"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v34-cloud-mid" flip className="h-auto w-full" />
        </div>
        <div
          className={`absolute right-[-5%] bottom-[-2%] w-[48vw] min-w-[260px] max-w-[580px] opacity-[0.64] ${
            reduce ? "" : "animate-cloud-b"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v34-cloud-right" flip className="h-auto w-full" />
        </div>
      </div>

      {/* 3B. GRACEFUL LAYERED COASTAL SEABIRDS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[15%] z-10 mx-auto hidden h-[160px] max-w-[1440px] md:block"
      >
        <div
          className={`absolute top-[22px] left-[61%] w-[44px] opacity-[0.72] ${
            reduce ? "" : "animate-hero-bird-glide"
          }`}
        >
          <CoastalSeabird className="h-auto w-full" />
        </div>
        <div
          className={`absolute top-[52px] left-[65.5%] w-[28px] opacity-[0.52] ${
            reduce ? "" : "animate-hero-bird-glide"
          }`}
          style={reduce ? undefined : { animationDelay: "-5.2s", animationDuration: "17s" }}
        >
          <CoastalSeabird className="h-auto w-full" />
        </div>
        <div
          className={`absolute top-[36px] left-[28%] w-[24px] opacity-[0.44] ${
            reduce ? "" : "animate-hero-bird-glide"
          }`}
          style={reduce ? undefined : { animationDelay: "-9.5s", animationDuration: "19s" }}
        >
          <CoastalSeabird flip className="h-auto w-full" />
        </div>
      </div>

      {/* 4. FULL-BLEED 100vw DISTANT OCEAN HORIZON, SUN-PATH GLITTER & DEEP OCEAN VOLUME */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[44%] z-10 h-[56%] w-full md:top-[46%] md:h-[54%]"
      >
        <defs>
          <linearGradient id="v34SeaSurface" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#66bee4" />
            <stop offset="14%" stopColor="#3294c2" />
            <stop offset="44%" stopColor="#1b74a0" />
            <stop offset="82%" stopColor="#0f6087" />
            <stop offset="100%" stopColor="#0d5a7c" />
          </linearGradient>
          <linearGradient id="v34HorizonGlint" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="38%" stopColor="#fff8e4" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#fff3d2" stopOpacity="0.86" />
            <stop offset="72%" stopColor="#c4ecfc" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
          </linearGradient>
          <radialGradient id="v34SunPathShimmer" cx="47%" cy="10%" r="36%">
            <stop offset="0%" stopColor="#fff6dc" stopOpacity="0.54" />
            <stop offset="45%" stopColor="#d2f2ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#3294c2" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="28" width="1440" height="472" fill="url(#v34SeaSurface)" />
        <rect x="0" y="28" width="1440" height="3.5" fill="url(#v34HorizonGlint)" />
        <ellipse cx="676" cy="48" rx="340" ry="30" fill="url(#v34SunPathShimmer)" />
        <path
          d="M 0,54 Q 240,42 490,54 T 980,52 T 1440,50 L 1440,92 L 0,92 Z"
          fill="#4ca8d2"
          fillOpacity="0.36"
        />
        <path
          d="M 0,72 Q 290,60 580,74 T 1140,70 T 1440,74 L 1440,124 L 0,124 Z"
          fill="#1b74a0"
          fillOpacity="0.46"
        />
      </svg>

      {/* 4B. UNDERWATER VOLUMETRIC GOD RAYS & SUBTLE LIVING IDLE CREATURES */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[49%] bottom-0 z-15 overflow-hidden md:top-[52%]"
      >
        <div
          className={`absolute -top-6 left-[18%] h-[115%] w-[160px] -rotate-[18deg] opacity-65 ${
            reduce ? "" : "animate-sunbeam-a"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(214,248,255,0.28) 0%, rgba(146,226,248,0.09) 55%, transparent 100%)",
          }}
        />
        <div
          className={`absolute -top-6 left-[43%] h-[118%] w-[210px] -rotate-[14deg] opacity-75 ${
            reduce ? "" : "animate-sunbeam-b"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(232,252,255,0.34) 0%, rgba(164,232,250,0.12) 58%, transparent 100%)",
          }}
        />
        <div
          className={`absolute -top-6 left-[64%] hidden h-[110%] w-[140px] -rotate-[12deg] opacity-55 md:block ${
            reduce ? "" : "animate-sunbeam-a"
          }`}
          style={{
            background:
              "linear-gradient(180deg, rgba(210,246,255,0.24) 0%, rgba(142,222,246,0.08) 52%, transparent 100%)",
          }}
        />

        <div
          className={`absolute top-[42%] left-[12%] hidden w-[112px] md:block ${
            reduce ? "opacity-35" : "animate-hero-school-glide"
          }`}
        >
          <HeroUnderwaterFishSchool className="h-auto w-full" />
        </div>

        <div
          className={`absolute top-[46%] left-[3.5%] hidden w-[46px] opacity-55 lg:block ${
            reduce ? "" : "animate-jelly-float"
          }`}
        >
          <HeroMiniJellyfish className="h-auto w-full" />
        </div>
      </div>

      {/* 5. WATERLINE-LOCKED RIGID BOTTLE STAGE (Anchored strictly to top: 52% desktop / 49% mobile) */}
      <div className="pointer-events-none absolute inset-x-0 top-[52%] z-20 mx-auto hidden h-0 max-w-[1440px] md:block">
        <div className="absolute -top-[306px] right-[10%] lg:-top-[322px] lg:right-[11.5%]">
          <LayeredGlassBottle
            uid="desk"
            artworks={innerArtworks}
            reduce={Boolean(reduce)}
            onInspect={onInspect}
            onHoverChange={setHoveredArt}
          />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-[49%] z-20 mx-auto h-0 max-w-[540px] md:hidden">
        <div className="absolute -top-[176px] right-[7%] sm:right-[15%]">
          <LayeredGlassBottle
            uid="mob"
            artworks={innerArtworks}
            reduce={Boolean(reduce)}
            onInspect={onInspect}
            onHoverChange={setHoveredArt}
            compact
          />
        </div>
      </div>

      {/* 6. FOREGROUND 50/50 SEMI-REALISTIC WATERLINE CROSS-SECTION PASSING IN FRONT OF BOTTLE (z-25) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[49%] z-25 h-[190px] -translate-y-[48px] md:top-[52%] md:h-[210px] md:-translate-y-[56px]"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className={`h-full w-full ${reduce ? "" : "animate-meniscus-sway"}`}
        >
          <defs>
            <linearGradient id="v34MeniscusLip" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e8faff" stopOpacity="0.86" />
              <stop offset="14%" stopColor="#7cd6f2" stopOpacity="0.58" />
              <stop offset="48%" stopColor="#2488b6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#166c96" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v34SnellRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b6eeff" stopOpacity="0.16" />
              <stop offset="35%" stopColor="#ecfcff" stopOpacity="0.56" />
              <stop offset="70%" stopColor="#b4ecff" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#9ce4fb" stopOpacity="0.16" />
            </linearGradient>
          </defs>
          <path
            d="M 0,58 C 210,34 390,74 620,52 C 840,32 1050,72 1250,50 C 1345,40 1400,52 1440,56 L 1440,220 L 0,220 Z"
            fill="url(#v34MeniscusLip)"
          />
          <path
            d="M 0,66 C 215,44 395,82 620,62 C 845,42 1050,80 1250,58 C 1345,49 1400,60 1440,64 L 1440,78 C 1360,72 1280,68 1220,74 C 1020,92 820,56 610,76 C 380,96 205,60 0,80 Z"
            fill="url(#v34SnellRibbon)"
          />
          <path
            d="M 0,58 C 210,34 390,74 620,52 C 840,32 1050,72 1250,50 C 1345,40 1400,52 1440,56"
            fill="none"
            stroke="#eefcff"
            strokeOpacity="0.88"
            strokeWidth="2.8"
          />
        </svg>
      </div>

      {/* 7. 60fps FULL-BLEED LIVING OPTICAL WATER CANVAS */}
      <div className="pointer-events-none absolute inset-0 z-25">
        <div className="hidden h-full w-full md:block">
          <RealisticOceanCanvas
            waterlineRatio={0.52}
            bottleFocusX={0.71}
            bottleFocusY={0.62}
            sunGlitterX={0.47}
          />
        </div>
        <div className="h-full w-full md:hidden">
          <RealisticOceanCanvas
            waterlineRatio={0.49}
            bottleFocusX={0.62}
            bottleFocusY={0.6}
            sunGlitterX={0.7}
          />
        </div>
      </div>

      {/* 7B. ZERO-SEAM BOTTOM BATHYMETRY BLEND */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-25 h-[128px]"
        style={{
          background:
            "linear-gradient(180deg, rgba(13,90,124,0) 0%, rgba(13,90,124,0.58) 55%, #0d5a7c 100%)",
        }}
      />

      {/* 8. WATERLINE-LOCKED OUTER BUBBLES: 5 ART BUBBLES + 3 CLEAR GLASS BUBBLES (Zero-Overlap) */}
      <div className="pointer-events-none absolute inset-x-0 top-[52%] z-30 mx-auto hidden h-0 max-w-[1440px] md:block">
        {EMPTY_AMBIENT_BUBBLES_DESKTOP.map((eb, idx) => (
          <EmptyAmbientBubble
            key={`eb-dt-${idx}`}
            {...eb}
            reduce={Boolean(reduce)}
          />
        ))}

        {/* 3 Large Clear Empty Iridescent Glass Bubbles at the 3 red-marked spots */}
        {OCEAN_CLEAR_HERO_BUBBLES_DESKTOP.map((cb, idx) => (
          <ClearOceanGlassBubble
            key={`clear-dt-${idx}`}
            {...cb}
            reduce={Boolean(reduce)}
          />
        ))}

        {/* 5 Curated Outer Underwater Art Bubbles */}
        {OCEAN_OUTER_ART_SLOTS_DESKTOP.map((slot, idx) => {
          const art = outerArtworks[idx];
          if (!art) return null;
          return (
            <FloatingArtBubble
              key={`dt-out-${art.id}-${idx}`}
              art={art}
              stylePos={{
                left: `${slot.leftPct}%`,
                top: `${slot.offsetY}px`,
                width: `${slot.sizePx}px`,
              }}
              bobClass={slot.bobClass}
              delay={slot.delay}
              sizesAttr="(max-width: 1280px) 110px, 130px"
              reduce={Boolean(reduce)}
              onInspect={onInspect}
              onHoverChange={setHoveredArt}
            />
          );
        })}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[49%] z-30 mx-auto h-0 max-w-[540px] md:hidden">
        {OCEAN_CLEAR_HERO_BUBBLES_MOBILE.map((cb, idx) => (
          <ClearOceanGlassBubble
            key={`clear-mb-${idx}`}
            {...cb}
            reduce={Boolean(reduce)}
          />
        ))}

        {OCEAN_OUTER_ART_SLOTS_MOBILE.map((slot, idx) => {
          const art = outerArtworks[idx];
          if (!art) return null;
          return (
            <FloatingArtBubble
              key={`mb-out-${art.id}-${idx}`}
              art={art}
              stylePos={{
                left: `${slot.leftPct}%`,
                top: `${slot.offsetY}px`,
                width: `${slot.sizePx}px`,
              }}
              bobClass={slot.bobClass}
              delay={slot.delay}
              sizesAttr="84px"
              reduce={Boolean(reduce)}
              onInspect={onInspect}
              onHoverChange={setHoveredArt}
            />
          );
        })}
      </div>

      {/* 9. CRISP EDITORIAL MASTHEAD IN TOP-LEFT SUNLIT SKY */}
      <div className="pointer-events-none relative z-35 mx-auto max-w-[1380px] px-5 pt-24 sm:px-10 md:pt-28">
        <HeroEditorialMasthead site={site} reduce={Boolean(reduce)} />
      </div>

      {/* 10. EDITORIAL SCROLL-TO-DIVE CUE AT BOTTOM CENTER */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-5 z-35 hidden flex-col items-center gap-1.5 md:flex"
      >
        <span className="text-[10px] font-medium tracking-[0.28em] text-[#d4f2ff]/75 uppercase">
          Dive into collection
        </span>
        <span className="relative block h-7 w-[1.5px] overflow-hidden rounded-full bg-white/25">
          <span
            className={`absolute top-0 left-0 h-3 w-full rounded-full bg-white/90 ${
              reduce ? "opacity-75" : "animate-scroll-drop"
            }`}
          />
        </span>
      </div>

      {/* Floating Glass Caption Pill on Bubble Hover */}
      {hoveredArt && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-6 left-6 z-40 hidden max-w-[290px] rounded-full border border-white/35 bg-[#082c44]/80 px-4 py-2 text-left shadow-lg backdrop-blur-md transition-opacity duration-200 md:block"
        >
          <p className="truncate font-display text-sm font-medium text-[#f4fbff]">
            {hoveredArt.title}
          </p>
          <p className="truncate text-[11px] text-[#b4dff2]">
            {hoveredArt.medium} · Click bubble to view
          </p>
        </div>
      )}
    </div>
  );
}
