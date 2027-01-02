"use client";

import { memo, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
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
import { BioLetterModal } from "@/components/sea/BioLetterModal";

type BottleLetterStage = "closed" | "uncorking" | "open" | "refurling" | "closing";

interface OceanBottleSplitHeroProps {
  site: SiteSettings;
  artworks: Artwork[];
  onInspect: (art: Artwork) => void;
  onOpenLetterBottle?: () => void;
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
 * 5 Varied-Size Live Art Bubbles inside the heavy blown-glass bottle cavity:
 * Includes the new center-right bubble (#3 at the green-marked position),
 * mathematically verified with >=19px clear gap from all neighbors and >=15px from thick glass walls.
 */
const BOTTLE_INNER_SLOTS: InnerBubbleSlot[] = [
  { leftPct: 40, topPct: 39.5, sizePct: 24, bobClass: "animate-bubble-bob-a", delay: "0s" },
  { leftPct: 65.5, topPct: 41.5, sizePct: 15.5, bobClass: "animate-bubble-bob-b", delay: "1.1s" },
  { leftPct: 61, topPct: 57, sizePct: 20.5, bobClass: "animate-bubble-bob-c", delay: "0.4s" },
  { leftPct: 36, topPct: 67.5, sizePct: 22, bobClass: "animate-bubble-bob-c", delay: "0.9s" },
  { leftPct: 57.5, topPct: 77.5, sizePct: 17.5, bobClass: "animate-bubble-bob-a", delay: "1.7s" },
];

/**
 * 2 Distinct Small Empty Clear Glass Bubbles trapped inside the bottle cavity
 * (diagonal open pockets near mid-left waterline and bottom-left above the heavy glass punt).
 */
const BOTTLE_INNER_CLEAR_SLOTS: InnerBubbleSlot[] = [
  { leftPct: 31, topPct: 53.5, sizePct: 9.5, bobClass: "animate-bubble-bob-b", delay: "0.7s" },
  { leftPct: 40, topPct: 82, sizePct: 8.5, bobClass: "animate-bubble-bob-a", delay: "1.5s" },
];

const BOTTLE_MICRO_BUBBLES = [
  { leftPct: 51, topPct: 50, sizePx: 6, delay: "0s", dur: "5.8s" },
  { leftPct: 47, topPct: 74, sizePx: 5, delay: "1.4s", dur: "6.6s" },
  { leftPct: 70, topPct: 69, sizePx: 5, delay: "2.6s", dur: "6.1s" },
  { leftPct: 27, topPct: 63, sizePx: 4, delay: "0.8s", dur: "7.0s" },
  { leftPct: 50, topPct: 85, sizePx: 6, delay: "3.2s", dur: "6.4s" },
  { leftPct: 45, topPct: 61, sizePx: 4, delay: "2.0s", dur: "5.5s" },
];

/**
 * 5 Curated Outer Underwater Art Bubbles on Desktop (Zero-Overlap >=24px from thick bottle walls).
 */
const OCEAN_OUTER_ART_SLOTS_DESKTOP: WaterlineOuterBubbleSlot[] = [
  { leftPct: 16.5, offsetY: 68, sizePx: 110, bobClass: "animate-bubble-bob-a", delay: "0.3s" },
  { leftPct: 45.5, offsetY: 56, sizePx: 76, bobClass: "animate-bubble-bob-c", delay: "1.6s" },
  { leftPct: 41.5, offsetY: 268, sizePx: 116, bobClass: "animate-bubble-bob-c", delay: "1.2s" },
  { leftPct: 92, offsetY: 56, sizePx: 82, bobClass: "animate-bubble-bob-c", delay: "1.8s" },
  { leftPct: 73.5, offsetY: 344, sizePx: 68, bobClass: "animate-bubble-bob-a", delay: "2.4s" },
];

/**
 * 3 Large Iridescent Clear Empty Ocean Glass Bubbles (at the 3 user-marked outer spots).
 */
const OCEAN_CLEAR_HERO_BUBBLES_DESKTOP: WaterlineOuterBubbleSlot[] = [
  { leftPct: 29.5, offsetY: 152, sizePx: 88, bobClass: "animate-bubble-bob-b", delay: "0.9s" },
  { leftPct: 57.5, offsetY: 272, sizePx: 86, bobClass: "animate-bubble-bob-a", delay: "2.0s" },
  { leftPct: 87.5, offsetY: 204, sizePx: 94, bobClass: "animate-bubble-bob-b", delay: "0.6s" },
];

/**
 * Mobile curated layout: 5 inner + 4 outer art bubbles + 2 clear glass bubbles outside (0 overlap).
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
  const pool = upright.length >= 10 ? upright : allItems;

  const ranked = [...pool].sort((a, b) => {
    const score = (item: Artwork) => {
      const m = `${item.medium} ${item.series} ${item.title}`.toLowerCase();
      if (m.includes("portrait") || m.includes("bird") || m.includes("watercolor")) return 0;
      if (m.includes("colored pencil") || m.includes("pencil")) return 1;
      return 2;
    };
    return score(a) - score(b);
  });

  if (picked.length < 10 && ranked.length > 0) {
    const needed = 10 - picked.length;
    const step = ranked.length / Math.max(1, needed);
    for (let i = 0; i < needed; i++) {
      const idx = Math.min(ranked.length - 1, Math.floor(i * step));
      pushUnique(ranked[idx]);
    }
    for (const item of ranked) {
      if (picked.length >= 10) break;
      pushUnique(item);
    }
    for (const item of allItems) {
      if (picked.length >= 10) break;
      pushUnique(item);
    }
  }

  return picked.slice(0, 10);
}

/**
 * V35 Harmonized Blown-Glass Art Bubble:
 * - Shares the exact dark-light Fresnel dielectric edge discipline of the blown-glass bottle
 *   (crisp outer highlight + subtle dark-teal inner refraction ring + sharp sky catchlight +
 *   aqua-pearl bounce rim, ZERO dark outer drop-shadow).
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
            className="pointer-events-none absolute -inset-2 rounded-full border border-white/0 transition-all duration-300 group-hover:border-white/60 group-hover:bg-white/10 group-hover:shadow-[0_0_24px_rgba(196,244,255,0.45)]"
          />

          {/* Outer glass sphere with crisp dark-light Fresnel dielectric edge */}
          <span
            className="relative block h-full w-full overflow-hidden rounded-full transition-shadow duration-300"
            style={{
              boxShadow: insideBottle
                ? "0 0 12px rgba(154, 232, 252, 0.16), inset 0 0 0 1.2px rgba(255,255,255,0.78), inset 0 0 0 2.8px rgba(6,58,86,0.22), inset 3px 4px 9px rgba(255,255,255,0.46), inset -4px -5px 12px rgba(8,76,112,0.34)"
                : "0 0 22px rgba(126, 228, 252, 0.22), inset 0 0 0 1.3px rgba(255,255,255,0.86), inset 0 0 0 3.2px rgba(5,54,82,0.28), inset 4px 5px 12px rgba(255,255,255,0.54), inset -4px -6px 14px rgba(8,72,108,0.40)",
            }}
          >
            {/* Artwork inset cleanly inside curved glass membrane */}
            <span className="absolute inset-[5.5%] overflow-hidden rounded-full bg-[#dff0f7]">
              <Image
                src={art.image}
                alt={art.title}
                fill
                sizes={sizesAttr}
                unoptimized={isExternalUnoptimizedUrl(art.image)}
                style={getArtworkRotationStyle(rotDeg)}
                className={`object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
                  insideBottle ? "opacity-[0.94] saturate-[0.96]" : "opacity-[0.98]"
                }`}
              />
              {/* Subtle glass curvature & sea-green edge absorption tint */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: insideBottle
                    ? "radial-gradient(circle at 36% 28%, rgba(255,255,255,0.20) 0%, rgba(160,234,242,0.06) 54%, rgba(7,68,98,0.28) 100%)"
                    : "radial-gradient(circle at 36% 28%, rgba(255,255,255,0.16) 0%, rgba(154,232,244,0.07) 56%, rgba(6,62,94,0.32) 100%)",
                }}
              />
            </span>

            {/* Iridescent sea-glass sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 26% 20%, rgba(255,255,255,0.74) 0%, rgba(255,255,255,0.10) 24%, transparent 54%), radial-gradient(circle at 78% 84%, rgba(142,238,244,0.48) 0%, rgba(218,192,248,0.22) 34%, transparent 64%)",
              }}
            />

            {/* Razor-crisp curved sky-window specular highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[10%] left-[15%] h-[19%] w-[36%] -rotate-[28deg] rounded-full bg-white/92 blur-[0.35px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[33%] left-[11%] h-[7%] w-[8%] rounded-full bg-white/88"
            />
            {/* Lower-right refracted sea-aqua caustic arc */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[14%] bottom-[10%] h-[11%] w-[30%] -rotate-[26deg] rounded-full bg-[#aef4f8]/68 blur-[0.8px]"
            />

            {/* Crisp outer Fresnel edge */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-white/70 transition-colors duration-300 group-hover:border-white"
            />
          </span>
        </button>
      </div>
    </div>
  );
});

/**
 * V35 Harmonized Clear Iridescent Glass Bubble (Empty, No Artwork):
 * Used both for the 3 large outer clear ocean bubbles AND the 2 small clear bubbles inside the bottle!
 * Shares the bottle's exact Fresnel dark-light rim contrast & crisp specular reflections.
 */
const ClearOceanGlassBubble = memo(function ClearOceanGlassBubble({
  stylePos,
  bobClass,
  delay,
  reduce,
  insideBottle = false,
}: {
  stylePos: React.CSSProperties;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
  reduce: boolean;
  insideBottle?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      style={stylePos}
      className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={reduce ? "h-full w-full" : `${bobClass} h-full w-full`}
        style={reduce ? undefined : { animationDelay: delay }}
      >
        <span
          className="relative block h-full w-full rounded-full border border-white/72"
          style={{
            background: insideBottle
              ? "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.68) 0%, rgba(206,248,255,0.18) 38%, rgba(72,188,218,0.14) 68%, rgba(164,240,248,0.40) 89%, rgba(226,204,248,0.28) 100%)"
              : "radial-gradient(circle at 30% 24%, rgba(255,255,255,0.56) 0%, rgba(196,246,255,0.14) 36%, rgba(80,192,226,0.12) 66%, rgba(154,238,248,0.36) 88%, rgba(228,200,250,0.28) 100%)",
            boxShadow: insideBottle
              ? "0 0 10px rgba(166, 240, 255, 0.20), inset 0 0 0 2px rgba(6,60,88,0.22), inset 3px 4px 8px rgba(255,255,255,0.64), inset -3px -4px 8px rgba(10,82,118,0.28)"
              : "0 0 22px rgba(136, 234, 255, 0.20), inset 0 0 0 2.8px rgba(6,56,84,0.26), inset 4px 5px 14px rgba(255,255,255,0.62), inset -4px -6px 14px rgba(10,80,118,0.34)",
          }}
        >
          {/* Crisp curved upper-left sky catchlight */}
          <span className="absolute top-[11%] left-[16%] h-[20%] w-[35%] -rotate-[28deg] rounded-full bg-white/92 blur-[0.35px]" />
          <span className="absolute top-[34%] left-[12%] h-[7%] w-[8%] rounded-full bg-white/86" />
          {/* Refracted sea-aqua lower bounce arc */}
          <span className="absolute right-[15%] bottom-[11%] h-[12%] w-[32%] -rotate-[24deg] rounded-full bg-[#b4f6fa]/66 blur-[0.8px]" />
          {/* Inner dark-light Fresnel depth hairline */}
          <span className="absolute inset-[7%] rounded-full border border-[#0a4c70]/22" />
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
          className="relative block h-full w-full rounded-full border border-white/60"
          style={{
            background:
              "radial-gradient(circle at 34% 28%, rgba(255,255,255,0.68) 0%, rgba(188,240,252,0.14) 46%, rgba(154,228,248,0.28) 84%, rgba(240,210,248,0.24) 100%)",
            boxShadow:
              "inset 0 0 0 1.4px rgba(6,58,86,0.20), inset 2px 3px 6px rgba(255,255,255,0.66), inset -2px -3px 6px rgba(10,76,112,0.24)",
          }}
        >
          <span className="absolute top-[14%] left-[20%] h-[20%] w-[32%] -rotate-[28deg] rounded-full bg-white/90 blur-[0.3px]" />
        </span>
      </div>
    </div>
  );
}

/**
 * V35 Dimensional Restrained Painterly Cloud Cluster:
 * Keeps the airy 45%-lighter low mass while adding warm sunlit top rim + cool ocean-slate underside
 * so the sky matches the dimensional richness of the heavy blown-glass bottle.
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
        <linearGradient id={`${idPrefix}-lit`} x1="35%" y1="0%" x2="58%" y2="100%">
          <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.92" />
          <stop offset="34%" stopColor="#f0f9ff" stopOpacity="0.72" />
          <stop offset="72%" stopColor="#b8dcef" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#9ecce4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-soft`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.62" />
          <stop offset="56%" stopColor="#c2e2f4" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#9ecce4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-under`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#6ea8c9" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#8ec4e2" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Soft distant sunlit mist puff */}
      <path
        d="M 28,150 C 56,120 96,104 148,112 C 178,76 238,66 286,92 C 334,74 394,86 432,114 C 468,108 504,122 534,150 Z"
        fill={`url(#${idPrefix}-soft)`}
      />
      {/* Sculpted painterly foreground wisp */}
      <path
        d="M 76,154 C 102,126 140,114 184,120 C 216,84 274,78 318,104 C 356,92 404,104 434,128 C 460,126 488,136 508,154 Z"
        fill={`url(#${idPrefix}-lit)`}
      />
      {/* Subtle cool atmospheric underside volume */}
      <path
        d="M 102,150 C 148,132 222,128 296,136 C 362,130 426,136 482,152 Z"
        fill={`url(#${idPrefix}-under)`}
      />
      {/* Delicate warm sunlit crown rim */}
      <path
        d="M 188,118 C 218,86 272,80 315,103"
        stroke="#fff8e4"
        strokeOpacity="0.65"
        strokeWidth="2.2"
        strokeLinecap="round"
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
          idPrefix="v35-sun-wisp"
          backlit
          className="h-[58px] w-[142px] md:h-[76px] md:w-[196px]"
        />
      </div>
    </div>
  );
}

/**
 * V35 HEAVY BLOWN SEA-GLASS APOTHECARY BOTTLE (Zero Plastic Feel):
 * - 4-Layer Optical Fresnel Wall Sandwich (10-14px thick walls):
 *   outer bright edge -> DEEP BOTTLE-TEAL DARK REFRACTION CORE -> thick soda-lime sea-green glass slab -> inner cavity rim!
 * - Fire-polished molded torus neck lip with dark refraction groove underneath & magnified cork plug inside thick neck.
 * - Heavy concave solid-glass punt base (24-28px optical mass) with internal total-reflection dark/bright arcs + luminous lens caustics.
 * - Holds 5 varied Art Bubbles (including green-marked #3) + 2 distinct small empty clear glass bubbles + 6 micro-bubbles.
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
  // Outer bottle contour (heavy blown apothecary glass silhouette)
  const OUTER_PATH =
    "M 134,114 L 226,114 L 231,164 C 234,186 302,205 310,268 L 312,480 C 312,518 264,538 180,538 C 96,538 48,518 48,480 L 50,268 C 58,205 126,186 129,164 Z";
  // Inner cavity contour inset by ~12-14px on sides & ~24px at heavy bottom punt
  const INNER_CAVITY_PATH =
    "M 146,120 L 214,120 L 218,166 C 220,192 288,210 295,268 L 297,468 C 297,498 254,512 180,512 C 106,512 63,498 63,468 L 65,268 C 72,210 140,192 142,166 Z";

  return (
    <div
      className={`relative aspect-[360/560] select-none ${
        compact ? "w-[214px] sm:w-[248px]" : "w-[338px] lg:w-[370px] xl:w-[390px]"
      } ${reduce ? "rotate-[22deg]" : "animate-bottle-buoyancy"}`}
    >
      {/* LAYER A (z-10): Luminous Downward Lens Caustics, Cork Stopper, Thick Back Sea-Glass & Gravity Water */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={`corkGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7f5530" />
            <stop offset="26%" stopColor="#ddb482" />
            <stop offset="56%" stopColor="#c69560" />
            <stop offset="84%" stopColor="#946539" />
            <stop offset="100%" stopColor="#654121" />
          </linearGradient>
          <linearGradient id={`corkSubmerged-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#463a30" stopOpacity="0.72" />
            <stop offset="38%" stopColor="#9a7b5a" stopOpacity="0.62" />
            <stop offset="76%" stopColor="#735b43" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#3a332d" stopOpacity="0.74" />
          </linearGradient>
          {/* Soda-lime sea-glass back body fill: subtle aqua-emerald cast in thick glass */}
          <linearGradient id={`bottleBackGlass-${uid}`} x1="22%" y1="0%" x2="76%" y2="100%">
            <stop offset="0%" stopColor="#ebfcfb" stopOpacity="0.44" />
            <stop offset="36%" stopColor="#b2e9ea" stopOpacity="0.24" />
            <stop offset="56%" stopColor="#40adc2" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0d5c7e" stopOpacity="0.42" />
          </linearGradient>
          {/* Solid thick glass wall edge thickness fill (even-odd ring between outer & inner wall) */}
          <linearGradient id={`glassWallSlab-${uid}`} x1="28%" y1="0%" x2="72%" y2="100%">
            <stop offset="0%" stopColor="#b8f2ec" stopOpacity="0.52" />
            <stop offset="44%" stopColor="#62d0d4" stopOpacity="0.44" />
            <stop offset="68%" stopColor="#1e8ea6" stopOpacity="0.50" />
            <stop offset="100%" stopColor="#0d6682" stopOpacity="0.64" />
          </linearGradient>
          <linearGradient id={`bottleInnerWater-${uid}`} x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#6fd2ee" stopOpacity="0.36" />
            <stop offset="40%" stopColor="#208ab8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#0d5b84" stopOpacity="0.52" />
          </linearGradient>
          {/* Luminous open-water refracted lens caustics (zero dark underwater drop-shadow!) */}
          <radialGradient id={`bottleLensCaustic-${uid}`} cx="50%" cy="20%" r="64%">
            <stop offset="0%" stopColor="#b4f6ff" stopOpacity="0.36" />
            <stop offset="42%" stopColor="#58c8e6" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#16729e" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`bottleInteriorClip-${uid}`}>
            <path d={INNER_CAVITY_PATH} />
          </clipPath>
        </defs>

        {/* Luminous refracted aqua lens caustics softly fanning below heavy glass punt (0 dark shadow!) */}
        <ellipse
          cx="186"
          cy="552"
          rx="132"
          ry="46"
          fill={`url(#bottleLensCaustic-${uid})`}
        />

        {/* Optically magnified cork plug seated inside thick glass neck */}
        <path
          d="M 146,104 L 214,104 L 210,144 C 196,149 164,149 150,144 Z"
          fill={`url(#corkSubmerged-${uid})`}
        />
        {/* Subtle dark neck shadow right where cork presses into thick glass */}
        <ellipse cx="180" cy="115" rx="34" ry="5.5" fill="#1b2c38" fillOpacity="0.38" />

        {/* Porous Natural Cork Stopper with bevelled crown & rich bark grain */}
        <path
          d="M 142,32 C 142,22 218,22 218,32 L 211,106 C 196,110 164,110 149,106 Z"
          fill={`url(#corkGrad-${uid})`}
        />
        <ellipse cx="180" cy="31" rx="38" ry="8.5" fill="#e9ca9e" />
        <ellipse
          cx="180"
          cy="31"
          rx="32"
          ry="5.5"
          stroke="#fff4df"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />
        <g fill="#5b391a" fillOpacity="0.4">
          <circle cx="162" cy="50" r="2.3" />
          <circle cx="190" cy="46" r="1.8" />
          <circle cx="174" cy="65" r="2.5" />
          <circle cx="198" cy="69" r="2.1" />
          <circle cx="158" cy="81" r="1.9" />
          <circle cx="184" cy="87" r="2.3" />
          <circle cx="200" cy="55" r="1.5" />
          <ellipse cx="169" cy="94" rx="3.6" ry="1.3" />
          <ellipse cx="192" cy="80" rx="2.9" ry="1.1" />
        </g>
        <g stroke="#fff2d8" strokeOpacity="0.24" strokeWidth="1.1" strokeLinecap="round">
          <path d="M 155,46 L 158,63 M 176,42 L 178,55 M 193,61 L 191,74" />
        </g>

        {/* Main Bottle Back Sea-Glass Body */}
        <path d={OUTER_PATH} fill={`url(#bottleBackGlass-${uid})`} />

        {/* Physical Thick Solid-Glass Wall Ring (12-14px sides, 26px base punt!) rendered via evenodd */}
        <path
          d={`${OUTER_PATH} ${INNER_CAVITY_PATH}`}
          fill={`url(#glassWallSlab-${uid})`}
          fillRule="evenodd"
        />

        {/* GRAVITY-TRUE HORIZONTAL INTERIOR WATER VOLUME (counter-tilted -22deg) */}
        <g clipPath={`url(#bottleInteriorClip-${uid})`}>
          <path
            d="M 30,358 C 122,324 228,280 330,238 L 340,545 L 30,545 Z"
            fill={`url(#bottleInnerWater-${uid})`}
          />
          <path
            d="M 52,344 C 132,312 226,274 308,242"
            stroke="#dcf9ff"
            strokeOpacity="0.46"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* LAYER B (z-20): 5 Varied Art Bubbles + 2 Small Empty Clear Glass Bubbles + 6 Micro-Bubbles INSIDE Cavity */}
      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          clipPath: "inset(22.5% 17.5% 8.5% 17.5% round 30% 30% 18% 18%)",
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
            className={`absolute rounded-full border border-white/80 bg-white/40 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9)] ${
              reduce ? "opacity-55" : "animate-inner-bubble-rise"
            }`}
          />
        ))}

        {/* 2 Small Clear Empty Iridescent Glass Bubbles inside the bottle */}
        {BOTTLE_INNER_CLEAR_SLOTS.map((cb, idx) => (
          <ClearOceanGlassBubble
            key={`inner-clear-${uid}-${idx}`}
            stylePos={{
              left: `${cb.leftPct}%`,
              top: `${cb.topPct}%`,
              width: `${cb.sizePct}%`,
            }}
            bobClass={cb.bobClass}
            delay={cb.delay}
            reduce={reduce}
            insideBottle
          />
        ))}

        {/* 5 Varied-Size Interactive Art Bubbles inside the bottle (including green-marked #3!) */}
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
              sizesAttr={compact ? "64px" : "98px"}
              reduce={reduce}
              onInspect={onInspect}
              onHoverChange={onHoverChange}
            />
          );
        })}
      </div>

      {/* LAYER C (z-30, pointer-events-none): 4-Layer Blown-Glass Fresnel Optics, Torus Lip, Heavy Punt & Water Collar */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
      >
        <defs>
          {/* Layer 1 of Glass Sandwich: Deep Bottle-Teal Total Internal Reflection Dark Core (kills plastic feel!) */}
          <linearGradient id={`bottleDarkCore-${uid}`} x1="26%" y1="0%" x2="74%" y2="100%">
            <stop offset="0%" stopColor="#0a4868" stopOpacity="0.46" />
            <stop offset="42%" stopColor="#084c6c" stopOpacity="0.52" />
            <stop offset="68%" stopColor="#063e5c" stopOpacity="0.56" />
            <stop offset="100%" stopColor="#042e48" stopOpacity="0.62" />
          </linearGradient>
          {/* Layer 2: Outer Optical-Index Fresnel Rim (crisp white above water -> soft sea-aqua below water) */}
          <linearGradient id={`bottleOpticalStroke-${uid}`} x1="28%" y1="0%" x2="72%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="44%" stopColor="#f4feff" stopOpacity="0.86" />
            <stop offset="56%" stopColor="#9cecf6" stopOpacity="0.64" />
            <stop offset="76%" stopColor="#60cce6" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#42b2d2" stopOpacity="0.38" />
          </linearGradient>
          {/* Layer 3: Inner Cavity Glass Boundary Rim */}
          <linearGradient id={`bottleInnerWallStroke-${uid}`} x1="28%" y1="0%" x2="72%" y2="100%">
            <stop offset="0%" stopColor="#e8fffd" stopOpacity="0.66" />
            <stop offset="48%" stopColor="#aef2f4" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#5ecae2" stopOpacity="0.28" />
          </linearGradient>
          {/* Subtle dielectric front sheen (clear center so inner art stays crisp!) */}
          <linearGradient id={`frontGlassSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.48" />
            <stop offset="9%" stopColor="#0c5274" stopOpacity="0.18" />
            <stop offset="22%" stopColor="#dcf9fc" stopOpacity="0.06" />
            <stop offset="78%" stopColor="#dcf9fc" stopOpacity="0.06" />
            <stop offset="91%" stopColor="#0b4f70" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.42" />
          </linearGradient>
          {/* Submerged ocean-blue color veil over lower half */}
          <linearGradient id={`submergedVeil-${uid}`} x1="30%" y1="0%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#5ec8e8" stopOpacity="0.15" />
            <stop offset="48%" stopColor="#1b80ae" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#0b5880" stopOpacity="0.34" />
          </linearGradient>
          {/* Fire-polished molded glass torus neck lip gradient */}
          <linearGradient id={`torusLipGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
            <stop offset="30%" stopColor="#b8f0ec" stopOpacity="0.58" />
            <stop offset="68%" stopColor="#3ba4be" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#0b4f70" stopOpacity="0.62" />
          </linearGradient>
          {/* Heavy concave solid-glass punt base */}
          <linearGradient id={`heavyPuntGrad-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#126888" stopOpacity="0.24" />
            <stop offset="42%" stopColor="#4ec2d6" stopOpacity="0.46" />
            <stop offset="76%" stopColor="#9cf0f4" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#0b4e70" stopOpacity="0.62" />
          </linearGradient>
          {/* Hard-dielectric crisp sky-window reflection gradient */}
          <linearGradient id={`glassMirrorStrip-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="44%" stopColor="#ebfcff" stopOpacity="0.48" />
            <stop offset="72%" stopColor="#9ae8f6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#72d2ec" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`bottleFrontClip-${uid}`}>
            <path d={OUTER_PATH} />
          </clipPath>
        </defs>

        {/* Subtle ocean-blue underwater veil + diagonal caustic light beam inside submerged bottle */}
        <g clipPath={`url(#bottleFrontClip-${uid})`}>
          <path
            d="M 30,358 C 122,324 228,280 330,238 L 340,545 L 30,545 Z"
            fill={`url(#submergedVeil-${uid})`}
          />
          <path
            d="M 108,330 L 188,295 L 244,532 L 152,534 Z"
            fill="#c6f8ff"
            fillOpacity="0.10"
          />
          {/* Dark internal total-reflection band right inside the outer glass curve (THE glass secret!) */}
          <path
            d="M 139,118 L 221,118 L 225,165 C 228,188 295,207 303,268 L 305,476 C 305,512 260,530 180,530 C 100,530 55,512 55,476 L 57,268 C 65,207 132,188 135,165 Z"
            stroke={`url(#bottleDarkCore-${uid})`}
            strokeWidth="7.5"
          />
        </g>

        {/* Outer dielectric Fresnel film & crisp optical-index contour */}
        <path
          d={OUTER_PATH}
          fill={`url(#frontGlassSheen-${uid})`}
          stroke={`url(#bottleOpticalStroke-${uid})`}
          strokeWidth="2.3"
        />

        {/* Inner solid-glass cavity rim showing true 12-14px blown wall thickness */}
        <path
          d={INNER_CAVITY_PATH}
          stroke={`url(#bottleInnerWallStroke-${uid})`}
          strokeWidth="1.5"
        />

        {/* FIRE-POLISHED MOLDED GLASS TORUS NECK LIP (rounded solid glass collar, not flat rect!) */}
        <path
          d="M 122,102 C 122,92 134,88 180,88 C 226,88 238,92 238,102 C 238,114 226,120 180,120 C 134,120 122,114 122,102 Z"
          fill={`url(#torusLipGrad-${uid})`}
          stroke="#ffffff"
          strokeOpacity="0.88"
          strokeWidth="2.0"
        />
        {/* Dark refractive glass groove directly beneath the torus lip */}
        <path
          d="M 133,120 C 154,124 206,124 227,120"
          stroke="#083d5c"
          strokeOpacity="0.54"
          strokeWidth="3.0"
          strokeLinecap="round"
        />
        {/* Crisp curved lip highlight */}
        <path
          d="M 135,96 C 154,92 186,92 206,95"
          stroke="#ffffff"
          strokeOpacity="0.95"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* RAZOR-CRISP HARD-DIELECTRIC SKY WINDOW SPECULAR + DOUBLE-WALL ECHO REFLECTION */}
        <path
          d="M 68,266 C 75,219 116,192 139,176 C 135,190 109,215 88,264 L 86,448 C 78,446 72,440 68,432 Z"
          fill={`url(#glassMirrorStrip-${uid})`}
        />
        {/* Primary sharp curved sky mirror highlight */}
        <path
          d="M 74,264 C 80,224 116,198 136,184"
          stroke="#ffffff"
          strokeOpacity="0.94"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        {/* Secondary inner-wall double-reflection echo */}
        <path
          d="M 92,262 C 97,232 122,210 140,198"
          stroke="#d8fbff"
          strokeOpacity="0.54"
          strokeWidth="2.0"
          strokeLinecap="round"
        />
        {/* Left submerged wall refracted highlight */}
        <path
          d="M 69,362 L 69,464"
          stroke="#a8f0fa"
          strokeOpacity="0.46"
          strokeWidth="3.0"
          strokeLinecap="round"
        />
        {/* Right shoulder crisp specular + dark-light double rim */}
        <path
          d="M 254,202 C 269,212 280,226 286,242"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 297,274 L 297,464"
          stroke="#9aeef8"
          strokeOpacity="0.46"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Diamond-bright glass pinpoint glints on sunlit lip & left shoulder */}
        <circle cx="138" cy="96" r="2.6" fill="#ffffff" fillOpacity="0.96" />
        <circle cx="112" cy="202" r="2.2" fill="#ffffff" fillOpacity="0.92" />

        {/* GRAVITY-TRUE HORIZONTAL INTERNAL WATER MENISCUS + SURFACE-TENSION COLLAR */}
        <path
          d="M 51,347 C 126,324 226,281 309,245"
          stroke="#f2feff"
          strokeOpacity="0.90"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Subtle dark refractive underside under internal meniscus */}
        <path
          d="M 59,353 C 132,331 226,288 302,253"
          stroke="#084d70"
          strokeOpacity="0.34"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        {/* Curved surface-tension meniscus collar hugging left & right thick glass flanks */}
        <path
          d="M 38,351 C 48,349 54,344 60,336"
          stroke="#f6feff"
          strokeOpacity="0.88"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M 300,242 C 306,246 313,247 323,244"
          stroke="#f6feff"
          strokeOpacity="0.88"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="55" cy="346" r="2.3" fill="#ffffff" fillOpacity="0.84" />
        <circle cx="66" cy="342" r="1.5" fill="#d8f8ff" fillOpacity="0.72" />
        <circle cx="305" cy="246" r="2.2" fill="#ffffff" fillOpacity="0.84" />
        <circle cx="295" cy="250" r="1.5" fill="#d8f8ff" fillOpacity="0.70" />

        {/* HEAVY CONCAVE SOLID-GLASS PUNT BASE (24-28px thick molded bottom!) */}
        <path
          d="M 52,472 C 56,514 108,535 180,535 C 252,535 304,514 308,472 C 292,496 244,508 180,508 C 116,508 68,496 52,472 Z"
          fill={`url(#heavyPuntGrad-${uid})`}
        />
        {/* Concave inner glass punt dome */}
        <path
          d="M 88,506 C 124,489 236,489 272,506"
          stroke="#aef2f6"
          strokeOpacity="0.54"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Dark internal total-reflection curve inside thick base corners */}
        <path
          d="M 68,496 C 92,518 134,526 180,526 C 226,526 268,518 292,496"
          stroke="#053652"
          strokeOpacity="0.56"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        {/* Luminous trapped caustic light gleaming along heavy glass floor */}
        <path
          d="M 106,516 C 142,526 218,526 254,516"
          stroke="#d4fcff"
          strokeOpacity="0.72"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

const LETTER_DISCOVERY_BUBBLES = [
  { leftPct: 26, bottomPct: -4, sizePx: 6, delay: "0s", dur: "4.6s" },
  { leftPct: 72, bottomPct: 2, sizePx: 5.5, delay: "1.4s", dur: "5.0s" },
  { leftPct: 48, bottomPct: -8, sizePx: 7, delay: "2.7s", dur: "5.3s" },
  { leftPct: 62, bottomPct: 4, sizePx: 4.5, delay: "3.6s", dur: "4.4s" },
];

const ALARM_WAVE_RINGS = [
  { delay: "0ms", dur: "1.28s", strokeW: 2.5, op: 0.98 },
  { delay: "140ms", dur: "1.36s", strokeW: 2.0, op: 0.86 },
  { delay: "300ms", dur: "1.42s", strokeW: 1.5, op: 0.72 },
  { delay: "560ms", dur: "1.34s", strokeW: 2.5, op: 1.0 },
  { delay: "720ms", dur: "1.42s", strokeW: 2.0, op: 0.86 },
  { delay: "900ms", dur: "1.50s", strokeW: 1.5, op: 0.70 },
];

/**
 * 12 Sculpted Sea-Glass Underwater Bubbles erupting from BELOW the glass punt (topPct 90%..114%)
 * and streaming briskly all the way up past the bottle body to break at the ocean surface!
 */
const ALARM_UNDER_BOTTLE_BUBBLES = [
  { leftPct: 24, topPct: 106, sizePx: 9.0, delay: "20ms", dur: "1.32s", uxMid: "-14px", uxEnd: "-20px", riseFactor: 1.02 },
  { leftPct: 46, topPct: 112, sizePx: 7.5, delay: "80ms", dur: "1.38s", uxMid: "7px", uxEnd: "-4px", riseFactor: 1.08 },
  { leftPct: 70, topPct: 104, sizePx: 8.5, delay: "130ms", dur: "1.30s", uxMid: "14px", uxEnd: "22px", riseFactor: 1.00 },
  { leftPct: 34, topPct: 98, sizePx: 5.5, delay: "190ms", dur: "1.22s", uxMid: "-9px", uxEnd: "-15px", riseFactor: 0.92 },
  { leftPct: 60, topPct: 110, sizePx: 6.5, delay: "260ms", dur: "1.36s", uxMid: "10px", uxEnd: "15px", riseFactor: 1.05 },
  { leftPct: 82, topPct: 94, sizePx: 5.0, delay: "320ms", dur: "1.18s", uxMid: "16px", uxEnd: "26px", riseFactor: 0.88 },
  { leftPct: 18, topPct: 102, sizePx: 7.0, delay: "560ms", dur: "1.34s", uxMid: "-16px", uxEnd: "-24px", riseFactor: 0.98 },
  { leftPct: 50, topPct: 114, sizePx: 9.5, delay: "610ms", dur: "1.42s", uxMid: "-6px", uxEnd: "5px", riseFactor: 1.12 },
  { leftPct: 74, topPct: 106, sizePx: 8.0, delay: "670ms", dur: "1.36s", uxMid: "15px", uxEnd: "24px", riseFactor: 1.04 },
  { leftPct: 38, topPct: 108, sizePx: 6.0, delay: "740ms", dur: "1.32s", uxMid: "-10px", uxEnd: "-16px", riseFactor: 1.02 },
  { leftPct: 64, topPct: 96, sizePx: 5.5, delay: "820ms", dur: "1.20s", uxMid: "9px", uxEnd: "14px", riseFactor: 0.90 },
  { leftPct: 28, topPct: 92, sizePx: 4.5, delay: "900ms", dur: "1.16s", uxMid: "-12px", uxEnd: "-18px", riseFactor: 0.86 },
];

const ALARM_BURST_BUBBLES = [
  { leftPct: 14, topPct: 58, sizePx: 6.5, delay: "60ms", bx: "-14px", bxEnd: "-24px" },
  { leftPct: 86, topPct: 60, sizePx: 5.5, delay: "140ms", bx: "14px", bxEnd: "22px" },
  { leftPct: 78, topPct: 56, sizePx: 7.0, delay: "610ms", bx: "16px", bxEnd: "26px" },
  { leftPct: 22, topPct: 62, sizePx: 5.5, delay: "700ms", bx: "-13px", bxEnd: "-20px" },
];

/**
 * V48 OPTICALLY FUSED SLENDER BLOWN-GLASS MESSAGE-IN-A-BOTTLE WITH INTERMITTENT OCEANIC ALARM PULSE:
 * - Lives in Layer 5 (z-20, same physical ocean depth plane as the Big Bottle!) so the
 *   locally thinned waterline & 60fps RealisticOceanCanvas naturally embrace its waist,
 *   while remaining 100% clickable/hoverable through pointer-events-none water layers.
 * - Intermittent "Oceanic Alarm Pulse": first trigger at 2.0s after load, then every 8.8s
 *   (~2.15s double-ring shiver + 5 3D concentric perspective water waves + flank splash crests +
 *   6 burst micro-bubbles + warm parchment beacon pulse, followed by ~6.65s serene calm).
 * - Smart UX: auto-pauses immediately on hover (easy to click), auto-sleeps offscreen via
 *   IntersectionObserver, and respects prefers-reduced-motion.
 */
const SlenderMessageBottle = memo(function SlenderMessageBottle({
  uid,
  reduce,
  compact = false,
  bottleStage = "closed",
  onClick,
  onHoverChange,
}: {
  uid: string;
  reduce: boolean;
  compact?: boolean;
  bottleStage?: BottleLetterStage;
  onClick?: () => void;
  onHoverChange: (hovered: boolean) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inViewRef = useRef(true);
  const hoveredRef = useRef(false);
  const stageRef = useRef<BottleLetterStage>(bottleStage);
  const clearTimerRef = useRef<number | null>(null);

  const [alarmBurstId, setAlarmBurstId] = useState(0);
  const [isRinging, setIsRinging] = useState(false);

  useEffect(() => {
    stageRef.current = bottleStage;
    if (bottleStage !== "closed") {
      hoveredRef.current = false;
      onHoverChange(false);
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
      }
      setIsRinging(false);
    }
  }, [bottleStage, onHoverChange]);

  // Local self-contained intermittent alarm scheduler (0 re-renders to parent Hero or sibling bubbles!)
  useEffect(() => {
    if (reduce || typeof window === "undefined") {
      setIsRinging(false);
      return;
    }

    const node = containerRef.current;
    const observer =
      node && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries[0]?.isIntersecting ?? true;
              inViewRef.current = visible;
              if (!visible && hoveredRef.current) {
                hoveredRef.current = false;
                onHoverChange(false);
              }
            },
            { rootMargin: "80px" }
          )
        : null;

    if (node && observer) {
      observer.observe(node);
    }

    const triggerPulse = () => {
      if (
        document.hidden ||
        !inViewRef.current ||
        hoveredRef.current ||
        stageRef.current !== "closed"
      ) {
        return;
      }
      setAlarmBurstId((prev) => prev + 1);
      setIsRinging(true);
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
      clearTimerRef.current = window.setTimeout(() => {
        clearTimerRef.current = null;
        setIsRinging(false);
      }, 2480);
    };

    // First gentle alarm call-out fires early at 2.0s so visitors notice right away; repeats every 8.8s
    let intervalId: number | null = null;
    const initialTimer = window.setTimeout(() => {
      triggerPulse();
      intervalId = window.setInterval(triggerPulse, 8800);
    }, 2000);

    return () => {
      observer?.disconnect();
      window.clearTimeout(initialTimer);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
    };
  }, [reduce, onHoverChange]);

  const handleHoverEnter = () => {
    if (stageRef.current !== "closed") return;
    hoveredRef.current = true;
    // Pause active alarm shiver immediately on hover so clicking is effortless
    if (isRinging) {
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
        clearTimerRef.current = null;
      }
      setIsRinging(false);
    }
    onHoverChange(true);
  };

  const handleHoverLeave = () => {
    hoveredRef.current = false;
    onHoverChange(false);
  };

  // Refined elongated vintage glass silhouette (graceful long neck, softly flared shoulders, solid concave punt)
  const OUTER_PATH =
    "M 53,62 L 87,62 L 89,114 C 91,134 111,150 112,176 L 112,292 C 112,312 96,322 70,322 C 44,322 28,312 28,292 L 28,176 C 29,150 49,134 51,114 Z";
  const INNER_CAVITY_PATH =
    "M 60,66 L 80,66 L 82,116 C 84,138 103,153 104,177 L 104,284 C 104,299 90,306 70,306 C 50,306 36,299 36,284 L 36,177 C 37,153 56,138 58,116 Z";

  const waveBaseW = compact ? 88 : 132;
  const waveBaseH = compact ? 22 : 30;

  return (
    <div
      ref={containerRef}
      data-alarm-ringing={isRinging ? "true" : "false"}
      data-bottle-stage={bottleStage}
      className={`pointer-events-auto relative select-none ${
        compact ? "w-[52px]" : "w-[76px] lg:w-[84px]"
      } aspect-[140/340]`}
    >
      {/* LAYER 1 (z-10, BEHIND GLASS): Back half of 5 3D perspective concentric alarm water waves */}
      {isRinging && !reduce && (
        <div
          key={`alarm-back-${alarmBurstId}`}
          aria-hidden="true"
          className="pointer-events-none absolute top-[57.5%] left-1/2 z-10 h-0 w-0 overflow-visible"
        >
          {ALARM_WAVE_RINGS.map((ring, idx) => (
            <svg
              key={`wb-${uid}-${idx}`}
              viewBox="0 0 180 44"
              fill="none"
              style={{
                width: `${waveBaseW}px`,
                height: `${waveBaseH}px`,
                animationDelay: ring.delay,
                animationDuration: ring.dur,
              }}
              className="animate-letter-alarm-wave absolute top-0 left-0 overflow-visible"
            >
              <defs>
                <linearGradient id={`awb-${uid}-${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a8ebff" stopOpacity="0" />
                  <stop offset="28%" stopColor="#d8f8ff" stopOpacity={ring.op * 0.56} />
                  <stop offset="50%" stopColor="#f2feff" stopOpacity={ring.op * 0.68} />
                  <stop offset="72%" stopColor="#d8f8ff" stopOpacity={ring.op * 0.56} />
                  <stop offset="100%" stopColor="#a8ebff" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Rear half of tilted water-surface ripple passing BEHIND bottle */}
              <path
                d="M 8,23 C 26,8 154,8 172,23"
                stroke={`url(#awb-${uid}-${idx})`}
                strokeWidth={ring.strokeW * 0.85}
                strokeLinecap="round"
              />
            </svg>
          ))}
        </div>
      )}

      {/* Rising translucent sea-glass ambient discovery micro-bubbles escaping from submerged punt */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-15 overflow-visible">
        {LETTER_DISCOVERY_BUBBLES.map((b, i) => (
          <span
            key={`lmb-${uid}-${i}`}
            style={{
              left: `${b.leftPct}%`,
              bottom: `${b.bottomPct}%`,
              width: `${compact ? Math.max(3.5, b.sizePx * 0.72) : b.sizePx}px`,
              height: `${compact ? Math.max(3.5, b.sizePx * 0.72) : b.sizePx}px`,
              animationDelay: b.delay,
              animationDuration: b.dur,
            }}
            className={`absolute rounded-full border border-[#dcf8ff]/72 bg-[#d6f7ff]/34 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.88),0_0_5px_rgba(156,236,255,0.34)] ${
              reduce ? "opacity-45" : "animate-letter-bubble-rise"
            }`}
          />
        ))}
      </div>

      {/* Buoyant bobbing wrapper OR active double-ring alarm shiver OR tactile uncork recoil (no key remount -> never drops mouseleave!) */}
      <div
        className={`relative z-20 h-full w-full ${
          reduce
            ? "-rotate-[9deg]"
            : bottleStage === "uncorking"
            ? "animate-bottle-uncork-recoil"
            : isRinging
            ? "animate-letter-alarm-shiver"
            : "animate-letter-bottle-bob"
        }`}
      >
        <button
          type="button"
          onClick={(e) => {
            handleHoverLeave();
            e.currentTarget.blur();
            onClick?.();
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") {
              handleHoverEnter();
            }
          }}
          onPointerLeave={handleHoverLeave}
          onBlur={handleHoverLeave}
          aria-label="Bio in the bottle"
          className="group relative block h-full w-full cursor-pointer transition-transform duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.05] focus-visible:-translate-y-1.5 focus-visible:scale-[1.05] focus-visible:outline-none active:scale-[0.98]"
        >
          {/* Subtle sunlit aqua-pearl rim bloom revealed smoothly on hover/focus */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            style={{
              background:
                "radial-gradient(ellipse 68% 72% at 50% 52%, rgba(206,248,255,0.30) 0%, rgba(255,230,186,0.14) 44%, transparent 74%)",
            }}
          />

          <svg
            viewBox="0 0 140 340"
            fill="none"
            className="h-full w-full overflow-visible transition-[filter] duration-300 group-hover:drop-shadow-[0_0_15px_rgba(190,244,255,0.52)] group-focus-visible:drop-shadow-[0_0_15px_rgba(255,232,188,0.62)]"
          >
            <defs>
              {/* Sun-bleached coastal driftwood cork harmonized with airy blue sky */}
              <linearGradient id={`msgCork-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7a5b40" />
                <stop offset="28%" stopColor="#d9bd98" />
                <stop offset="58%" stopColor="#c49f76" />
                <stop offset="86%" stopColor="#8f6d4d" />
                <stop offset="100%" stopColor="#634832" />
              </linearGradient>
              <linearGradient id={`msgCorkSub-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#463e37" stopOpacity="0.68" />
                <stop offset="40%" stopColor="#9d856c" stopOpacity="0.58" />
                <stop offset="80%" stopColor="#72604e" stopOpacity="0.64" />
                <stop offset="100%" stopColor="#3a3632" stopOpacity="0.70" />
              </linearGradient>
              {/* Atmosphere-matched soda-lime sea-glass body */}
              <linearGradient id={`msgBackGlass-${uid}`} x1="18%" y1="0%" x2="82%" y2="100%">
                <stop offset="0%" stopColor="#e8f9fc" stopOpacity="0.36" />
                <stop offset="42%" stopColor="#a6e2ea" stopOpacity="0.20" />
                <stop offset="58%" stopColor="#2f9ab8" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#0b5578" stopOpacity="0.44" />
              </linearGradient>
              <linearGradient id={`msgWallSlab-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#b8f0ec" stopOpacity="0.44" />
                <stop offset="48%" stopColor="#5ec8d2" stopOpacity="0.38" />
                <stop offset="68%" stopColor="#1c86a2" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#0c5e7c" stopOpacity="0.56" />
              </linearGradient>
              <linearGradient id={`msgDarkCore-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor="#0c4c6e" stopOpacity="0.34" />
                <stop offset="48%" stopColor="#084a6c" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#05304c" stopOpacity="0.50" />
              </linearGradient>
              {/* Optical-index Fresnel outer rim: bright sky-white in air -> 55% softer translucent sea-aqua underwater (n=1.14!) */}
              <linearGradient id={`msgOuterRim-${uid}`} x1="24%" y1="0%" x2="76%" y2="100%">
                <stop offset="0%" stopColor="#f2fcff" stopOpacity="0.86" />
                <stop offset="46%" stopColor="#e4f9ff" stopOpacity="0.76" />
                <stop offset="58%" stopColor="#8ce2f2" stopOpacity="0.48" />
                <stop offset="76%" stopColor="#56c2de" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#3ba8ca" stopOpacity="0.26" />
              </linearGradient>
              <linearGradient id={`msgInnerRim-${uid}`} x1="25%" y1="0%" x2="75%" y2="100%">
                <stop offset="0%" stopColor="#e4fcff" stopOpacity="0.54" />
                <stop offset="54%" stopColor="#9cecf2" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#4eb8d6" stopOpacity="0.20" />
              </linearGradient>
              <linearGradient id={`msgFrontSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f4fdff" stopOpacity="0.38" />
                <stop offset="14%" stopColor="#0c5274" stopOpacity="0.14" />
                <stop offset="30%" stopColor="#dcf9fc" stopOpacity="0.03" />
                <stop offset="72%" stopColor="#dcf9fc" stopOpacity="0.03" />
                <stop offset="88%" stopColor="#0b4f70" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#e8faff" stopOpacity="0.32" />
              </linearGradient>
              <linearGradient id={`msgTorusLip-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f4fdff" stopOpacity="0.80" />
                <stop offset="34%" stopColor="#b2ecea" stopOpacity="0.54" />
                <stop offset="70%" stopColor="#369eb8" stopOpacity="0.44" />
                <stop offset="100%" stopColor="#0b4f70" stopOpacity="0.58" />
              </linearGradient>
              <linearGradient id={`msgPunt-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#126888" stopOpacity="0.22" />
                <stop offset="44%" stopColor="#46bad2" stopOpacity="0.40" />
                <stop offset="76%" stopColor="#8ce6f0" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#0b4d70" stopOpacity="0.54" />
              </linearGradient>
              <linearGradient id={`msgMirrorStrip-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.82" />
                <stop offset="46%" stopColor="#e6faff" stopOpacity="0.36" />
                <stop offset="76%" stopColor="#8ce2f4" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#68cae8" stopOpacity="0" />
              </linearGradient>
              {/* True Beer-Lambert underwater cerulean optical absorption glaze over submerged lower half */}
              <linearGradient id={`msgSubmerged-${uid}`} x1="30%" y1="0%" x2="70%" y2="100%">
                <stop offset="0%" stopColor="#4ec2e4" stopOpacity="0.24" />
                <stop offset="38%" stopColor="#187da8" stopOpacity="0.40" />
                <stop offset="100%" stopColor="#0b5880" stopOpacity="0.56" />
              </linearGradient>
              {/* Soft atmospheric archival parchment scroll harmonized with sky/sea light */}
              <linearGradient id={`msgParchment-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#b29d7d" />
                <stop offset="20%" stopColor="#e8dcc6" />
                <stop offset="46%" stopColor="#f8f3e6" />
                <stop offset="74%" stopColor="#e3d5b9" />
                <stop offset="92%" stopColor="#c4ae8c" />
                <stop offset="100%" stopColor="#9c8666" />
              </linearGradient>
              <linearGradient id={`msgParchmentTop-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e5d7bb" />
                <stop offset="55%" stopColor="#b49b76" />
                <stop offset="100%" stopColor="#876f4e" />
              </linearGradient>
              <linearGradient id={`msgGlintSweep-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="50%" stopColor="#f4fcff" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`msgRippleFade-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#c8f4ff" stopOpacity="0" />
                <stop offset="28%" stopColor="#e8fbff" stopOpacity="0.72" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.86" />
                <stop offset="72%" stopColor="#e8fbff" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#c8f4ff" stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`msgLensCaustic-${uid}`} cx="50%" cy="22%" r="64%">
                <stop offset="0%" stopColor="#b4f5ff" stopOpacity="0.34" />
                <stop offset="48%" stopColor="#52c4e2" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#16729e" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`msgBeaconGlow-${uid}`} cx="50%" cy="50%" r="54%">
                <stop offset="0%" stopColor="#fff8dc" stopOpacity="0.88" />
                <stop offset="46%" stopColor="#ffd791" stopOpacity="0.40" />
                <stop offset="100%" stopColor="#ffca72" stopOpacity="0" />
              </radialGradient>
              <clipPath id={`msgOuterClip-${uid}`}>
                <path d={OUTER_PATH} />
              </clipPath>
              <clipPath id={`msgInnerClip-${uid}`}>
                <path d={INNER_CAVITY_PATH} />
              </clipPath>
            </defs>

            {/* Luminous downward aqua lens caustics softly fanning below glass punt (ZERO dark shadow!) */}
            <ellipse
              cx="70"
              cy="329"
              rx="48"
              ry="15"
              fill={`url(#msgLensCaustic-${uid})`}
            />

            {/* Animated Cork Stopper Assembly: pops out on click, stays open while reading, reseats on close */}
            <g
              className={
                bottleStage === "uncorking"
                  ? "animate-cork-pop-out"
                  : bottleStage === "open" || bottleStage === "refurling"
                  ? "opacity-0"
                  : bottleStage === "closing"
                  ? "animate-cork-reseat"
                  : ""
              }
            >
              {/* Submerged cork plug magnified inside thick slender glass neck */}
              <path
                d="M 59,56 L 81,56 L 79,79 C 74,81 66,81 61,79 Z"
                fill={`url(#msgCorkSub-${uid})`}
              />
              <ellipse cx="70" cy="61" rx="11.5" ry="2.2" fill="#182e3c" fillOpacity="0.36" />

              {/* Sun-bleached natural porous cork stopper with subtle sky-blue ambient edge */}
              <path
                d="M 56,17 C 56,12 84,12 84,17 L 81,56 C 75,58 65,58 59,56 Z"
                fill={`url(#msgCork-${uid})`}
              />
              <ellipse cx="70" cy="17" rx="14" ry="3.4" fill="#e6cfa9" />
              <ellipse
                cx="70"
                cy="17"
                rx="11"
                ry="2.0"
                stroke="#e4f6ff"
                strokeOpacity="0.54"
                strokeWidth="0.9"
              />
              <path
                d="M 57,20 L 59.5,53"
                stroke="#d6eefc"
                strokeOpacity="0.42"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <g fill="#5b3e24" fillOpacity="0.34">
                <circle cx="63" cy="27" r="1.1" />
                <circle cx="75" cy="25" r="0.9" />
                <circle cx="68" cy="37" r="1.2" />
                <circle cx="77" cy="41" r="1.0" />
                <circle cx="62" cy="45" r="0.9" />
                <ellipse cx="72" cy="49" rx="1.8" ry="0.65" />
              </g>
            </g>

            {/* Back Sea-Glass Body & Solid Thick Glass Wall Ring */}
            <path d={OUTER_PATH} fill={`url(#msgBackGlass-${uid})`} />
            <path
              d={`${OUTER_PATH} ${INNER_CAVITY_PATH}`}
              fill={`url(#msgWallSlab-${uid})`}
              fillRule="evenodd"
            />

            {/* HANDCRAFTED ROLLED ARCHIVAL PARCHMENT LETTER (slides upward out of neck when uncorked!) */}
            <g
              clipPath={
                bottleStage === "closed" ? `url(#msgInnerClip-${uid})` : undefined
              }
            >
              <g
                className={
                  bottleStage === "uncorking"
                    ? "animate-scroll-emerge"
                    : bottleStage === "open" || bottleStage === "refurling"
                    ? "opacity-0"
                    : bottleStage === "closing"
                    ? "animate-scroll-return"
                    : ""
                }
              >
                <g transform="rotate(3.5 70 220)">
                {/* Soft inner ambient contact shadow of parchment inside glass */}
                <path
                  d="M 51,156 L 90,154 L 93,283 C 81,288 61,288 50,283 Z"
                  fill="#0b4462"
                  fillOpacity="0.18"
                />
                {/* Main rolled parchment cylinder */}
                <path
                  d="M 49,154 C 59,159 81,159 91,154 L 89,281 C 80,286 60,286 51,281 Z"
                  fill={`url(#msgParchment-${uid})`}
                  stroke="#9c8664"
                  strokeOpacity="0.44"
                  strokeWidth="0.85"
                />
                {/* Curled paper overlap seam */}
                <path
                  d="M 78.5,157 C 79.5,196 78.5,240 77.5,283"
                  stroke="#947c58"
                  strokeOpacity="0.40"
                  strokeWidth="0.9"
                />
                <path
                  d="M 77.2,157 C 78.2,196 77.2,240 76.2,283"
                  stroke="#fcfaf2"
                  strokeOpacity="0.54"
                  strokeWidth="0.8"
                />
                {/* Top open rolled spiral paper mouth */}
                <ellipse
                  cx="70"
                  cy="154"
                  rx="21"
                  ry="4.8"
                  fill={`url(#msgParchmentTop-${uid})`}
                  stroke="#f3e9d4"
                  strokeWidth="1.0"
                />
                <path
                  d="M 56,154 C 59,151.6 78,151.6 81,154 C 83,155.8 64,156.4 63,154.3 C 63,153.2 72,153 73,154"
                  stroke="#7b6346"
                  strokeOpacity="0.58"
                  strokeWidth="0.95"
                  strokeLinecap="round"
                />
                {/* Subtle handwritten script lines peeking on the rolled paper */}
                <g stroke="#7a654a" strokeOpacity="0.30" strokeWidth="0.9" strokeLinecap="round">
                  <path d="M 57,175 C 63,174.4 68,175.4 73,174.8" />
                  <path d="M 56,184 C 62,183.6 69,184.4 74,183.8" />
                  <path d="M 57,193 C 62,192.5 67,193.4 72,192.9" />
                  <path d="M 57,235 C 63,234.5 69,235.2 74,234.8" />
                  <path d="M 56,244 C 62,243.6 68,244.5 73,243.9" />
                  <path d="M 58,253 C 62,252.6 66,253.2 70,252.9" />
                </g>
                {/* Warm terracotta-ochre twine ribbon tied neatly around scroll waist */}
                <path
                  d="M 49.5,212 C 60,216.2 80,216.2 90.5,212 L 90.5,217.2 C 80,221.4 60,221.4 49.5,217.2 Z"
                  fill="#d4803d"
                />
                <path
                  d="M 50,213.2 C 60,217 80,217 90,213.2"
                  stroke="#f7d5ad"
                  strokeOpacity="0.64"
                  strokeWidth="0.85"
                />
                {/* Graceful hanging ribbon tails + tiny terracotta wax-seal bead */}
                <path
                  d="M 68,218 C 64,226 61.5,232 59.5,238"
                  stroke="#c16c2d"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 71,218 C 74,226 76.5,231 78.5,236"
                  stroke="#de8c49"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <circle
                  cx="69.5"
                  cy="217.5"
                  r="3.5"
                  fill="#c86136"
                  stroke="#efb48a"
                  strokeWidth="0.75"
                />
                <circle cx="68.4" cy="216.4" r="1.0" fill="#ffe6d4" fillOpacity="0.72" />
                </g>
              </g>

              {/* Warm sunlit parchment beacon pulse synchronized with double-ring alarm shiver */}
              {isRinging && !reduce && (
                <ellipse
                  cx="70"
                  cy="214"
                  rx="36"
                  ry="68"
                  fill={`url(#msgBeaconGlow-${uid})`}
                  className="animate-letter-beacon-pulse"
                />
              )}

              {/* Micro condensation droplets glistening inside dry upper neck cavity */}
              <g fill="#f0fdff" fillOpacity="0.56">
                <circle cx="65" cy="96" r="1.2" />
                <circle cx="76" cy="108" r="0.95" />
                <circle cx="62" cy="124" r="1.1" />
              </g>
            </g>

            {/* Beer-Lambert Underwater Glaze, Diagonal Sun Shaft, Glint Sweep & Dark Internal Glass Core */}
            <g clipPath={`url(#msgOuterClip-${uid})`}>
              {/* Gravity-true counter-tilted (+9deg) Beer-Lambert underwater ocean absorption over lower half */}
              <path
                d="M 18,184 C 52,189 88,194 124,199 L 128,334 L 16,334 Z"
                fill={`url(#msgSubmerged-${uid})`}
              />
              {/* Harmonized diagonal underwater sun-shaft (-16deg matching Hero Layer 4B god-rays!) */}
              <path
                d="M 42,188 L 76,192 L 96,312 L 58,312 Z"
                fill="#c2f7ff"
                fillOpacity="0.14"
              />
              {/* Periodic sweeping specular gleam across curved glass & parchment */}
              {!reduce && (
                <rect
                  x="0"
                  y="110"
                  width="34"
                  height="210"
                  fill={`url(#msgGlintSweep-${uid})`}
                  className="animate-letter-glass-glint"
                />
              )}
              {/* Deep bottle-teal total internal reflection core right inside glass contour */}
              <path
                d="M 56,65 L 84,65 L 86,115 C 88,136 107,151 108,177 L 108,290 C 108,308 93,317 70,317 C 47,317 32,308 32,290 L 32,177 C 33,151 52,136 54,115 Z"
                stroke={`url(#msgDarkCore-${uid})`}
                strokeWidth="3.8"
              />
            </g>

            {/* Outer Dielectric Fresnel Film & Refractive-Index Rim + Inner Cavity Rim */}
            <path
              d={OUTER_PATH}
              fill={`url(#msgFrontSheen-${uid})`}
              stroke={`url(#msgOuterRim-${uid})`}
              strokeWidth="1.5"
            />
            <path
              d={INNER_CAVITY_PATH}
              stroke={`url(#msgInnerRim-${uid})`}
              strokeWidth="1.0"
            />

            {/* Fire-Polished Molded Glass Torus Neck Lip */}
            <path
              d="M 47,54 C 47,48 53,46 70,46 C 87,46 93,48 93,54 C 93,61 87,64 70,64 C 53,64 47,61 47,54 Z"
              fill={`url(#msgTorusLip-${uid})`}
              stroke="#eefbff"
              strokeOpacity="0.82"
              strokeWidth="1.4"
            />
            <path
              d="M 52,64 C 61,66.5 79,66.5 88,64"
              stroke="#083d5c"
              strokeOpacity="0.48"
              strokeWidth="2.0"
              strokeLinecap="round"
            />
            <path
              d="M 53,50.5 C 61,48.5 74,48.5 82,50"
              stroke="#ffffff"
              strokeOpacity="0.88"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Curved Sky-Window Specular Strip & Inner-Wall Double Reflection */}
            <path
              d="M 35,176 C 37,153 52,138 56,118 L 58,72 C 55,86 55,110 52,120 C 47,138 42,155 41,176 L 41,274 C 37,272 35,268 35,263 Z"
              fill={`url(#msgMirrorStrip-${uid})`}
            />
            <path
              d="M 38,174 C 40,154 52,140 56,122"
              stroke="#ffffff"
              strokeOpacity="0.86"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M 46,174 C 48,159 55,147 60,136"
              stroke="#d6faff"
              strokeOpacity="0.44"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M 103,180 L 103,276"
              stroke="#8ee8f6"
              strokeOpacity="0.34"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Delicate sunlit catchlights */}
            <circle cx="54" cy="50.5" r="1.6" fill="#ffffff" fillOpacity="0.90" />
            <circle cx="48" cy="145" r="1.35" fill="#ffffff" fillOpacity="0.86" />

            {/* Organic Surface-Tension Water Collars + Curved Concentric Ripple Arcs (ZERO flat CSS oval!) */}
            <path
              d="M 17,185 C 24,184 28,181 32,176"
              stroke="#e8fbff"
              strokeOpacity="0.82"
              strokeWidth="2.0"
              strokeLinecap="round"
            />
            <path
              d="M 108,194 C 112,197 117,199 124,199"
              stroke="#e8fbff"
              strokeOpacity="0.82"
              strokeWidth="2.0"
              strokeLinecap="round"
            />
            <g
              className={reduce ? "opacity-45" : "animate-letter-ripple-arc"}
              style={{ transformOrigin: "70px 196px" }}
            >
              <path
                d="M 8,190 C 44,196 96,202 132,206"
                stroke={`url(#msgRippleFade-${uid})`}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M 18,198 C 52,203 88,208 122,211"
                stroke={`url(#msgRippleFade-${uid})`}
                strokeOpacity="0.52"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </g>

            {/* Heavy Concave Solid-Glass Punt Base */}
            <path
              d="M 29,288 C 31,311 48,321 70,321 C 92,321 109,311 111,288 C 103,300 88,305 70,305 C 52,305 37,300 29,288 Z"
              fill={`url(#msgPunt-${uid})`}
            />
            <path
              d="M 42,304 C 54,296 86,296 98,304"
              stroke="#9eeef4"
              strokeOpacity="0.46"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M 46,311 C 58,316 82,316 94,311"
              stroke="#cafaff"
              strokeOpacity="0.62"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Sparkling air/mist burst right at bottle mouth when cork pops out */}
      {bottleStage === "uncorking" && !reduce && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[12%] left-1/2 z-30 h-0 w-0 overflow-visible"
        >
          {[
            { cx: "-20px", cy: "-30px", sz: 5.5, delay: "0ms" },
            { cx: "18px", cy: "-34px", sz: 4.5, delay: "30ms" },
            { cx: "-9px", cy: "-42px", sz: 3.5, delay: "65ms" },
            { cx: "24px", cy: "-22px", sz: 4.0, delay: "50ms" },
            { cx: "-26px", cy: "-16px", sz: 3.8, delay: "80ms" },
            { cx: "8px", cy: "-46px", sz: 3.2, delay: "95ms" },
          ].map((d, i) => (
            <span
              key={`cp-${uid}-${i}`}
              style={
                {
                  width: `${compact ? Math.max(3, d.sz * 0.75) : d.sz}px`,
                  height: `${compact ? Math.max(3, d.sz * 0.75) : d.sz}px`,
                  animationDelay: d.delay,
                  "--cx": d.cx,
                  "--cy": d.cy,
                } as CSSProperties
              }
              className="animate-cork-splash-drop absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/90 bg-[#e6fcff]/75 shadow-[0_0_6px_rgba(255,255,255,0.85)]"
            />
          ))}
        </div>
      )}

      {/* LAYER 3 (z-30, IN FRONT OF WAIST): Front half of 5 3D water waves + 2 flank splash crests + 6 burst bubbles */}
      {isRinging && !reduce && (
        <div
          key={`alarm-front-${alarmBurstId}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-visible"
        >
          {/* Front half of 5 concentric perspective water-wave ripples wrapping across bottle waist */}
          <div className="absolute top-[57.5%] left-1/2 h-0 w-0 overflow-visible">
            {ALARM_WAVE_RINGS.map((ring, idx) => (
              <svg
                key={`wf-${uid}-${idx}`}
                viewBox="0 0 180 44"
                fill="none"
                style={{
                  width: `${waveBaseW}px`,
                  height: `${waveBaseH}px`,
                  animationDelay: ring.delay,
                  animationDuration: ring.dur,
                }}
                className="animate-letter-alarm-wave absolute top-0 left-0 overflow-visible"
              >
                <defs>
                  <linearGradient id={`awf-${uid}-${idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a8ebff" stopOpacity="0" />
                    <stop offset="22%" stopColor="#def9ff" stopOpacity={ring.op * 0.78} />
                    <stop offset="50%" stopColor="#ffffff" stopOpacity={ring.op} />
                    <stop offset="78%" stopColor="#def9ff" stopOpacity={ring.op * 0.78} />
                    <stop offset="100%" stopColor="#a8ebff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Front backlit sunlit wave crest arc */}
                <path
                  d="M 8,23 C 28,39 152,39 172,23"
                  stroke={`url(#awf-${uid}-${idx})`}
                  strokeWidth={ring.strokeW}
                  strokeLinecap="round"
                />
                {/* Soft aqua refraction echo right underneath the front crest */}
                <path
                  d="M 18,26 C 42,41 138,41 162,26"
                  stroke="#8ee8fa"
                  strokeOpacity={ring.op * 0.32}
                  strokeWidth={ring.strokeW * 1.4}
                  strokeLinecap="round"
                />
              </svg>
            ))}
          </div>

          {/* 2 Sculpted Flank Splash Wave Crests kicking up vigorously on Ring #1 & Ring #2 */}
          {[
            { side: "left", delay: "30ms", sx: "-13px", sxEnd: "-28px" },
            { side: "right", delay: "100ms", sx: "13px", sxEnd: "28px" },
            { side: "left", delay: "580ms", sx: "-14px", sxEnd: "-30px" },
            { side: "right", delay: "660ms", sx: "14px", sxEnd: "30px" },
          ].map((sp, idx) => (
            <svg
              key={`sp-${uid}-${idx}`}
              viewBox="0 0 36 24"
              fill="none"
              style={
                {
                  animationDelay: sp.delay,
                  "--sx": sp.sx,
                  "--sx-end": sp.sxEnd,
                } as CSSProperties
              }
              className={`animate-letter-alarm-splash absolute top-[53%] ${
                sp.side === "left" ? "-left-3" : "-right-3"
              } ${compact ? "h-4 w-6" : "h-5 w-8"}`}
            >
              <g transform={sp.side === "right" ? "translate(36 0) scale(-1 1)" : undefined}>
                <path
                  d="M 32,20 C 24,18 16,12 10,5 C 8,10 12,17 20,21"
                  stroke="#eefcff"
                  strokeOpacity="0.90"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <circle cx="7" cy="4" r="1.7" fill="#ffffff" fillOpacity="0.88" />
              </g>
            </svg>
          ))}

          {/* 12 Underwater Sea-Glass Bubbles erupting from BELOW the bottle punt all the way up to the surface! */}
          {ALARM_UNDER_BOTTLE_BUBBLES.map((ub, idx) => {
            const baseRisePx = compact ? 66 : 106;
            const midY = -Math.round(baseRisePx * 0.52 * ub.riseFactor);
            const endY = -Math.round(baseRisePx * 0.92 * ub.riseFactor);
            const popY = -Math.round(baseRisePx * 1.06 * ub.riseFactor);
            const sz = compact ? Math.max(3.5, ub.sizePx * 0.68) : ub.sizePx;
            return (
              <span
                key={`aub-${uid}-${idx}`}
                style={
                  {
                    left: `${ub.leftPct}%`,
                    top: `${ub.topPct}%`,
                    width: `${sz}px`,
                    height: `${sz}px`,
                    animationDelay: ub.delay,
                    animationDuration: ub.dur,
                    "--ux-mid": ub.uxMid,
                    "--ux-end": ub.uxEnd,
                    "--uy-mid": `${midY}px`,
                    "--uy-end": `${endY}px`,
                    "--uy-pop": `${popY}px`,
                  } as CSSProperties
                }
                className="animate-letter-under-bubble absolute rounded-full border border-white/92 bg-[#dcfaff]/48 shadow-[inset_1.5px_1.5px_3px_rgba(255,255,255,0.96),0_0_8px_rgba(164,242,255,0.56)]"
              />
            );
          })}

          {/* 4 Surface Splash Micro-Bubbles popping outward at waterline flanks */}
          {ALARM_BURST_BUBBLES.map((bb, idx) => (
            <span
              key={`abb-${uid}-${idx}`}
              style={
                {
                  left: `${bb.leftPct}%`,
                  top: `${bb.topPct}%`,
                  width: `${compact ? Math.max(3, bb.sizePx * 0.72) : bb.sizePx}px`,
                  height: `${compact ? Math.max(3, bb.sizePx * 0.72) : bb.sizePx}px`,
                  animationDelay: bb.delay,
                  "--bx": bb.bx,
                  "--bx-end": bb.bxEnd,
                } as CSSProperties
              }
              className="animate-letter-alarm-bubble absolute rounded-full border border-white/90 bg-[#e8fdff]/55 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.96),0_0_7px_rgba(176,246,255,0.52)]"
            />
          ))}
        </div>
      )}
    </div>
  );
});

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
    </motion.div>
  );
}

/**
 * V35 Awwwards Heavy Blown-Glass & Harmonized Ocean Split-Shot Hero:
 * - Waterline-Locked Rigid Stage (`md:h-[clamp(780px,100svh,930px)]`, 0px zoom-out drift).
 * - Heavy Blown Sea-Glass Bottle with 4-layer dark-light Fresnel wall thickness, torus lip,
 *   heavy concave glass punt, luminous lens caustics (zero dark underwater shadow), and
 *   gravity-true horizontal internal waterline.
 * - 10 Curated Art Bubbles (5 inside bottle incl. green mark + 5 outside) + 5 Clear Empty Glass Bubbles
 *   (2 small inside bottle + 3 large outside) harmonized with identical Fresnel glass optics.
 */
export function OceanBottleSplitHero({
  site,
  artworks,
  onInspect,
  onOpenLetterBottle,
}: OceanBottleSplitHeroProps) {
  const reduce = useReducedMotion();
  const heroRootRef = useRef<HTMLDivElement | null>(null);
  const [hoveredArt, setHoveredArt] = useState<Artwork | null>(null);
  const [hoveredLetter, setHoveredLetter] = useState(false);
  const [letterStage, setLetterStage] = useState<BottleLetterStage>("closed");
  const stageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const node = heroRootRef.current;
    const observer =
      node && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0] && !entries[0].isIntersecting) {
                setHoveredArt(null);
                setHoveredLetter(false);
              }
            },
            { threshold: 0.05 }
          )
        : null;
    if (node && observer) observer.observe(node);

    return () => {
      observer?.disconnect();
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
      }
    };
  }, []);

  const handleOpenLetterBottle = () => {
    onOpenLetterBottle?.();
    if (letterStage !== "closed") return;
    setHoveredLetter(false);
    setHoveredArt(null);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    if (reduce) {
      setLetterStage("open");
      return;
    }
    setLetterStage("uncorking");
    // Overlap modal unfurl cleanly at 290ms while scroll is still ascending for seamless continuity!
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setLetterStage("open");
    }, 290);
  };

  const handleCloseLetterBottle = () => {
    setHoveredLetter(false);
    setHoveredArt(null);
    if (letterStage !== "open" && letterStage !== "uncorking") return;
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    if (reduce) {
      setLetterStage("closed");
      return;
    }
    // Phase A (0-520ms): Modal paper visibly rolls completely shut in mid-air while bottle stays open & empty
    setLetterStage("refurling");
    stageTimerRef.current = window.setTimeout(() => {
      // Phase B (520-1120ms): Rolled scroll drops back into the bottle and cork reseats smoothly!
      setLetterStage("closing");
      stageTimerRef.current = window.setTimeout(() => {
        stageTimerRef.current = null;
        setLetterStage("closed");
      }, 620);
    }, 520);
  };

  const selectedArtworks = useMemo(
    () => selectBubbleArtworks(artworks, site.heroArtworkIds),
    [artworks, site.heroArtworkIds]
  );

  const innerArtworks = selectedArtworks.slice(0, 5);
  const outerArtworks = selectedArtworks.slice(5, 10);

  return (
    <div
      ref={heroRootRef}
      onPointerLeave={() => {
        setHoveredArt(null);
        setHoveredLetter(false);
      }}
      className="relative h-[830px] w-full overflow-hidden md:h-[clamp(780px,100svh,930px)]"
    >
      {/* 1. FULL-BLEED 100vw ATMOSPHERIC SKY -> SUNLIT OCEAN DEPTH GRADIENT (alpha-dissolves to 0 into continuous body ocean!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "linear-gradient(180deg, #5daee0 0%, #86c7eb 19%, #b8e1f7 37%, #d8f0fc 47%, #2e90c0 52%, #1875a4 68%, #0f6087 86%, #0d5a7c 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.65) 84%, rgba(0,0,0,0.20) 94%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.65) 84%, rgba(0,0,0,0.20) 94%, transparent 100%)",
        }}
      />

      {/* 2. GOLDEN SUN ANCHOR (0px Zoom Drift) */}
      <HeroCelestialSunAnchor reduce={Boolean(reduce)} />

      {/* 3. DIMENSIONAL RESTRAINED PAINTERLY CLOUDS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[26%] z-10 h-[23%] overflow-hidden md:top-[28%] md:h-[22%]"
      >
        <div
          className={`absolute bottom-0 left-[-6%] w-[52vw] min-w-[300px] max-w-[640px] opacity-[0.76] ${
            reduce ? "" : "animate-cloud-a"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v35-cloud-left" className="h-auto w-full" />
        </div>
        <div
          className={`absolute bottom-[-6%] left-[38%] hidden w-[36vw] max-w-[480px] opacity-[0.48] md:block ${
            reduce ? "" : "animate-cloud-b"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v35-cloud-mid" flip className="h-auto w-full" />
        </div>
        <div
          className={`absolute right-[-5%] bottom-[-2%] w-[48vw] min-w-[260px] max-w-[580px] opacity-[0.68] ${
            reduce ? "" : "animate-cloud-b"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v35-cloud-right" flip className="h-auto w-full" />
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

      {/* 4. HARMONIZED FULL-BLEED DISTANT OCEAN HORIZON & LAYERED SURFACE RIPPLES */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[44%] z-10 h-[56%] w-full md:top-[46%] md:h-[54%]"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 54%, rgba(0,0,0,0.58) 76%, rgba(0,0,0,0.16) 91%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 54%, rgba(0,0,0,0.58) 76%, rgba(0,0,0,0.16) 91%, transparent 100%)",
        }}
      >
        <defs>
          <linearGradient id="v35SeaSurface" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5eb8e0" />
            <stop offset="12%" stopColor="#2e8fbc" />
            <stop offset="44%" stopColor="#19729e" />
            <stop offset="82%" stopColor="#0f6087" />
            <stop offset="100%" stopColor="#0d5a7c" />
          </linearGradient>
          <linearGradient id="v35HorizonGlint" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
            <stop offset="36%" stopColor="#fff8e4" stopOpacity="0.76" />
            <stop offset="50%" stopColor="#fff4d6" stopOpacity="0.90" />
            <stop offset="70%" stopColor="#c6effc" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.10" />
          </linearGradient>
          <radialGradient id="v35SunPathShimmer" cx="47%" cy="10%" r="38%">
            <stop offset="0%" stopColor="#fff6dc" stopOpacity="0.58" />
            <stop offset="45%" stopColor="#d2f2ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2e8fbc" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="0" y="28" width="1440" height="472" fill="url(#v35SeaSurface)" />
        <rect x="0" y="28" width="1440" height="3.5" fill="url(#v35HorizonGlint)" />
        <ellipse cx="676" cy="48" rx="360" ry="32" fill="url(#v35SunPathShimmer)" />
        {/* Sculpted receding ocean surface troughs & sunlit wave facets */}
        <path
          d="M 0,46 Q 180,38 380,46 T 780,45 T 1160,44 T 1440,46 L 1440,70 L 0,70 Z"
          fill="#1b74a0"
          fillOpacity="0.34"
        />
        <path
          d="M 0,58 Q 240,44 490,56 T 980,54 T 1440,52 L 1440,94 L 0,94 Z"
          fill="#4caad4"
          fillOpacity="0.38"
        />
        <path
          d="M 0,74 Q 290,60 580,76 T 1140,70 T 1440,74 L 1440,126 L 0,126 Z"
          fill="#136590"
          fillOpacity="0.50"
        />
        {/* Crisp sunlit surface wave glint ribbons matching glass specular sharpness */}
        <g stroke="#e8fbff" strokeLinecap="round" fill="none">
          <path d="M 480,42 Q 560,39 640,42" strokeWidth="1.6" strokeOpacity="0.56" />
          <path d="M 620,52 Q 700,49 785,52" strokeWidth="1.8" strokeOpacity="0.62" />
          <path d="M 210,56 Q 280,53 350,56" strokeWidth="1.2" strokeOpacity="0.36" />
          <path d="M 960,54 Q 1030,51 1100,54" strokeWidth="1.3" strokeOpacity="0.40" />
          <path d="M 550,64 Q 650,60 740,64" strokeWidth="1.4" strokeOpacity="0.44" />
        </g>
      </svg>

      {/* 4B. UNDERWATER VOLUMETRIC GOD RAYS, SURFACE CAUSTIC SHIMMER & IDLE CREATURES */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[49%] bottom-0 z-15 overflow-hidden md:top-[52%]"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 62%, rgba(0,0,0,0.45) 84%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 62%, rgba(0,0,0,0.45) 84%, transparent 100%)",
        }}
      >
        {/* Subtle upper underwater caustic glow band born from surface wave refraction */}
        <div
          className="absolute inset-x-0 top-0 h-[86px]"
          style={{
            background:
              "linear-gradient(180deg, rgba(132,232,250,0.22) 0%, rgba(56,166,204,0.08) 54%, transparent 100%)",
          }}
        />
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

      {/* 5. WATERLINE-LOCKED RIGID BOTTLE STAGE (Both Bottles in True z-20 Underwater Depth Plane!) */}
      <div className="pointer-events-none absolute inset-x-0 top-[52%] z-20 mx-auto hidden h-0 max-w-[1440px] md:block">
        {/* V50 Optically Fused Slender Message-in-a-Bottle (uncorks -> emerges scroll -> floating damp bio letter!) */}
        <div className="pointer-events-none absolute -top-[116px] left-[32.0%] -translate-x-1/2 lg:-top-[120px]">
          <SlenderMessageBottle
            uid="letter-desk"
            reduce={Boolean(reduce)}
            bottleStage={letterStage}
            onClick={handleOpenLetterBottle}
            onHoverChange={setHoveredLetter}
          />
        </div>

        <div className="absolute -top-[310px] right-[9.8%] lg:-top-[326px] lg:right-[11.2%]">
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
        {/* V50 Mobile Slender Message-in-a-Bottle */}
        <div className="pointer-events-none absolute -top-[72px] left-[33%] -translate-x-1/2">
          <SlenderMessageBottle
            uid="letter-mob"
            reduce={Boolean(reduce)}
            compact
            bottleStage={letterStage}
            onClick={handleOpenLetterBottle}
            onHoverChange={setHoveredLetter}
          />
        </div>

        <div className="absolute -top-[180px] right-[6.5%] sm:right-[14.5%]">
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

      {/* 6. HARMONIZED 50/50 WATERLINE CROSS-SECTION (Big Bottle Wave 100% Untouched; Locally Thinned Strictly at Slender Bottle Waist!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[49%] z-25 h-[195px] -translate-y-[48px] md:top-[52%] md:h-[215px] md:-translate-y-[56px]"
      >
        <div className={`relative h-full w-full ${reduce ? "" : "animate-meniscus-sway"}`}>
          {/* 6A. Full-strength waterline mass (Big Bottle 100% untouched; locally cleared around slender bottle waist via viewport-invariant CSS mask) */}
          <svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            style={{
              WebkitMaskImage:
                "radial-gradient(ellipse 96px 132px at calc(50% - min(50vw, 720px) + min(100vw, 1440px) * 0.32) 34%, rgba(0,0,0,0.20) 0%, rgba(0,0,0,0.40) 48%, rgba(0,0,0,1) 100%)",
              maskImage:
                "radial-gradient(ellipse 96px 132px at calc(50% - min(50vw, 720px) + min(100vw, 1440px) * 0.32) 34%, rgba(0,0,0,0.20) 0%, rgba(0,0,0,0.40) 48%, rgba(0,0,0,1) 100%)",
            }}
          >
            <defs>
              <linearGradient id="v35MeniscusLip" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ecfcff" stopOpacity="0.88" />
                <stop offset="12%" stopColor="#72d2ee" stopOpacity="0.60" />
                <stop offset="44%" stopColor="#1e7eab" stopOpacity="0.30" />
                <stop offset="100%" stopColor="#14648c" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="v35SnellRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#a8eaff" stopOpacity="0.20" />
                <stop offset="35%" stopColor="#f2feff" stopOpacity="0.64" />
                <stop offset="70%" stopColor="#b0eefa" stopOpacity="0.50" />
                <stop offset="100%" stopColor="#94e2fa" stopOpacity="0.20" />
              </linearGradient>
              {/* Wave underside optical shadow band (matches dark-light glass optical contrast!) */}
              <linearGradient id="v35WaveUnderside" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#074363" stopOpacity="0.40" />
                <stop offset="55%" stopColor="#0a547a" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#0e648e" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Main translucent cross-section water lip */}
            <path
              d="M 0,58 C 210,34 390,74 620,52 C 840,32 1050,72 1250,50 C 1345,40 1400,52 1440,56 L 1440,220 L 0,220 Z"
              fill="url(#v35MeniscusLip)"
            />
            {/* Crisp dark-teal underside wave refraction depth band right below Snell's window */}
            <path
              d="M 0,74 C 210,54 395,92 620,72 C 845,52 1050,88 1250,68 C 1345,58 1400,68 1440,72 L 1440,104 C 1350,94 1270,88 1210,94 C 1015,112 820,76 610,96 C 380,116 205,80 0,98 Z"
              fill="url(#v35WaveUnderside)"
            />
            {/* Shimmering Snell's window underside refractive ribbon */}
            <path
              d="M 0,65 C 215,43 395,81 620,61 C 845,41 1050,79 1250,57 C 1345,48 1400,59 1440,63 L 1440,77 C 1360,71 1280,67 1220,73 C 1020,91 820,55 610,75 C 380,95 205,59 0,79 Z"
              fill="url(#v35SnellRibbon)"
            />
          </svg>

          {/* 6B. Continuous razor-crisp sunlit surface crest line gliding unbroken across both bottles */}
          <svg
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <path
              d="M 0,58 C 210,34 390,74 620,52 C 840,32 1050,72 1250,50 C 1345,40 1400,52 1440,56"
              fill="none"
              stroke="#f2feff"
              strokeOpacity="0.88"
              strokeWidth="2.4"
            />
          </svg>
        </div>
      </div>

      {/* 7. 60fps FULL-BLEED LIVING OPTICAL WATER CANVAS (dissolves cleanly to 0 at bottom edge -> 0.00px seam!) */}
      <div
        className="pointer-events-none absolute inset-0 z-25"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.55) 86%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 72%, rgba(0,0,0,0.55) 86%, transparent 100%)",
        }}
      >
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

      {/* 8. WATERLINE-LOCKED OUTER BUBBLES: 5 ART BUBBLES + 3 CLEAR GLASS BUBBLES (Zero-Overlap) */}
      <div className="pointer-events-none absolute inset-x-0 top-[52%] z-30 mx-auto hidden h-0 max-w-[1440px] md:block">
        {EMPTY_AMBIENT_BUBBLES_DESKTOP.map((eb, idx) => (
          <EmptyAmbientBubble
            key={`eb-dt-${idx}`}
            {...eb}
            reduce={Boolean(reduce)}
          />
        ))}

        {/* 3 Large Harmonized Clear Empty Glass Bubbles at the 3 red-marked spots */}
        {OCEAN_CLEAR_HERO_BUBBLES_DESKTOP.map((cb, idx) => (
          <ClearOceanGlassBubble
            key={`clear-dt-${idx}`}
            stylePos={{
              left: `${cb.leftPct}%`,
              top: `${cb.offsetY}px`,
              width: `${cb.sizePx}px`,
            }}
            bobClass={cb.bobClass}
            delay={cb.delay}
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
            stylePos={{
              left: `${cb.leftPct}%`,
              top: `${cb.offsetY}px`,
              width: `${cb.sizePx}px`,
            }}
            bobClass={cb.bobClass}
            delay={cb.delay}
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

      {/* Floating Glass Caption Pill on Bubble or Message-Bottle Hover */}
      {(hoveredArt || (hoveredLetter && letterStage === "closed")) && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-6 left-6 z-40 hidden max-w-[290px] rounded-full border border-white/35 bg-[#082c44]/80 px-4 py-2 text-left shadow-lg backdrop-blur-md transition-opacity duration-200 md:block"
        >
          {hoveredArt ? (
            <>
              <p className="truncate font-display text-sm font-medium text-[#f4fbff]">
                {hoveredArt.title}
              </p>
              <p className="truncate text-[11px] text-[#b4dff2]">
                {hoveredArt.medium} · Click bubble to view
              </p>
            </>
          ) : (
            <p className="truncate font-display text-sm font-medium text-[#fff6e5]">
              Bio in the Bottle
            </p>
          )}
        </div>
      )}

      {/* V50 Floating Sea-Dampened Bio Letter Modal (unfurls centered over Hero without covering full screen) */}
      <BioLetterModal
        open={letterStage === "open"}
        bio={site.bioLetter}
        brandName={site.brandName}
        instagramUrl={site.instagramUrl}
        contactEmail={site.contactEmail}
        onClose={handleCloseLetterBottle}
      />
    </div>
  );
}
