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
 * Exact percentage slots locked to the 16:9 desktop photorealistic bottle plate
 * (`hero-ocean-bottle-desktop.webp`, 1344x756):
 * - First 4 bubbles float organically INSIDE the crystal-clear glass bottle
 *   (upper shoulder + submerged belly).
 * - Next 4 bubbles float underwater in the sunlit ocean blue around the bottle.
 */
const DESKTOP_ART_SLOTS: BubbleSlot[] = [
  { leftPct: 66.2, topPct: 45.2, sizePct: 7.4, bobClass: "animate-bubble-bob-a", delay: "0s", insideBottle: true },
  { leftPct: 74.2, topPct: 43.2, sizePct: 7.5, bobClass: "animate-bubble-bob-b", delay: "1.1s", insideBottle: true },
  { leftPct: 62.5, topPct: 64.8, sizePct: 8.0, bobClass: "animate-bubble-bob-c", delay: "0.6s", insideBottle: true },
  { leftPct: 70.8, topPct: 68.2, sizePct: 8.1, bobClass: "animate-bubble-bob-a", delay: "1.8s", insideBottle: true },
  { leftPct: 44.2, topPct: 71.8, sizePct: 7.9, bobClass: "animate-bubble-bob-b", delay: "0.4s" },
  { leftPct: 53.0, topPct: 84.5, sizePct: 8.2, bobClass: "animate-bubble-bob-c", delay: "1.5s" },
  { leftPct: 84.6, topPct: 77.2, sizePct: 8.0, bobClass: "animate-bubble-bob-a", delay: "2.2s" },
  { leftPct: 77.8, topPct: 89.2, sizePct: 5.7, bobClass: "animate-bubble-bob-b", delay: "0.9s" },
];

const DESKTOP_EMPTY_BUBBLES: Array<{
  leftPct: number;
  topPct: number;
  sizePct: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
}> = [
  { leftPct: 33.4, topPct: 74.5, sizePct: 2.3, bobClass: "animate-bubble-bob-c", delay: "0.7s" },
  { leftPct: 40.2, topPct: 86.2, sizePct: 3.8, bobClass: "animate-bubble-bob-a", delay: "1.9s" },
  { leftPct: 68.4, topPct: 54.0, sizePct: 2.4, bobClass: "animate-bubble-bob-b", delay: "1.3s" },
  { leftPct: 91.2, topPct: 71.0, sizePct: 2.2, bobClass: "animate-bubble-bob-c", delay: "2.4s" },
  { leftPct: 61.8, topPct: 91.5, sizePct: 2.0, bobClass: "animate-bubble-bob-a", delay: "0.3s" },
];

/**
 * Exact percentage slots locked to the 9:16 mobile portrait bottle plate
 * (`hero-ocean-bottle-mobile.webp`, 756x1344):
 * - First 3 bubbles sit inside the tilted glass bottle chamber.
 * - Next 4 bubbles drift cleanly in the sunlit Ocean Blue volume around it.
 */
const MOBILE_ART_SLOTS: BubbleSlot[] = [
  { leftPct: 59.5, topPct: 50.6, sizePct: 16.0, bobClass: "animate-bubble-bob-a", delay: "0s", insideBottle: true },
  { leftPct: 51.0, topPct: 63.4, sizePct: 16.6, bobClass: "animate-bubble-bob-b", delay: "1.2s", insideBottle: true },
  { leftPct: 64.2, topPct: 58.6, sizePct: 14.6, bobClass: "animate-bubble-bob-c", delay: "0.6s", insideBottle: true },
  { leftPct: 22.5, topPct: 66.5, sizePct: 18.0, bobClass: "animate-bubble-bob-b", delay: "1.6s" },
  { leftPct: 35.0, topPct: 80.5, sizePct: 18.5, bobClass: "animate-bubble-bob-a", delay: "0.8s" },
  { leftPct: 78.5, topPct: 75.0, sizePct: 17.2, bobClass: "animate-bubble-bob-c", delay: "2.0s" },
  { leftPct: 62.5, topPct: 85.8, sizePct: 14.5, bobClass: "animate-bubble-bob-b", delay: "1.1s" },
];

const MOBILE_EMPTY_BUBBLES: Array<{
  leftPct: number;
  topPct: number;
  sizePct: number;
  bobClass: "animate-bubble-bob-a" | "animate-bubble-bob-b" | "animate-bubble-bob-c";
  delay: string;
}> = [
  { leftPct: 15.5, topPct: 77.5, sizePct: 6.4, bobClass: "animate-bubble-bob-a", delay: "0.5s" },
  { leftPct: 83.5, topPct: 63.5, sizePct: 5.2, bobClass: "animate-bubble-bob-c", delay: "1.4s" },
  { leftPct: 48.0, topPct: 75.5, sizePct: 5.8, bobClass: "animate-bubble-bob-b", delay: "2.1s" },
];

/**
 * Curates 8 visually diverse, upright artworks for the floating glass bubbles,
 * respecting explicit Studio heroArtworkIds first, then sampling fine-art highlights.
 */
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
 * Pure CSS Photorealistic Iridescent Soap/Glass Art Bubble:
 * - Soft spherical radial edge mask so the painting floats inside liquid glass.
 * - Multi-stop Fresnel iridescent sheen (cyan, pearl, pale lavender, warm sun bounce).
 * - Curved upper-left window specular highlight + subtle bottom-right bounce crescent.
 * - Independent buoyant bobbing, crisp GPU hover elevation + tooltip, click opens Lightbox.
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
          {/* Crystal-Clear Iridescent Soap/Glass Sphere */}
          <span
            className={`relative block h-full w-full overflow-hidden rounded-full transition-transform duration-500 ease-out will-change-transform ${
              reduce ? "" : "group-hover:-translate-y-1 group-hover:scale-[1.09] group-active:scale-[0.98]"
            }`}
            style={{
              boxShadow: slot.insideBottle
                ? "0 8px 22px -8px rgba(4, 32, 52, 0.36), inset 0 0 10px rgba(255, 255, 255, 0.45), inset 3px 4px 10px rgba(214, 248, 255, 0.52), inset -3px -4px 10px rgba(186, 152, 238, 0.28)"
                : "0 12px 28px -10px rgba(3, 28, 46, 0.44), inset 0 0 12px rgba(255, 255, 255, 0.52), inset 4px 5px 12px rgba(206, 246, 255, 0.58), inset -4px -5px 12px rgba(190, 154, 242, 0.34)",
            }}
          >
            {/* Subtle clear liquid-glass refraction tint (zero milky opaque ring!) */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 36% 32%, rgba(255,255,255,0.28) 0%, rgba(180,236,252,0.14) 62%, rgba(14,88,128,0.22) 100%)",
              }}
            />

            {/* Real Live Artwork filling the transparent glass sphere cleanly */}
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
                  className="pointer-events-none select-none object-cover object-center opacity-[0.94] transition-transform duration-700 ease-out group-hover:scale-[1.06] group-hover:opacity-100"
                />
              </span>
            </span>

            {/* Razor-thin Iridescent Fresnel Soap-Film Rim */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, transparent 72%, rgba(255,255,255,0.14) 84%, rgba(154,238,255,0.44) 91%, rgba(244,186,236,0.4) 96%, rgba(255,255,255,0.88) 100%)",
              }}
            />

            {/* Crisp top-left curved sunlit window specular highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[8%] left-[14%] h-[22%] w-[40%] -rotate-[28deg] rounded-full opacity-92"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 42%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.46) 52%, transparent 78%)",
              }}
            />

            {/* Secondary pin-point glint & lower-right bounce shimmer */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[29%] left-[12%] h-[8%] w-[8%] rounded-full bg-white/88 blur-[0.4px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[13%] bottom-[9%] h-[14%] w-[34%] -rotate-[24deg] rounded-full opacity-75"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 60%, rgba(214,248,255,0.8) 0%, rgba(255,228,188,0.34) 55%, transparent 82%)",
              }}
            />

            {/* Crisp hairline refractive glass rim */}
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
 * Pure Translucent Empty Underwater Glass Bubble (adds organic depth & breathing room).
 */
function EmptyGlassBubble({
  leftPct,
  topPct,
  sizePct,
  bobClass,
  delay,
  reduce,
}: {
  leftPct: number;
  topPct: number;
  sizePct: number;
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
        width: `${sizePct}%`,
      }}
      className="pointer-events-none absolute aspect-square -translate-x-1/2 -translate-y-1/2"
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
 * Signature Rigid-Body Celestial Sun Anchor (Preserved from V24-V30, 0.00px Zoom Drift):
 * - Single zero-size origin (0,0) holding Golden Sun Orb (~65% revealed),
 *   concentric warm corona halo, 3 sunlit diagonal crepuscular sunbeams, and
 *   soft backlit veiling cumulus cloud.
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
      {/* Concentric Golden Corona Halo dead-centered at (0,0) */}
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

      {/* 3 Crepuscular Sunbeams anchored strictly at (0,0) */}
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

        <div
          className={`absolute top-0 left-0 origin-top -translate-x-1/2 rotate-[8deg] ${
            compact ? "h-[340px] w-[100px]" : "h-[520px] w-[160px]"
          }`}
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 18%, rgba(0,0,0,0.3) 64%, transparent 98%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.75) 18%, rgba(0,0,0,0.3) 64%, transparent 98%)",
          }}
        >
          <div
            className="animate-sunbeam-b h-full w-full mix-blend-screen"
            style={{
              animationDelay: "1.6s",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(244, 252, 255, 0.1) 25%, rgba(255, 253, 244, 0.24) 50%, rgba(244, 252, 255, 0.1) 75%, transparent 100%)",
            }}
          />
        </div>
      </div>

      {/* Soft Atmospheric Back Haze Cloud (diffused to blend photographically into real sky) */}
      <div
        className={`absolute opacity-45 blur-[4px] ${
          compact
            ? "top-[-20px] left-[-74px] w-[168px]"
            : "top-[-28px] left-[-96px] w-[225px] lg:top-[-34px] lg:left-[-112px] lg:w-[270px]"
        }`}
      >
        <div className="animate-cloud-b h-full w-full" style={{ animationDuration: "38s" }}>
          <SoftCloud idPrefix={compact ? "v31-sun-mb-b" : "v31-sun-dt-b"} backlit className="h-auto w-full" />
        </div>
      </div>

      {/* Photorealistic Radiant Solar Disc (feathered sunlit white-gold bloom, ZERO hard orange sticker rim!) */}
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

      {/* Soft Diffused Backlit Cloud Mist cradling lower-right sun edge */}
      <div
        className={`absolute opacity-66 blur-[3px] ${
          compact
            ? "top-[6px] left-[-48px] w-[178px]"
            : "top-[10px] left-[-62px] w-[238px] lg:top-[12px] lg:left-[-74px] lg:w-[288px]"
        }`}
      >
        <div className="animate-cloud-a h-full w-full">
          <SoftCloud idPrefix={compact ? "v31-sun-mb-v" : "v31-sun-dt-v"} backlit className="h-auto w-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Editorial Masthead matching the clean photographic layout:
 * Line 1: Illustration
 * Line 2: & Fine Art ("Fine" in sea-teal italic)
 * Directly beneath: Traditional Pencil, Watercolor & Digital Illustration
 */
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
            <span className="inline-block pb-1 italic font-medium text-[#228496]">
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
 * V31 Awwwards Over-Under 50/50 Photorealistic Ocean Bottle Split-Shot Hero:
 * - Dual coordinate-locked photographic plates (Desktop 16:9 + Mobile 9:16), empty glass bottle
 *   & 0 baked text so live dynamic artworks & Studio typography stay 100% live.
 * - Preserves the zoom-locked Rigid-Body Celestial Sun Anchor (0px zoom drift).
 * - Layers 60fps RealisticOceanCanvas (horizon glitter, meniscus shimmer, caustics, rising micro-bubbles).
 * - Renders 7-8 live dynamic clickable Iridescent Glass Art Bubbles synced with Studio / Vercel Blob.
 * - Seamless 0.00px bottom alpha-dissolve straight into the Ocean Blue underwater world below,
 *   plus seamless side wings for ultrawide / 2880px zoom-out viewports!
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

  return (
    <div className="relative w-full overflow-x-clip">
      {/* =================================================================== */}
      {/* DESKTOP & TABLET (md+): 16:9 COORDINATE-LOCKED OVER-UNDER STAGE     */}
      {/* Full-bleed color-matched ambient horizon wings for ultrawide/zoom!  */}
      {/* =================================================================== */}
      <div className="relative hidden w-full md:block">
        {/* Seamless Full-Bleed Ambient Sky-to-Ocean Extension (visible only beyond max-w-[1720px] on ultrawide/zoom-out!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(180deg, black 0%, black 76%, rgba(0,0,0,0.65) 87%, rgba(0,0,0,0.2) 95%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(180deg, black 0%, black 76%, rgba(0,0,0,0.65) 87%, rgba(0,0,0,0.2) 95%, transparent 100%)",
          }}
        >
          <Image
            src="/images/hero-ocean-bottle-desktop.webp"
            alt=""
            fill
            sizes="100vw"
            aria-hidden="true"
            className="scale-110 object-cover object-center blur-2xl brightness-[0.98]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(132,188,226,0.22) 0%, rgba(186,218,238,0.16) 52%, rgba(16,112,146,0.34) 64%, rgba(12,88,122,0.52) 100%)",
            }}
          />
        </div>

        {/* COORDINATE-LOCKED 16:9 PHOTOREALISTIC FOCAL STAGE */}
        <div
          className="relative mx-auto aspect-[16/9] w-full max-w-[1720px] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(180deg, black 0%, black 75%, rgba(0,0,0,0.72) 85%, rgba(0,0,0,0.24) 94%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(180deg, black 0%, black 75%, rgba(0,0,0,0.72) 85%, rgba(0,0,0,0.24) 94%, transparent 100%)",
          }}
        >
          {/* Side feather strictly activates on ultrawide (>1720px) so <=1720px stays 100% razor-sharp edge-to-edge */}
          <div className="hero-ultrawide-feather relative h-full w-full">
            {/* LAYER 1: Photorealistic Empty Corked Glass Bottle & 50/50 Split-Shot Ocean */}
            <Image
              src="/images/hero-ocean-bottle-desktop.webp"
              alt="Sunlit coastal ocean split-shot with a floating clear glass bottle"
              fill
              priority
              sizes="(max-width: 1720px) 100vw, 1720px"
              className="pointer-events-none select-none object-cover object-center"
            />

            {/* LAYER 2: Signature Rigid-Body Celestial Sun Anchor (0px zoom drift!) */}
            {site.showAtmosphere !== false && (
              <HeroCelestialSunAnchor positionClass="left-[47.5%] top-[17.5%]" />
            )}

            {/* LAYER 3: 60fps Living Optical Water Canvas (Glitter + Meniscus + Caustics + Micro-Bubbles) */}
            <div className="pointer-events-none absolute inset-0 z-10">
              <RealisticOceanCanvas
                waterlineRatio={0.59}
                bottleFocusX={0.68}
                bottleFocusY={0.66}
                sunGlitterX={0.28}
              />
            </div>

            {/* LAYER 4: 8 Live Interactive Iridescent Glass Art Bubbles + 5 Empty Glass Bubbles */}
            <div className="pointer-events-none absolute inset-0 z-20">
              {DESKTOP_EMPTY_BUBBLES.map((eb, idx) => (
                <EmptyGlassBubble
                  key={`dt-eb-${idx}`}
                  {...eb}
                  reduce={Boolean(reduce)}
                />
              ))}

              {DESKTOP_ART_SLOTS.map((slot, idx) => {
                const art = bubbleArtworks[idx];
                if (!art) return null;
                return (
                  <FloatingArtBubble
                    key={`dt-art-${art.id}-${idx}`}
                    art={art}
                    slot={slot}
                    sizesAttr="(max-width: 1280px) 110px, 145px"
                    reduce={Boolean(reduce)}
                    onInspect={onInspect}
                    onHoverChange={setHoveredArt}
                  />
                );
              })}
            </div>

            {/* LAYER 5: Crisp Editorial Masthead in Top-Left Sunlit Sky */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 mx-auto max-w-[1380px] px-8 pt-[8.5%] lg:px-10 lg:pt-[9.5%]">
              <HeroEditorialMasthead site={site} reduce={Boolean(reduce)} />
            </div>

            {/* Floating Museum Glass Caption Pill when hovering any Art Bubble */}
            {hoveredArt && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[6%] left-[5%] z-30 max-w-[280px] rounded-full border border-white/35 bg-[#082c44]/76 px-4 py-2 text-left shadow-lg backdrop-blur-md transition-opacity duration-200"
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
        </div>
      </div>

      {/* =================================================================== */}
      {/* MOBILE (< md): DEDICATED 9:16 PORTRAIT OVER-UNDER STAGE             */}
      {/* =================================================================== */}
      <div
        className="relative mx-auto aspect-[9/16] min-h-[92dvh] w-full overflow-hidden md:hidden"
        style={{
          maskImage:
            "linear-gradient(180deg, black 0%, black 78%, rgba(0,0,0,0.68) 88%, rgba(0,0,0,0.22) 95%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, black 0%, black 78%, rgba(0,0,0,0.68) 88%, rgba(0,0,0,0.22) 95%, transparent 100%)",
        }}
      >
        {/* LAYER 1: Mobile Portrait Photorealistic Bottle & 50/50 Split-Shot Ocean */}
        <Image
          src="/images/hero-ocean-bottle-mobile.webp"
          alt="Sunlit coastal ocean split-shot with a floating clear glass bottle"
          fill
          priority
          sizes="100vw"
          className="pointer-events-none select-none object-cover object-center"
        />

        {/* LAYER 2: Signature Rigid-Body Celestial Sun Anchor (Upper-Right Sky) */}
        {site.showAtmosphere !== false && (
          <HeroCelestialSunAnchor
            positionClass="right-[16%] top-[13%]"
            compact
          />
        )}

        {/* LAYER 3: 60fps Living Optical Water Canvas (Mobile Waterline at 54%) */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <RealisticOceanCanvas
            waterlineRatio={0.54}
            bottleFocusX={0.56}
            bottleFocusY={0.62}
            sunGlitterX={0.22}
          />
        </div>

        {/* LAYER 4: 7 Live Interactive Iridescent Glass Art Bubbles + 3 Empty Glass Bubbles */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {MOBILE_EMPTY_BUBBLES.map((eb, idx) => (
            <EmptyGlassBubble
              key={`mb-eb-${idx}`}
              {...eb}
              reduce={Boolean(reduce)}
            />
          ))}

          {MOBILE_ART_SLOTS.map((slot, idx) => {
            const art = bubbleArtworks[idx];
            if (!art) return null;
            return (
              <FloatingArtBubble
                key={`mb-art-${art.id}-${idx}`}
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

        {/* LAYER 5: Mobile Editorial Masthead cleanly over Top-Left Sky */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-30 px-5 pt-22">
          <HeroEditorialMasthead site={site} reduce={Boolean(reduce)} compact />
        </div>
      </div>
    </div>
  );
}
