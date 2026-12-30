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

interface BubbleSlot {
  leftPct: number;
  topPct: number;
  sizePct: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
  insideBottle?: boolean;
}

/**
 * 4 Live Art Bubbles nested strictly INSIDE the bottle's interior cavity
 * (positioned inside the 360x560 bottle coordinate frame, behind the front glass specular layer!).
 */
const BOTTLE_INNER_SLOTS: BubbleSlot[] = [
  { leftPct: 39, topPct: 45, sizePct: 26, bobClass: "animate-bubble-bob-a", delay: "0s", insideBottle: true },
  { leftPct: 63, topPct: 50, sizePct: 24, bobClass: "animate-bubble-bob-b", delay: "1.1s", insideBottle: true },
  { leftPct: 38, topPct: 69, sizePct: 26, bobClass: "animate-bubble-bob-c", delay: "0.6s", insideBottle: true },
  { leftPct: 62, topPct: 74, sizePct: 25, bobClass: "animate-bubble-bob-a", delay: "1.7s", insideBottle: true },
];

/**
 * 4 Underwater Art Bubbles floating around the bottle in the full-bleed Ocean Blue volume.
 */
const OCEAN_OUTER_SLOTS_DESKTOP: BubbleSlot[] = [
  { leftPct: 38, topPct: 72, sizePct: 7.4, bobClass: "animate-bubble-bob-b", delay: "0.4s" },
  { leftPct: 49, topPct: 84, sizePct: 7.8, bobClass: "animate-bubble-bob-c", delay: "1.5s" },
  { leftPct: 88, topPct: 77, sizePct: 7.5, bobClass: "animate-bubble-bob-a", delay: "2.1s" },
  { leftPct: 81, topPct: 90, sizePct: 5.4, bobClass: "animate-bubble-bob-b", delay: "0.9s" },
];

const OCEAN_OUTER_SLOTS_MOBILE: BubbleSlot[] = [
  { leftPct: 18, topPct: 68, sizePct: 17.5, bobClass: "animate-bubble-bob-b", delay: "0.5s" },
  { leftPct: 32, topPct: 84, sizePct: 18.0, bobClass: "animate-bubble-bob-a", delay: "1.2s" },
  { leftPct: 82, topPct: 78, sizePct: 17.0, bobClass: "animate-bubble-bob-c", delay: "1.8s" },
  { leftPct: 63, topPct: 89, sizePct: 14.0, bobClass: "animate-bubble-bob-b", delay: "0.9s" },
];

const EMPTY_OCEAN_BUBBLES: Array<{
  leftPct: number;
  topPct: number;
  sizePx: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
}> = [
  { leftPct: 16, topPct: 73, sizePx: 22, bobClass: "animate-bubble-bob-c", delay: "0.7s" },
  { leftPct: 26, topPct: 84, sizePx: 38, bobClass: "animate-bubble-bob-a", delay: "1.9s" },
  { leftPct: 43, topPct: 64, sizePx: 18, bobClass: "animate-bubble-bob-b", delay: "1.3s" },
  { leftPct: 58, topPct: 90, sizePx: 24, bobClass: "animate-bubble-bob-a", delay: "0.3s" },
  { leftPct: 93, topPct: 69, sizePx: 26, bobClass: "animate-bubble-bob-c", delay: "2.4s" },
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
  const pool = upright.length >= 8 ? upright : allItems;

  const ranked = [...pool].sort((a, b) => {
    const score = (art: Artwork) => {
      const meta = `${art.medium} ${art.series} ${art.title}`.toLowerCase();
      if (meta.includes("infographic") || meta.includes("siklus")) return 4;
      if (meta.includes("shirt") || meta.includes("kaos")) return 3;
      if (meta.includes("colored pencil")) return 0;
      if (meta.includes("watercolor")) return 1;
      if (meta.includes("black and white") || meta.includes("bnw")) return 2;
      return 2;
    };
    return score(a) - score(b);
  });

  if (picked.length < 8 && ranked.length > 0) {
    const needed = 8 - picked.length;
    const step = ranked.length / Math.max(1, needed);
    for (let i = 0; i < needed; i++) {
      const idx = Math.min(ranked.length - 1, Math.floor(i * step));
      pushUnique(ranked[idx]);
    }
    for (const item of ranked) {
      if (picked.length >= 8) break;
      pushUnique(item);
    }
  }

  return picked.slice(0, 8);
}

/**
 * Interactive Iridescent Glass Art Bubble:
 * - When `insideBottle` is true, renders with slightly softer underwater/glass tint
 *   because the bottle's front glass reflection layer sits OVER it (`z-30`).
 */
const FloatingArtBubble = memo(function FloatingArtBubble({
  art,
  slot,
  sizesAttr,
  reduce,
  onInspect,
  onHoverChange,
}: {
  art: Artwork;
  slot: BubbleSlot;
  sizesAttr: string;
  reduce: boolean;
  onInspect: (art: Artwork) => void;
  onHoverChange: (art: Artwork | null) => void;
}) {
  const rotDeg = normalizeRotationDeg(art.rotation);

  return (
    <div
      style={{
        left: `${slot.leftPct}%`,
        top: `${slot.topPct}%`,
        width: `${slot.sizePct}%`,
      }}
      className="pointer-events-auto absolute aspect-square -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={reduce ? "h-full w-full" : `${slot.bobClass} h-full w-full`}
        style={reduce ? undefined : { animationDelay: slot.delay }}
      >
        <button
          type="button"
          onClick={() => onInspect(art)}
          onMouseEnter={() => onHoverChange(art)}
          onMouseLeave={() => onHoverChange(null)}
          onFocus={() => onHoverChange(art)}
          onBlur={() => onHoverChange(null)}
          aria-label={`Inspect ${art.title}`}
          className="group relative block h-full w-full cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/85"
        >
          <span
            className={`relative block h-full w-full overflow-hidden rounded-full transition-transform duration-500 ease-out will-change-transform ${
              reduce
                ? ""
                : "group-hover:-translate-y-1 group-hover:scale-[1.09] group-active:scale-[0.98]"
            }`}
            style={{
              boxShadow: slot.insideBottle
                ? "0 6px 18px -6px rgba(4, 34, 56, 0.34), inset 0 0 8px rgba(255, 255, 255, 0.45), inset 2px 3px 8px rgba(208, 246, 255, 0.5), inset -2px -3px 8px rgba(178, 152, 236, 0.25)"
                : "0 12px 28px -10px rgba(3, 28, 46, 0.44), inset 0 0 12px rgba(255, 255, 255, 0.52), inset 4px 5px 12px rgba(206, 246, 255, 0.58), inset -4px -5px 12px rgba(190, 154, 242, 0.34)",
            }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 36% 32%, rgba(255,255,255,0.26) 0%, rgba(180,236,252,0.14) 62%, rgba(14,88,128,0.22) 100%)",
              }}
            />

            <span
              className="absolute inset-[2.5%] overflow-hidden rounded-full"
              style={{
                maskImage:
                  "radial-gradient(circle, black 72%, rgba(0,0,0,0.88) 86%, rgba(0,0,0,0.26) 96%, transparent 100%)",
                WebkitMaskImage:
                  "radial-gradient(circle, black 72%, rgba(0,0,0,0.88) 86%, rgba(0,0,0,0.26) 96%, transparent 100%)",
              }}
            >
              <span
                className="relative block h-full w-full"
                style={rotDeg !== 0 ? getArtworkRotationStyle(rotDeg) : undefined}
              >
                <Image
                  src={art.image}
                  alt={art.title}
                  fill
                  draggable={false}
                  sizes={sizesAttr}
                  unoptimized={isExternalUnoptimizedUrl(art.image)}
                  className={`pointer-events-none select-none object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06] group-hover:opacity-100 ${
                    slot.insideBottle ? "opacity-[0.88]" : "opacity-[0.94]"
                  }`}
                />
              </span>
            </span>

            {/* Iridescent Fresnel Soap-Film Rim */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, transparent 72%, rgba(255,255,255,0.14) 84%, rgba(154,238,255,0.44) 91%, rgba(244,186,236,0.4) 96%, rgba(255,255,255,0.88) 100%)",
              }}
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[8%] left-[14%] h-[22%] w-[40%] -rotate-[28deg] rounded-full opacity-92"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 42%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.48) 52%, transparent 78%)",
              }}
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[29%] left-[12%] h-[8%] w-[8%] rounded-full bg-white/88 blur-[0.4px]"
            />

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

function EmptyGlassBubble({
  leftPct,
  topPct,
  sizePx,
  bobClass,
  delay,
  reduce,
}: {
  leftPct: number;
  topPct: number;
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
        top: `${topPct}%`,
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
          className="relative block h-full w-full rounded-full border border-white/55"
          style={{
            background:
              "radial-gradient(circle at 34% 30%, rgba(255,255,255,0.62) 0%, rgba(188,238,252,0.16) 46%, rgba(154,224,248,0.28) 82%, rgba(240,210,248,0.32) 100%)",
            boxShadow:
              "inset 2px 3px 8px rgba(255,255,255,0.65), inset -2px -3px 7px rgba(14,88,128,0.25)",
          }}
        >
          <span className="absolute top-[15%] left-[20%] h-[22%] w-[34%] -rotate-[28deg] rounded-full bg-white/85 blur-[0.4px]" />
        </span>
      </div>
    </div>
  );
}

/**
 * Code-Designed Full-Bleed Painterly Cumulus Cloud Bank for Horizon Depth (100% vector, 0px pasted images).
 */
function HorizonCloudBank({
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
      viewBox="0 0 720 220"
      fill="none"
      preserveAspectRatio="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`${idPrefix}-lit`} x1="30%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.94" />
          <stop offset="55%" stopColor="#ecf7fe" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#cde8f8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-shade`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#e4f2fb" stopOpacity="0.72" />
          <stop offset="70%" stopColor="#b9dcf2" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#9ecce9" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0 205 C42 156, 98 134, 152 146 C188 86, 256 54, 328 72 C368 28, 444 24, 496 66 C546 58, 594 84, 622 126 C662 124, 696 148, 720 186 L720 220 L0 220 Z"
        fill={`url(#${idPrefix}-lit)`}
      />
      <path
        d="M0 214 C72 174, 148 164, 218 182 C276 140, 356 130, 424 158 C482 146, 548 158, 608 188 C652 182, 690 192, 720 212 L720 220 L0 220 Z"
        fill={`url(#${idPrefix}-shade)`}
      />
    </svg>
  );
}

/**
 * Signature Rigid-Body Celestial Sun Anchor (0px zoom drift).
 */
function HeroCelestialSunAnchor({
  positionClass,
  compact = false,
}: {
  positionClass: string;
  compact?: boolean;
}) {
  return (
    <div
      data-sun-anchor="true"
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 h-0 w-0 ${positionClass}`}
    >
      <div
        data-sun-corona="true"
        className={`absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 ${
          compact ? "h-[280px] w-[340px]" : "h-[460px] w-[580px] lg:h-[560px] lg:w-[700px]"
        }`}
      >
        <div
          className="animate-sun-breathe h-full w-full rounded-full mix-blend-screen"
          style={{
            background:
              "radial-gradient(ellipse 50% 48% at 50% 50%, rgba(255, 248, 224, 0.84) 0%, rgba(252, 218, 148, 0.42) 28%, rgba(240, 184, 112, 0.14) 55%, rgba(160, 212, 240, 0) 76%)",
          }}
        />
      </div>

      <div className="absolute top-0 left-0 h-0 w-0">
        <div
          className={`absolute top-0 left-0 origin-top -translate-x-1/2 rotate-[26deg] ${
            compact ? "h-[380px] w-[130px]" : "h-[600px] w-[220px]"
          }`}
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.38) 65%, transparent 98%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 18%, rgba(0,0,0,0.38) 65%, transparent 98%)",
          }}
        >
          <div
            className="animate-sunbeam-a h-full w-full mix-blend-screen"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 248, 224, 0.14) 24%, rgba(255, 252, 238, 0.36) 50%, rgba(255, 248, 224, 0.14) 76%, transparent 100%)",
            }}
          />
        </div>

        <div
          className={`absolute top-0 left-0 origin-top -translate-x-1/2 rotate-[-16deg] ${
            compact ? "h-[360px] w-[110px]" : "h-[540px] w-[180px]"
          }`}
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 18%, rgba(0,0,0,0.34) 64%, transparent 98%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.8) 18%, rgba(0,0,0,0.34) 64%, transparent 98%)",
          }}
        >
          <div
            className="animate-sunbeam-b h-full w-full mix-blend-screen"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 245, 214, 0.12) 25%, rgba(255, 250, 232, 0.3) 50%, rgba(255, 245, 214, 0.12) 75%, transparent 100%)",
            }}
          />
        </div>
      </div>

      <div
        className={`absolute opacity-48 blur-[4px] ${
          compact
            ? "top-[-20px] left-[-74px] w-[168px]"
            : "top-[-28px] left-[-96px] w-[225px] lg:top-[-34px] lg:left-[-112px] lg:w-[270px]"
        }`}
      >
        <div className="animate-cloud-b h-full w-full" style={{ animationDuration: "38s" }}>
          <SoftCloud idPrefix={compact ? "v32-sun-mb-b" : "v32-sun-dt-b"} backlit className="h-auto w-full" />
        </div>
      </div>

      <div
        data-sun-orb="true"
        className={`absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 ${
          compact ? "h-[118px] w-[118px]" : "h-[156px] w-[156px] lg:h-[188px] lg:w-[188px]"
        }`}
      >
        <div
          className="animate-sun-breathe h-full w-full rounded-full mix-blend-screen"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(255,255,252,0.98) 0%, rgba(255,248,224,0.94) 24%, rgba(255,222,152,0.62) 44%, rgba(248,192,102,0.22) 66%, rgba(248,192,102,0) 100%)",
          }}
        />
      </div>

      <div
        className={`absolute opacity-66 blur-[3px] ${
          compact
            ? "top-[6px] left-[-48px] w-[178px]"
            : "top-[10px] left-[-62px] w-[238px] lg:top-[12px] lg:left-[-74px] lg:w-[288px]"
        }`}
      >
        <div className="animate-cloud-a h-full w-full">
          <SoftCloud idPrefix={compact ? "v32-sun-mb-v" : "v32-sun-dt-v"} backlit className="h-auto w-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * 3-Layer Code-Designed Glass Apothecary Bottle Stage:
 * - LAYER A (z-10): Back glass silhouette, cork stopper, & interior ocean water fill.
 * - LAYER B (z-20): 4 Live Interactive Art Bubbles physically trapped INSIDE the bottle cavity!
 * - LAYER C (z-30, pointer-events-none): Front glass specular reflections, curved wall rim,
 *   and internal water meniscus line rendered OVER the bubbles so they unmistakably sit INSIDE!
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
      className={`relative aspect-[360/560] rotate-[22deg] select-none ${
        compact ? "w-[228px] sm:w-[260px]" : "w-[300px] lg:w-[350px] xl:w-[385px]"
      }`}
    >
      {/* LAYER A (z-10): Back Glass Wall, Natural Cork Stopper & Interior Water Volume */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      >
        <defs>
          <linearGradient id={`corkGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9d7349" />
            <stop offset="35%" stopColor="#d8af7f" />
            <stop offset="72%" stopColor="#b8895a" />
            <stop offset="100%" stopColor="#7a5532" />
          </linearGradient>
          <linearGradient id={`bottleBackGlass-${uid}`} x1="15%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor="#e8f7ff" stopOpacity="0.46" />
            <stop offset="40%" stopColor="#a6dcf6" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#46a8d2" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#0f5c84" stopOpacity="0.42" />
          </linearGradient>
          <linearGradient id={`bottleInnerWater-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7ad6f2" stopOpacity="0.46" />
            <stop offset="35%" stopColor="#2692c2" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#0c547a" stopOpacity="0.62" />
          </linearGradient>
          <clipPath id={`bottleInteriorClip-${uid}`}>
            <path d="M 142,108 L 218,108 L 222,164 C 224,186 286,204 294,264 L 296,474 C 296,506 254,522 180,522 C 106,522 64,506 64,474 L 66,264 C 74,204 136,186 138,164 Z" />
          </clipPath>
        </defs>

        {/* Soft outer drop shadow under submerged glass belly */}
        <ellipse cx="184" cy="516" rx="112" ry="20" fill="#06314c" fillOpacity="0.26" />

        {/* Porous Natural Cork Stopper */}
        <path
          d="M 144,34 C 144,24 216,24 216,34 L 209,112 L 151,112 Z"
          fill={`url(#corkGrad-${uid})`}
        />
        <ellipse cx="180" cy="34" rx="36" ry="8" fill="#e5c398" />
        <g fill="#6d4827" fillOpacity="0.34">
          <circle cx="164" cy="54" r="2.2" />
          <circle cx="188" cy="48" r="1.8" />
          <circle cx="174" cy="68" r="2.4" />
          <circle cx="196" cy="72" r="2.0" />
          <circle cx="160" cy="84" r="1.7" />
          <circle cx="184" cy="90" r="2.3" />
          <circle cx="198" cy="58" r="1.5" />
        </g>

        {/* Glass Neck Lip */}
        <rect
          x="130"
          y="98"
          width="100"
          height="20"
          rx="9"
          fill="#d9f2fe"
          fillOpacity="0.52"
          stroke="#ffffff"
          strokeOpacity="0.78"
          strokeWidth="2"
        />

        {/* Main Bottle Back Glass Body */}
        <path
          d="M 138,116 L 222,116 L 226,164 C 228,186 296,204 304,266 L 306,478 C 306,514 260,532 180,532 C 100,532 54,514 54,478 L 56,266 C 64,204 132,186 134,164 Z"
          fill={`url(#bottleBackGlass-${uid})`}
        />

        {/* Interior Water Volume (tilted counter-level inside the 22deg tilted bottle!) */}
        <g clipPath={`url(#bottleInteriorClip-${uid})`}>
          <path
            d="M 34,304 C 110,292 224,316 326,300 L 326,540 L 34,540 Z"
            fill={`url(#bottleInnerWater-${uid})`}
          />
          <ellipse
            cx="180"
            cy="304"
            rx="124"
            ry="13"
            fill="#c6f2ff"
            fillOpacity="0.34"
          />
        </g>
      </svg>

      {/* LAYER B (z-20): 4 Live Art Bubbles Physically Trapped INSIDE the Glass Cavity */}
      <div
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          clipPath: "inset(22% 16% 7% 16% round 32% 32% 18% 18%)",
        }}
      >
        {BOTTLE_INNER_SLOTS.map((slot, idx) => {
          const art = artworks[idx];
          if (!art) return null;
          return (
            <FloatingArtBubble
              key={`inner-art-${art.id}-${idx}`}
              art={art}
              slot={slot}
              sizesAttr={compact ? "72px" : "104px"}
              reduce={reduce}
              onInspect={onInspect}
              onHoverChange={onHoverChange}
            />
          );
        })}
      </div>

      {/* LAYER C (z-30, pointer-events-none): Front Glass Specular Reflections, Thickness Rim & Meniscus OVER the Bubbles! */}
      <svg
        viewBox="0 0 360 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      >
        <defs>
          <linearGradient id={`frontGlassSheen-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
            <stop offset="18%" stopColor="#e8f9ff" stopOpacity="0.16" />
            <stop offset="76%" stopColor="#d8f4ff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.46" />
          </linearGradient>
          <linearGradient id={`glassBottomRim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#bceeff" stopOpacity="0.12" />
            <stop offset="70%" stopColor="#9ce4fa" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.72" />
          </linearGradient>
        </defs>

        {/* Subtle front glass reflection film passing directly over the bubbles */}
        <path
          d="M 138,116 L 222,116 L 226,164 C 228,186 296,204 304,266 L 306,478 C 306,514 260,532 180,532 C 100,532 54,514 54,478 L 56,266 C 64,204 132,186 134,164 Z"
          fill={`url(#frontGlassSheen-${uid})`}
          stroke="#ffffff"
          strokeOpacity="0.68"
          strokeWidth="2.4"
        />

        {/* Crisp Curved Left Shoulder Specular Window Reflection (passes in front of upper-left bubble) */}
        <path
          d="M 86,268 C 90,224 128,200 144,186 M 78,292 L 78,464"
          stroke="#ffffff"
          strokeOpacity="0.76"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M 102,248 C 106,226 126,210 142,198 M 96,312 L 96,434"
          stroke="#ffffff"
          strokeOpacity="0.34"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Right Rim Specular Highlight */}
        <path
          d="M 274,232 C 288,248 292,268 292,292 L 292,462"
          stroke="#e6f9ff"
          strokeOpacity="0.56"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Interior Water Meniscus Line Drawn IN FRONT of the Bubbles */}
        <path
          d="M 65,305 C 122,318 236,316 295,301"
          stroke="#e8fbff"
          strokeOpacity="0.82"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M 74,300 C 132,292 228,294 288,302"
          stroke="#ffffff"
          strokeOpacity="0.44"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Thick Refracting Glass Base */}
        <path
          d="M 62,480 C 66,510 112,526 180,526 C 248,526 294,510 298,480 C 282,498 238,506 180,506 C 122,506 78,498 62,480 Z"
          fill={`url(#glassBottomRim-${uid})`}
        />
        <ellipse
          cx="180"
          cy="498"
          rx="96"
          ry="11"
          stroke="#e6fbff"
          strokeOpacity="0.48"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

function HeroEditorialMasthead({
  site,
  reduce,
  compact = false,
}: {
  site: SiteSettings;
  reduce: boolean;
  compact?: boolean;
}) {
  const rawPrefix = (site.heroPrefix || "Illustration &").trim();
  const hasAmpAtEnd = rawPrefix.endsWith("&");
  const topLineText = hasAmpAtEnd
    ? rawPrefix.slice(0, -1).trim()
    : rawPrefix;

  return (
    <div className={compact ? "max-w-[92%]" : "max-w-[540px] lg:max-w-[640px]"}>
      <div className="overflow-hidden">
        <motion.h1
          initial={reduce ? false : { y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 0.9, ease: EASE_OCEAN }}
          className="typo-hero-title font-display font-semibold tracking-tight text-[#0d2a44] drop-shadow-[0_1px_18px_rgba(255,255,255,0.45)]"
        >
          <span className="block leading-[1.02]">{topLineText}</span>
          <span className="mt-0.5 block leading-[1.06]">
            {hasAmpAtEnd && (
              <span className="mr-2 font-display font-normal italic text-[#0d2a44] sm:mr-2.5">
                &amp;
              </span>
            )}
            <span className="inline-block pb-1 italic font-medium text-[#1b7a8e]">
              {site.heroAccent || "Fine"}
            </span>{" "}
            <span>{site.heroSuffix || "Art"}</span>
          </span>
        </motion.h1>
      </div>

      {site.heroSubtitle && (
        <motion.p
          initial={reduce ? false : { y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.14, ease: EASE_OCEAN }}
          className="typo-hero-sub mt-3 max-w-[46ch] font-medium tracking-[0.01em] text-[#153954] drop-shadow-[0_1px_10px_rgba(255,255,255,0.52)] sm:mt-4"
        >
          {site.heroSubtitle}
        </motion.p>
      )}
    </div>
  );
}

/**
 * V32 100% Code-Designed Full-Bleed Over-Under Ocean Bottle Split-Shot Hero:
 * - ZERO pasted JPEG/WebP backgrounds - sky, cumulus clouds, horizon swells,
 *   50/50 split-shot meniscus, 60fps canvas water caustics, and 3-layer glass bottle
 *   are all engineered 100% full-bleed (`w-full`, edge-to-edge at ANY zoom level!).
 * - Bubbles inside the bottle are sandwiched behind the front glass specular layer (`z-30`)
 *   and behind the hero foreground waterline (`z-25`) so they truly sit INSIDE the bottle!
 */
export function OceanBottleSplitHero({
  site,
  artworks,
  onInspect,
}: OceanBottleSplitHeroProps) {
  const reduce = useReducedMotion();
  const [hoveredArt, setHoveredArt] = useState<Artwork | null>(null);

  const bubbleArtworks = useMemo(
    () => selectBubbleArtworks(artworks, site.heroArtworkIds),
    [artworks, site.heroArtworkIds]
  );

  const innerArtworks = bubbleArtworks.slice(0, 4);
  const outerArtworks = bubbleArtworks.slice(4, 8);

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-x-clip"
      style={{
        maskImage:
          "linear-gradient(180deg, black 0%, black 78%, rgba(0,0,0,0.74) 88%, rgba(0,0,0,0.24) 96%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(180deg, black 0%, black 78%, rgba(0,0,0,0.74) 88%, rgba(0,0,0,0.24) 96%, transparent 100%)",
      }}
    >
      {/* 1. FULL-BLEED 100vw SKY + 50/50 OCEAN BASE GRADIENT (Zero pasted image, 0px gaps at 2880px+!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #6db0df 0%, #9cd0f1 28%, #cde9fa 52%, #2b8cba 55%, #166c96 74%, #0d5e80 100%)",
        }}
      />

      {/* 2. FULL-BLEED CODE-DESIGNED HORIZON CUMULUS CLOUDS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[29%] h-[25%] overflow-hidden md:top-[31%] md:h-[24%]"
      >
        <div className="animate-cloud-a absolute bottom-0 -left-[4%] h-full w-[52%] opacity-90">
          <HorizonCloudBank idPrefix="hc-l" className="h-full w-full" />
        </div>
        <div className="animate-cloud-b absolute right-[-4%] bottom-0 h-[92%] w-[50%] opacity-86">
          <HorizonCloudBank idPrefix="hc-r" flip className="h-full w-full" />
        </div>
        <div className="absolute bottom-0 left-[28%] hidden h-[68%] w-[44%] opacity-52 md:block">
          <HorizonCloudBank idPrefix="hc-c" className="h-full w-full" />
        </div>
      </div>

      {/* 3. SIGNATURE RIGID-BODY CELESTIAL SUN ANCHOR */}
      {site.showAtmosphere !== false && (
        <>
          <div className="hidden md:block">
            <HeroCelestialSunAnchor positionClass="left-[47%] top-[18%]" />
          </div>
          <div className="md:hidden">
            <HeroCelestialSunAnchor positionClass="right-[16%] top-[13%]" compact />
          </div>
        </>
      )}

      {/* 4. FULL-BLEED DISTANT SEA SURFACE & UNDERWATER BASE (100vw edge-to-edge) */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[48%] h-[52%] w-full md:top-[51%] md:h-[49%]"
      >
        <defs>
          <linearGradient id="v32SeaSurface" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#66b6dc" />
            <stop offset="18%" stopColor="#3590bd" />
            <stop offset="45%" stopColor="#1c74a0" />
            <stop offset="100%" stopColor="#0d5e80" />
          </linearGradient>
          <linearGradient id="v32HorizonGlint" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="32%" stopColor="#f2fbff" stopOpacity="0.58" />
            <stop offset="68%" stopColor="#c4ecfc" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        {/* Flat distant horizon line -> deep ocean volume */}
        <rect x="0" y="32" width="1440" height="468" fill="url(#v32SeaSurface)" />
        {/* Crisp sunlit sea horizon ribbon */}
        <rect x="0" y="32" width="1440" height="4" fill="url(#v32HorizonGlint)" />
        {/* Subtle distant ocean wave swells */}
        <path
          d="M 0,58 Q 220,44 460,58 T 940,56 T 1440,54 L 1440,94 L 0,94 Z"
          fill="#4ca8d2"
          fillOpacity="0.38"
        />
        <path
          d="M 0,74 Q 280,62 560,76 T 1120,72 T 1440,76 L 1440,122 L 0,122 Z"
          fill="#1b74a0"
          fillOpacity="0.48"
        />
      </svg>

      {/* 5. CODE-DESIGNED 3-LAYER GLASS BOTTLE + INNER ART BUBBLES (Straddling the 50/50 Waterline!) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto h-full max-w-[1440px]">
        <div className="hidden md:block">
          <div className="absolute top-[19%] right-[7%] lg:right-[9%]">
            <LayeredGlassBottle
              uid="desk"
              artworks={innerArtworks}
              reduce={Boolean(reduce)}
              onInspect={onInspect}
              onHoverChange={setHoveredArt}
            />
          </div>
        </div>
        <div className="md:hidden">
          <div className="absolute top-[33%] right-[12%] sm:right-[18%]">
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
      </div>

      {/* 6. FOREGROUND 50/50 OVER-UNDER WATERLINE CROSS-SECTION PASSING IN FRONT OF BOTTLE (z-25)! */}
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[49%] z-25 h-[22%] w-full md:top-[53%] md:h-[21%]"
      >
        <defs>
          <linearGradient id="v32MeniscusLip" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#dff8ff" stopOpacity="0.88" />
            <stop offset="16%" stopColor="#72d0ee" stopOpacity="0.62" />
            <stop offset="52%" stopColor="#2586b4" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#166c96" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Translucent cross-section water lip lapping across the submerged bottle lower half */}
        <path
          d="M 0,64 C 210,36 380,82 610,56 C 830,32 1040,78 1240,54 C 1340,42 1400,56 1440,62 L 1440,240 L 0,240 Z"
          fill="url(#v32MeniscusLip)"
        />
        <path
          d="M 0,64 C 210,36 380,82 610,56 C 830,32 1040,78 1240,54 C 1340,42 1400,56 1440,62"
          fill="none"
          stroke="#e8fbff"
          strokeOpacity="0.85"
          strokeWidth="3.2"
        />
      </svg>

      {/* 7. 60fps FULL-BLEED LIVING OPTICAL WATER CANVAS (Glitter, Meniscus, Caustics, Micro-Bubbles) */}
      <div className="pointer-events-none absolute inset-0 z-25">
        <div className="hidden h-full w-full md:block">
          <RealisticOceanCanvas
            waterlineRatio={0.57}
            bottleFocusX={0.72}
            bottleFocusY={0.65}
            sunGlitterX={0.28}
          />
        </div>
        <div className="h-full w-full md:hidden">
          <RealisticOceanCanvas
            waterlineRatio={0.52}
            bottleFocusX={0.58}
            bottleFocusY={0.62}
            sunGlitterX={0.24}
          />
        </div>
      </div>

      {/* 8. OUTER UNDERWATER INTERACTIVE ART BUBBLES + EMPTY GLASS BUBBLES */}
      <div className="pointer-events-none absolute inset-0 z-30 mx-auto max-w-[1440px]">
        {EMPTY_OCEAN_BUBBLES.map((eb, idx) => (
          <EmptyGlassBubble
            key={`eb-${idx}`}
            {...eb}
            reduce={Boolean(reduce)}
          />
        ))}

        {/* Desktop outer underwater bubbles */}
        <div className="hidden h-full w-full md:block">
          {OCEAN_OUTER_SLOTS_DESKTOP.map((slot, idx) => {
            const art = outerArtworks[idx];
            if (!art) return null;
            return (
              <FloatingArtBubble
                key={`dt-out-${art.id}-${idx}`}
                art={art}
                slot={slot}
                sizesAttr="(max-width: 1280px) 110px, 140px"
                reduce={Boolean(reduce)}
                onInspect={onInspect}
                onHoverChange={setHoveredArt}
              />
            );
          })}
        </div>

        {/* Mobile outer underwater bubbles */}
        <div className="h-full w-full md:hidden">
          {OCEAN_OUTER_SLOTS_MOBILE.map((slot, idx) => {
            const art = outerArtworks[idx];
            if (!art) return null;
            return (
              <FloatingArtBubble
                key={`mb-out-${art.id}-${idx}`}
                art={art}
                slot={slot}
                sizesAttr="96px"
                reduce={Boolean(reduce)}
                onInspect={onInspect}
                onHoverChange={setHoveredArt}
              />
            );
          })}
        </div>
      </div>

      {/* 9. CRISP EDITORIAL MASTHEAD IN TOP-LEFT SUNLIT SKY */}
      <div className="pointer-events-none relative z-30 mx-auto max-w-[1380px] px-5 pt-24 sm:px-10 md:pt-32">
        <HeroEditorialMasthead site={site} reduce={Boolean(reduce)} />
      </div>

      {/* Floating Glass Caption Pill on Bubble Hover */}
      {hoveredArt && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-6 left-6 z-40 hidden max-w-[280px] rounded-full border border-white/35 bg-[#082c44]/78 px-4 py-2 text-left shadow-lg backdrop-blur-md transition-opacity duration-200 md:block"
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
