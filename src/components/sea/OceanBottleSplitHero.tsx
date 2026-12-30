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
  offsetY: number; // Positive pixels strictly below the 50/50 waterline anchor (0px zoom drift)
  sizePx: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
}

/**
 * 4 Varied-Size Live Art Bubbles nested strictly INSIDE the bottle's interior cavity:
 * Organic pearl-like hierarchy (29% focal, 19.5% small accent, 25.5% submerged mid, 20.5% deep gem).
 */
const BOTTLE_INNER_SLOTS: InnerBubbleSlot[] = [
  { leftPct: 39, topPct: 44, sizePct: 29, bobClass: "animate-bubble-bob-a", delay: "0s" },
  { leftPct: 66.5, topPct: 49, sizePct: 19.5, bobClass: "animate-bubble-bob-b", delay: "1.1s" },
  { leftPct: 37.5, topPct: 69, sizePct: 25.5, bobClass: "animate-bubble-bob-c", delay: "0.6s" },
  { leftPct: 63.5, topPct: 75.5, sizePct: 20.5, bobClass: "animate-bubble-bob-a", delay: "1.7s" },
];

const BOTTLE_MICRO_BUBBLES = [
  { leftPct: 53, topPct: 62, sizePx: 7, delay: "0s", dur: "5.8s" },
  { leftPct: 48, topPct: 79, sizePx: 5, delay: "1.4s", dur: "6.6s" },
  { leftPct: 68, topPct: 63, sizePx: 6, delay: "2.6s", dur: "6.1s" },
  { leftPct: 28, topPct: 58, sizePx: 5, delay: "0.8s", dur: "7.0s" },
  { leftPct: 56, topPct: 84, sizePx: 8, delay: "3.2s", dur: "6.4s" },
  { leftPct: 42, topPct: 55, sizePx: 4, delay: "2.0s", dur: "5.5s" },
];

/**
 * 8 Varied-Size Outer Underwater Art Bubbles locked in px strictly below the 52% waterline anchor.
 * Includes the 4 newly marked ocean balance positions (far-left, mid-left near surface,
 * deep-center under bottle, and far-right near surface) so all 12 Hero artworks feel balanced.
 */
const OCEAN_OUTER_SLOTS_DESKTOP: WaterlineOuterBubbleSlot[] = [
  { leftPct: 17.5, offsetY: 66, sizePx: 112, bobClass: "animate-bubble-bob-a", delay: "0.3s" },
  { leftPct: 31, offsetY: 148, sizePx: 96, bobClass: "animate-bubble-bob-b", delay: "0.9s" },
  { leftPct: 47, offsetY: 54, sizePx: 76, bobClass: "animate-bubble-bob-c", delay: "1.6s" },
  { leftPct: 43, offsetY: 266, sizePx: 118, bobClass: "animate-bubble-bob-c", delay: "1.2s" },
  { leftPct: 59.5, offsetY: 256, sizePx: 92, bobClass: "animate-bubble-bob-a", delay: "2.0s" },
  { leftPct: 84, offsetY: 196, sizePx: 104, bobClass: "animate-bubble-bob-b", delay: "0.6s" },
  { leftPct: 91.5, offsetY: 54, sizePx: 82, bobClass: "animate-bubble-bob-c", delay: "1.8s" },
  { leftPct: 74, offsetY: 316, sizePx: 68, bobClass: "animate-bubble-bob-a", delay: "2.4s" },
];

/**
 * Mobile curated 6-bubble underwater layout (locked to the 49% waterline anchor, 0 overlap).
 */
const OCEAN_OUTER_SLOTS_MOBILE: WaterlineOuterBubbleSlot[] = [
  { leftPct: 16, offsetY: 64, sizePx: 72, bobClass: "animate-bubble-bob-a", delay: "0.4s" },
  { leftPct: 26, offsetY: 168, sizePx: 62, bobClass: "animate-bubble-bob-b", delay: "1.1s" },
  { leftPct: 18, offsetY: 278, sizePx: 78, bobClass: "animate-bubble-bob-c", delay: "1.6s" },
  { leftPct: 48, offsetY: 272, sizePx: 62, bobClass: "animate-bubble-bob-a", delay: "0.8s" },
  { leftPct: 84, offsetY: 196, sizePx: 74, bobClass: "animate-bubble-bob-b", delay: "1.9s" },
  { leftPct: 76, offsetY: 316, sizePx: 54, bobClass: "animate-bubble-bob-c", delay: "1.3s" },
];

const EMPTY_OCEAN_BUBBLES_DESKTOP: Array<{
  leftPct: number;
  offsetY: number;
  sizePx: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
}> = [
  { leftPct: 9.5, offsetY: 158, sizePx: 18, bobClass: "animate-bubble-bob-c", delay: "0.7s" },
  { leftPct: 23.5, offsetY: 236, sizePx: 28, bobClass: "animate-bubble-bob-a", delay: "1.9s" },
  { leftPct: 37.5, offsetY: 96, sizePx: 15, bobClass: "animate-bubble-bob-b", delay: "1.3s" },
  { leftPct: 53.5, offsetY: 184, sizePx: 20, bobClass: "animate-bubble-bob-c", delay: "0.4s" },
  { leftPct: 66.5, offsetY: 332, sizePx: 22, bobClass: "animate-bubble-bob-a", delay: "2.2s" },
  { leftPct: 89.5, offsetY: 132, sizePx: 16, bobClass: "animate-bubble-bob-b", delay: "1.5s" },
  { leftPct: 95, offsetY: 256, sizePx: 24, bobClass: "animate-bubble-bob-c", delay: "0.9s" },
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
  const pool = upright.length >= 12 ? upright : allItems;

  const ranked = [...pool].sort((a, b) => {
    const score = (item: Artwork) => {
      const m = `${item.medium} ${item.series} ${item.title}`.toLowerCase();
      if (m.includes("portrait") || m.includes("bird") || m.includes("watercolor")) return 0;
      if (m.includes("colored pencil") || m.includes("pencil")) return 1;
      return 2;
    };
    return score(a) - score(b);
  });

  if (picked.length < 12 && ranked.length > 0) {
    const needed = 12 - picked.length;
    const step = ranked.length / Math.max(1, needed);
    for (let i = 0; i < needed; i++) {
      const idx = Math.min(ranked.length - 1, Math.floor(i * step));
      pushUnique(ranked[idx]);
    }
    for (const item of ranked) {
      if (picked.length >= 12) break;
      pushUnique(item);
    }
    for (const item of allItems) {
      if (picked.length >= 12) break;
      pushUnique(item);
    }
  }

  return picked.slice(0, 12);
}

/**
 * Interactive Iridescent Semi-Realistic Glass Art Bubble:
 * - Soft iridescent soap-glass rim, upper specular catchlight, gentle underwater bounce light,
 *   and crisp hover halo ring that opens ArtworkLightbox cleanly.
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
            className="pointer-events-none absolute -inset-2 rounded-full border border-white/0 transition-all duration-300 group-hover:border-white/55 group-hover:bg-white/10 group-hover:shadow-[0_0_24px_rgba(196,244,255,0.45)]"
          />

          {/* Outer iridescent soap-bubble glass sphere */}
          <span
            className="relative block h-full w-full overflow-hidden rounded-full transition-shadow duration-300"
            style={{
              boxShadow: insideBottle
                ? "0 8px 20px -8px rgba(4, 34, 56, 0.36), inset 0 0 0 1.4px rgba(255,255,255,0.72), inset 4px 5px 12px rgba(255,255,255,0.48), inset -4px -5px 12px rgba(10,72,110,0.34)"
                : "0 16px 32px -12px rgba(3, 28, 48, 0.56), inset 0 0 0 1.5px rgba(255,255,255,0.82), inset 4px 6px 14px rgba(255,255,255,0.56), inset -5px -6px 14px rgba(12,78,118,0.44)",
            }}
          >
            {/* Artwork inset cleanly inside glass membrane */}
            <span className="absolute inset-[5.5%] overflow-hidden rounded-full bg-[#e6f3f8]">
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
              {/* Subtle glass curvature tint so artwork looks enclosed inside curved glass */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  background: insideBottle
                    ? "radial-gradient(circle at 36% 28%, rgba(255,255,255,0.22) 0%, rgba(164,228,248,0.06) 56%, rgba(10,72,110,0.24) 100%)"
                    : "radial-gradient(circle at 36% 28%, rgba(255,255,255,0.16) 0%, rgba(164,228,248,0.04) 58%, rgba(8,56,88,0.28) 100%)",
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
              className="pointer-events-none absolute right-[14%] bottom-[10%] h-[12%] w-[30%] -rotate-[26deg] rounded-full bg-[#b4f2ff]/60 blur-[1px]"
            />

            {/* Crisp outer bubble glass edge */}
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

function EmptyGlassBubble({
  leftPct,
  offsetY,
  sizePx,
  bobClass,
  delay,
  reduce,
}: {
  leftPct: number;
  offsetY: number;
  sizePx: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
  reduce: boolean;
}) {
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
          className="relative block h-full w-full rounded-full border border-white/58"
          style={{
            background:
              "radial-gradient(circle at 34% 28%, rgba(255,255,255,0.68) 0%, rgba(188,238,252,0.16) 46%, rgba(154,224,248,0.28) 82%, rgba(240,210,248,0.32) 100%)",
            boxShadow:
              "inset 2px 3px 8px rgba(255,255,255,0.68), inset -2px -3px 7px rgba(14,88,128,0.28)",
          }}
        >
          <span className="absolute top-[15%] left-[20%] h-[22%] w-[34%] -rotate-[28deg] rounded-full bg-white/88 blur-[0.4px]" />
        </span>
      </div>
    </div>
  );
}

/**
 * V33 Restrained Airy Painterly Cloud Cluster (45% less cloud mass, open breathable blue sky).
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

      {/* Soft distant sunlit mist puff */}
      <path
        d="M 28,150 C 56,120 96,104 148,112 C 178,76 238,66 286,92 C 334,74 394,86 432,114 C 468,108 504,122 534,150 Z"
        fill={`url(#${idPrefix}-soft)`}
      />
      {/* Airy foreground sculpted wisp with tapered edges */}
      <path
        d="M 76,154 C 102,126 140,114 184,120 C 216,84 274,78 318,104 C 356,92 404,104 434,128 C 460,126 488,136 508,154 Z"
        fill={`url(#${idPrefix}-lit)`}
      />
    </svg>
  );
}

/**
 * Detailed Painterly Coastal Seabird Silhouette (layered tapered wings & tail, NOT an "M" stroke).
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
      {/* Far wing */}
      <path
        d="M 33,15 C 40,8 50,4 61,5 C 53,9 46,12 39,16 Z"
        fill="#1e5375"
        fillOpacity="0.48"
      />
      {/* Streamlined gull body & fanned tail */}
      <path
        d="M 18,18 C 25,15 35,14 44,16 C 48,17 50,18 47,19 C 39,20 28,20 18,18 Z"
        fill="#174565"
        fillOpacity="0.62"
      />
      <path
        d="M 18,18 L 10,16 L 13,20 Z"
        fill="#1e5375"
        fillOpacity="0.46"
      />
      {/* Near sculpted wing with sunlit upper edge */}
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
 * Subtle Drifting School of 4 Translucent Sunlit Underwater Reef Fish (idle background life).
 */
function HeroUnderwaterFishSchool({ className = "" }: { className?: string }) {
  const fishOffsets = [
    { x: 0, y: 18, s: 1.0, op: 0.52 },
    { x: 34, y: 4, s: 0.82, op: 0.42 },
    { x: 26, y: 34, s: 0.74, op: 0.38 },
    { x: 58, y: 20, s: 0.9, op: 0.46 },
  ];

  return (
    <svg
      viewBox="0 0 110 56"
      fill="none"
      aria-hidden="true"
      className={className}
    >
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
 * Delicate Mini Translucent Moon Jellyfish Drifting in Far-Left Deep Water (connects to book gallery).
 */
function HeroMiniJellyfish({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id="heroMiniJellyBell" cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#e8f9ff" stopOpacity="0.62" />
          <stop offset="55%" stopColor="#8edcf4" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#3aa2ca" stopOpacity="0.08" />
        </radialGradient>
      </defs>
      {/* Translucent bell */}
      <path
        d="M 12,34 C 12,14 21,6 32,6 C 43,6 52,14 52,34 C 45,38 38,35 32,37 C 26,35 19,38 12,34 Z"
        fill="url(#heroMiniJellyBell)"
        stroke="#d8f5ff"
        strokeOpacity="0.46"
        strokeWidth="1.2"
      />
      {/* Delicate trailing tentacles */}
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
 * Rigid-Body Celestial Sun Anchor (0px Zoom Drift):
 * Warm golden orb tucked softly behind a light painterly coastal cloud.
 */
function HeroCelestialSunAnchor({ reduce }: { reduce: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[9%] left-[72%] z-10 h-0 w-0 md:top-[17%] md:left-[47%]"
    >
      {/* Wide golden atmospheric halo with seamless zero-edge sky falloff */}
      <div
        className={`absolute top-1/2 left-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full md:h-[340px] md:w-[340px] ${
          reduce ? "" : "animate-sun-breathe"
        }`}
        style={{
          background:
            "radial-gradient(circle, rgba(255,246,214,0.62) 0%, rgba(255,224,162,0.24) 32%, rgba(252,204,136,0.07) 52%, transparent 72%)",
        }}
      />

      {/* Luminous golden sun disc */}
      <div
        className="absolute top-1/2 left-1/2 h-[82px] w-[82px] -translate-x-1/2 -translate-y-1/2 rounded-full md:h-[104px] md:w-[104px]"
        style={{
          background:
            "radial-gradient(circle at 46% 42%, #fffef8 0%, #fff2cc 32%, #ffd78e 66%, rgba(246,192,118,0.52) 86%, rgba(242,178,100,0) 100%)",
          boxShadow:
            "0 0 42px rgba(255,224,158,0.62), 0 0 88px rgba(255,210,140,0.32)",
        }}
      />

      {/* Light sun-veiling coastal cloud wisp */}
      <div
        className={`absolute top-1/2 left-1/2 -translate-x-[36%] -translate-y-[8%] opacity-[0.82] ${
          reduce ? "" : "animate-cloud-a"
        }`}
      >
        <SoftCloud
          idPrefix="v33-sun-wisp"
          backlit
          className="h-[58px] w-[142px] md:h-[76px] md:w-[196px]"
        />
      </div>
    </div>
  );
}

/**
 * V33 Semi-Realistic Painterly 3-Layer Glass Apothecary Bottle:
 * - Buoyancy idle bobbing (`animate-bottle-buoyancy`) locked onto the 50/50 waterline anchor.
 * - LAYER A (z-10): Back glass Fresnel wall, rich textured cork stopper + submerged neck plug,
 *   interior ocean water fill, and subtle aqua floor caustics.
 * - LAYER B (z-20): 4 Varied-Size Live Art Bubbles + 6 Rising Air Micro-Bubbles physically inside cavity.
 * - LAYER C (z-30, pointer-events-none): Double-walled glass thickness rims, soft sky window reflection,
 *   curved heavy glass punt base, and curved front water meniscus rendered OVER the bubbles.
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
        compact ? "w-[228px] sm:w-[258px]" : "w-[336px] lg:w-[368px] xl:w-[388px]"
      } ${reduce ? "rotate-[22deg]" : "animate-bottle-buoyancy"}`}
    >
      {/* LAYER A (z-10): Back Glass Wall, Semi-Realistic Cork Stopper & Interior Water Volume */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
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
          <linearGradient id={`bottleBackGlass-${uid}`} x1="12%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#eefaff" stopOpacity="0.52" />
            <stop offset="32%" stopColor="#b2e2f8" stopOpacity="0.24" />
            <stop offset="68%" stopColor="#3fa4d0" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0a4f74" stopOpacity="0.48" />
          </linearGradient>
          <linearGradient id={`bottleInnerWater-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#88def6" stopOpacity="0.5" />
            <stop offset="32%" stopColor="#2692c2" stopOpacity="0.52" />
            <stop offset="78%" stopColor="#10628c" stopOpacity="0.64" />
            <stop offset="100%" stopColor="#084668" stopOpacity="0.72" />
          </linearGradient>
          <radialGradient id={`bottleFloorCaustic-${uid}`} cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor="#b6f4ff" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#52c6e8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#146d98" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`bottleInteriorClip-${uid}`}>
            <path d="M 142,108 L 218,108 L 222,164 C 224,186 286,204 294,264 L 296,474 C 296,506 254,522 180,522 C 106,522 64,506 64,474 L 66,264 C 74,204 136,186 138,164 Z" />
          </clipPath>
        </defs>

        {/* Soft ambient underwater shadow beneath submerged bottle belly */}
        <ellipse cx="184" cy="524" rx="116" ry="18" fill="#052a42" fillOpacity="0.32" />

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
        {/* Natural cork pores & warm grain streaks */}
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

        {/* Molded Double-Rim Glass Neck Lip */}
        <rect
          x="128"
          y="96"
          width="104"
          height="22"
          rx="10"
          fill="#d9f3fe"
          fillOpacity="0.54"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="2.1"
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

        {/* Interior Water Volume + Soft Refracted Floor Caustic */}
        <g clipPath={`url(#bottleInteriorClip-${uid})`}>
          <path
            d="M 34,304 C 110,290 224,316 326,298 L 326,540 L 34,540 Z"
            fill={`url(#bottleInnerWater-${uid})`}
          />
          <ellipse
            cx="180"
            cy="304"
            rx="124"
            ry="13"
            fill="#d0f5ff"
            fillOpacity="0.38"
          />
          <ellipse
            cx="178"
            cy="472"
            rx="102"
            ry="44"
            fill={`url(#bottleFloorCaustic-${uid})`}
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
              sizesAttr={compact ? "74px" : "112px"}
              reduce={reduce}
              onInspect={onInspect}
              onHoverChange={onHoverChange}
            />
          );
        })}
      </div>

      {/* LAYER C (z-30, pointer-events-none): Front Molded Glass Specular Reflections, Fresnel Walls & Heavy Punt */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      >
        <defs>
          <linearGradient id={`frontGlassSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.68" />
            <stop offset="12%" stopColor="#dff7ff" stopOpacity="0.22" />
            <stop offset="32%" stopColor="#c8f0ff" stopOpacity="0.06" />
            <stop offset="76%" stopColor="#c8f0ff" stopOpacity="0.08" />
            <stop offset="90%" stopColor="#dff7ff" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.54" />
          </linearGradient>
          <linearGradient id={`glassBottomRim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c6f2ff" stopOpacity="0.16" />
            <stop offset="56%" stopColor="#8edff8" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id={`glassShoulderGlare-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.84" />
            <stop offset="55%" stopColor="#eefaff" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#d8f4ff" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        {/* Outer Fresnel front glass film passing directly over the inner bubbles */}
        <path
          d="M 138,116 L 222,116 L 226,164 C 228,186 296,204 304,266 L 306,478 C 306,514 260,532 180,532 C 100,532 54,514 54,478 L 56,266 C 64,204 132,186 134,164 Z"
          fill={`url(#frontGlassSheen-${uid})`}
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="2.5"
        />

        {/* Inner glass wall thickness contour (double-walled blown glass realism) */}
        <path
          d="M 145,122 L 215,122 L 219,166 C 221,190 286,208 294,266 L 296,474 C 296,504 254,520 180,520 C 106,520 64,504 64,474 L 66,266 C 74,208 139,190 141,166 Z"
          stroke="#baefff"
          strokeOpacity="0.38"
          strokeWidth="1.4"
        />

        {/* Broad Painterly Sky Window Reflection along Left Shoulder & Wall */}
        <path
          d="M 76,266 C 82,222 122,196 144,180 C 138,194 114,218 96,264 L 94,458 C 86,456 79,450 75,442 Z"
          fill={`url(#glassShoulderGlare-${uid})`}
        />
        <path
          d="M 85,264 C 90,226 124,202 142,188 M 77,294 L 77,462"
          stroke="#ffffff"
          strokeOpacity="0.82"
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Right Rim Refracted Highlight */}
        <path
          d="M 272,228 C 287,246 293,268 293,296 L 293,464"
          stroke="#e8faff"
          strokeOpacity="0.62"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M 256,206 C 266,214 274,224 278,236"
          stroke="#ffffff"
          strokeOpacity="0.54"
          strokeWidth="2.0"
          strokeLinecap="round"
        />

        {/* Curved Internal Water Meniscus Drawn IN FRONT of the Bubbles */}
        <path
          d="M 65,305 C 122,319 236,317 295,300"
          stroke="#f0fcff"
          strokeOpacity="0.88"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 74,299 C 132,291 228,293 288,301"
          stroke="#ffffff"
          strokeOpacity="0.48"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Heavy Refracting Molded Glass Base (Glass Punt) */}
        <path
          d="M 60,478 C 65,512 112,528 180,528 C 248,528 295,512 300,478 C 282,498 238,507 180,507 C 122,507 78,498 60,478 Z"
          fill={`url(#glassBottomRim-${uid})`}
        />
        <ellipse
          cx="180"
          cy="498"
          rx="98"
          ry="11"
          stroke="#ecfcff"
          strokeOpacity="0.56"
          strokeWidth="1.6"
        />
        <path
          d="M 118,515 C 146,523 214,523 242,515"
          stroke="#ffffff"
          strokeOpacity="0.72"
          strokeWidth="2.2"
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
 * V33 Awwwards Semi-Realistic Over-Under 50/50 Ocean & Glass Bottle Hero:
 * - Zero pasted WebP images: 100% full-bleed `100vw` ocean sky, restrained airy clouds,
 *   golden sun anchor, coastal seabirds, volumetric god-rays, and 60fps living water canvas.
 * - Waterline-Locked Rigid Stage (`md:h-[clamp(780px,100svh,930px)]`, bottle & all 8 outer bubbles
 *   anchored to the EXACT same `top: 52%` waterline plane) -> 0px bottle flying or bubble drift
 *   at ANY browser zoom level (25% to 200%).
 * - 12 varied-size interactive Art Bubbles (4 inside bottle behind front glass reflections + 8 outside).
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
  const outerArtworks = selectedArtworks.slice(4, 12);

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

      {/* 3. RESTRAINED AIRY PAINTERLY CLOUDS (45% less cloud mass, breathable open blue sky) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[26%] z-10 h-[23%] overflow-hidden md:top-[28%] md:h-[22%]"
      >
        <div
          className={`absolute bottom-0 left-[-6%] w-[52vw] min-w-[300px] max-w-[640px] opacity-[0.72] ${
            reduce ? "" : "animate-cloud-a"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v33-cloud-left" className="h-auto w-full" />
        </div>
        <div
          className={`absolute bottom-[-6%] left-[38%] hidden w-[36vw] max-w-[480px] opacity-[0.44] md:block ${
            reduce ? "" : "animate-cloud-b"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v33-cloud-mid" flip className="h-auto w-full" />
        </div>
        <div
          className={`absolute right-[-5%] bottom-[-2%] w-[48vw] min-w-[260px] max-w-[580px] opacity-[0.64] ${
            reduce ? "" : "animate-cloud-b"
          }`}
        >
          <AiryPainterlyCloud idPrefix="v33-cloud-right" flip className="h-auto w-full" />
        </div>
      </div>

      {/* 3B. GRACEFUL LAYERED COASTAL SEABIRDS SOARING HIGH IN OPEN SKY */}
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
          <linearGradient id="v33SeaSurface" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#66bee4" />
            <stop offset="14%" stopColor="#3294c2" />
            <stop offset="44%" stopColor="#1b74a0" />
            <stop offset="82%" stopColor="#0f6087" />
            <stop offset="100%" stopColor="#0d5a7c" />
          </linearGradient>
          <linearGradient id="v33HorizonGlint" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="38%" stopColor="#fff8e4" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#fff3d2" stopOpacity="0.86" />
            <stop offset="72%" stopColor="#c4ecfc" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
          </linearGradient>
          <radialGradient id="v33SunPathShimmer" cx="47%" cy="10%" r="36%">
            <stop offset="0%" stopColor="#fff6dc" stopOpacity="0.54" />
            <stop offset="45%" stopColor="#d2f2ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#3294c2" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Distant horizon line -> deep ocean volume matching body #0d5e80 */}
        <rect x="0" y="28" width="1440" height="472" fill="url(#v33SeaSurface)" />
        {/* Warm sunlit sea horizon ribbon */}
        <rect x="0" y="28" width="1440" height="3.5" fill="url(#v33HorizonGlint)" />
        {/* Sun-path reflection shimmering below the sun */}
        <ellipse cx="676" cy="48" rx="340" ry="30" fill="url(#v33SunPathShimmer)" />
        {/* Gentle distant coastal wave swells */}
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

      {/* 4B. UNDERWATER VOLUMETRIC GOD RAYS & SUBTLE LIVING IDLE CREATURES (z-15, behind bubbles) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[49%] bottom-0 z-15 overflow-hidden md:top-[52%]"
      >
        {/* Volumetric diagonal sunlight shafts */}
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

        {/* Quiet drifting school of tiny sunlit fish in mid-depth water */}
        <div
          className={`absolute top-[42%] left-[12%] hidden w-[112px] md:block ${
            reduce ? "opacity-35" : "animate-hero-school-glide"
          }`}
        >
          <HeroUnderwaterFishSchool className="h-auto w-full" />
        </div>

        {/* Delicate mini translucent jellyfish bridging to the underwater book gallery */}
        <div
          className={`absolute top-[46%] left-[3.5%] hidden w-[46px] opacity-55 lg:block ${
            reduce ? "" : "animate-jelly-float"
          }`}
        >
          <HeroMiniJellyfish className="h-auto w-full" />
        </div>
      </div>

      {/* 5. WATERLINE-LOCKED RIGID BOTTLE STAGE (Anchored strictly to top: 52% desktop / 49% mobile -> 0px flying!) */}
      <div className="pointer-events-none absolute inset-x-0 top-[52%] z-20 mx-auto hidden h-0 max-w-[1440px] md:block">
        <div className="absolute -top-[308px] right-[7.5%] lg:-top-[326px] lg:right-[9.5%]">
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
        <div className="absolute -top-[184px] right-[11%] sm:right-[18%]">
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
            <linearGradient id="v33MeniscusLip" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e8faff" stopOpacity="0.88" />
              <stop offset="14%" stopColor="#7cd6f2" stopOpacity="0.62" />
              <stop offset="48%" stopColor="#2689b8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#166c96" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v33SnellRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#b6eeff" stopOpacity="0.18" />
              <stop offset="35%" stopColor="#ecfcff" stopOpacity="0.58" />
              <stop offset="70%" stopColor="#b4ecff" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#9ce4fb" stopOpacity="0.16" />
            </linearGradient>
          </defs>
          {/* Translucent cross-section water lip lapping directly across the submerged bottle lower half */}
          <path
            d="M 0,58 C 210,34 390,74 620,52 C 840,32 1050,72 1250,50 C 1345,40 1400,52 1440,56 L 1440,220 L 0,220 Z"
            fill="url(#v33MeniscusLip)"
          />
          {/* Subtle Snell's window underside refractive band */}
          <path
            d="M 0,66 C 215,44 395,82 620,62 C 845,42 1050,80 1250,58 C 1345,49 1400,60 1440,64 L 1440,78 C 1360,72 1280,68 1220,74 C 1020,92 820,56 610,76 C 380,96 205,60 0,80 Z"
            fill="url(#v33SnellRibbon)"
          />
          {/* Crisp sunlit meniscus surface crest */}
          <path
            d="M 0,58 C 210,34 390,74 620,52 C 840,32 1050,72 1250,50 C 1345,40 1400,52 1440,56"
            fill="none"
            stroke="#eefcff"
            strokeOpacity="0.9"
            strokeWidth="3"
          />
        </svg>
      </div>

      {/* 7. 60fps FULL-BLEED LIVING OPTICAL WATER CANVAS (Glitter, Meniscus, Caustics, Micro-Bubbles) */}
      <div className="pointer-events-none absolute inset-0 z-25">
        <div className="hidden h-full w-full md:block">
          <RealisticOceanCanvas
            waterlineRatio={0.52}
            bottleFocusX={0.73}
            bottleFocusY={0.62}
            sunGlitterX={0.47}
          />
        </div>
        <div className="h-full w-full md:hidden">
          <RealisticOceanCanvas
            waterlineRatio={0.49}
            bottleFocusX={0.58}
            bottleFocusY={0.6}
            sunGlitterX={0.7}
          />
        </div>
      </div>

      {/* 7B. ZERO-SEAM BOTTOM BATHYMETRY BLEND (dissolves god-rays & water canvas seamlessly into body ocean) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-25 h-[128px]"
        style={{
          background:
            "linear-gradient(180deg, rgba(13,90,124,0) 0%, rgba(13,90,124,0.58) 55%, #0d5a7c 100%)",
        }}
      />

      {/* 8. WATERLINE-LOCKED OUTER UNDERWATER ART BUBBLES (Anchored to EXACT same 52%/49% waterline -> 0px drift!) */}
      <div className="pointer-events-none absolute inset-x-0 top-[52%] z-30 mx-auto hidden h-0 max-w-[1440px] md:block">
        {EMPTY_OCEAN_BUBBLES_DESKTOP.map((eb, idx) => (
          <EmptyGlassBubble
            key={`eb-dt-${idx}`}
            {...eb}
            reduce={Boolean(reduce)}
          />
        ))}

        {OCEAN_OUTER_SLOTS_DESKTOP.map((slot, idx) => {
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
        {OCEAN_OUTER_SLOTS_MOBILE.map((slot, idx) => {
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
