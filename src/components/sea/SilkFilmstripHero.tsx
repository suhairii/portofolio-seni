"use client";

import { useMemo } from "react";
import Image from "next/image";
import { isExternalUnoptimizedUrl, type Artwork } from "@/data/artworks";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";
import { SoftCloud } from "@/components/sea/SurfaceAtmosphereTop";

interface SilkFilmstripHeroProps {
  artworks: Artwork[];
  onInspect: (art: Artwork) => void;
}

interface RibbonArtworkCellProps {
  art: Artwork;
  onInspect: (art: Artwork) => void;
  sizes: string;
}

/**
 * Flush edge-to-edge fine-art print segment inside a curved silk ribbon band.
 * Completely static & poised (no continuous motion), with subtle editorial hover
 * and click-to-inspect Lightbox.
 */
function RibbonArtworkCell({
  art,
  onInspect,
  sizes,
}: RibbonArtworkCellProps) {
  const deg = normalizeRotationDeg(art.rotation);
  const isRotated = deg !== 0;

  return (
    <button
      type="button"
      onClick={() => onInspect(art)}
      aria-label={`Inspect ${art.title}`}
      className="group relative h-full w-full cursor-pointer overflow-hidden bg-[#f2f0e8] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#136d5f]"
    >
      <div
        className={`relative h-full w-full ${
          isRotated ? "flex items-center justify-center bg-[#f4f1ea]" : ""
        }`}
        style={isRotated ? getArtworkRotationStyle(deg) : undefined}
      >
        <Image
          src={art.image}
          alt={art.title}
          fill
          sizes={sizes}
          unoptimized={isExternalUnoptimizedUrl(art.image)}
          className={`${
            isRotated ? "object-contain" : "object-cover"
          } transition-transform duration-500 ease-out group-hover:scale-[1.045]`}
        />
      </div>

      {/* Subtle painterly veil softening art tones into silk-sky palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#ffffff]/10 via-transparent to-[#d6ece5]/52 transition-opacity duration-300 group-hover:opacity-15"
      />

      {/* Quiet museum hover caption positioned inside safe center-upper zone (never clipped by curve) */}
      <span className="pointer-events-none absolute inset-x-1.5 top-1/2 -translate-y-1/2 rounded-[2px] bg-[#082e29]/78 px-2 py-1 text-center font-display text-[11px] font-medium leading-tight text-[#f8fcfa] opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 sm:text-xs">
        <span className="block truncate">{art.title}</span>
      </span>
    </button>
  );
}

/**
 * Splits all artworks proportionally across N tiers so 100% of the live collection
 * is displayed cleanly inside the curved silk ribbon.
 */
function partitionByWeights(items: Artwork[], weights: number[]): Artwork[][] {
  if (items.length === 0) return weights.map(() => []);
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const result: Artwork[][] = [];
  let cursor = 0;

  for (let i = 0; i < weights.length; i++) {
    const remainingTiers = weights.length - i;
    const remainingItems = items.length - cursor;
    if (remainingItems <= 0) {
      result.push([]);
      continue;
    }
    const count =
      i === weights.length - 1
        ? remainingItems
        : Math.max(
            1,
            Math.min(
              remainingItems - (remainingTiers - 1),
              Math.round((weights[i] / totalWeight) * items.length)
            )
          );
    result.push(items.slice(cursor, cursor + count));
    cursor += count;
  }

  return result;
}

/**
 * V21 Awwwards Sculpted Serpentine Silk Ribbon Hero:
 * Inspired by "In the flow of silk 2025" & "Hoa Sac Phu Nu Viet":
 * - True continuous S-curve silk ribbon geometry using normalized SVG clipPaths
 *   paired with matching ivory-cream sculpted ribbon fold turns.
 * - Emerges organically out of sunlit luminous clouds at top-left, weaves gracefully
 *   down the Hero canvas displaying ALL live artworks edge-to-edge, and plunges its
 *   lower tail directly behind the foaming OceanSurfaceHorizon waves.
 * - 100% static & poised (zero running marquee animation), letting the sculptural
 *   silhouette, cloud mist, and artworks command quiet editorial elegance.
 */
export function SilkFilmstripHero({
  artworks,
  onInspect,
}: SilkFilmstripHeroProps) {
  // Desktop: 4 sweeping serpentine tiers (7 + 8 + 9 + 8 = 32 works)
  const desktopTiers = useMemo(
    () => partitionByWeights(artworks, [7, 8, 9, 8]),
    [artworks]
  );

  // Mobile: 8 graceful portrait S-curve sweeps of 4 artworks each (echoing portrait poster!)
  const mobileTiers = useMemo(() => {
    const perRow = 4;
    const rows: Artwork[][] = [];
    for (let i = 0; i < artworks.length; i += perRow) {
      rows.push(artworks.slice(i, i + perRow));
    }
    return rows;
  }, [artworks]);

  return (
    <div className="relative pb-10 sm:pb-16">
      {/* Global active SVG ClipPath definitions (must stay mounted & non-display:none for Chromium/Safari) */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {/* Desktop Band 1: Emerges top-left from clouds, arcs gently toward right Silk U-Turn 1 */}
          <clipPath id="silk-d-band-1" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.24 C 0.28,0.00 0.70,0.04 1,0.26 L 1,0.94 C 0.70,0.72 0.28,0.74 0,0.96 Z" />
          </clipPath>
          {/* Desktop Band 2: Sweeps back diagonally right-to-left into Silk U-Turn 2 */}
          <clipPath id="silk-d-band-2" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.30 C 0.30,0.20 0.68,0.02 1,0.08 L 1,0.78 C 0.68,0.72 0.30,0.90 0,0.98 Z" />
          </clipPath>
          {/* Desktop Band 3: Grand centerpiece sweep left-to-far-right into Silk U-Turn 3 */}
          <clipPath id="silk-d-band-3" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.14 C 0.32,0.00 0.70,0.08 1,0.28 L 1,0.94 C 0.70,0.74 0.32,0.68 0,0.84 Z" />
          </clipPath>
          {/* Desktop Band 4: Lower sweep curving downward to plunge directly behind ocean waves */}
          <clipPath id="silk-d-band-4" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.28 C 0.34,0.12 0.72,0.02 1,0.12 L 1,0.84 C 0.70,0.80 0.34,0.94 0,1.00 Z" />
          </clipPath>

          {/* Mobile alternating S-curve silk sweeps (even = left->right arch, odd = right->left arch) */}
          <clipPath id="silk-m-even" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.20 C 0.32,0.00 0.70,0.05 1,0.24 L 1,0.92 C 0.70,0.74 0.32,0.74 0,0.94 Z" />
          </clipPath>
          <clipPath id="silk-m-odd" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.24 C 0.30,0.05 0.68,0.00 1,0.20 L 1,0.94 C 0.68,0.74 0.30,0.74 0,0.92 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* ===================================================================== */}
      {/* DESKTOP & TABLET SCULPTED S-CURVE SILK RIBBON (1200 x 940 Canvas)     */}
      {/* ===================================================================== */}
      <div className="relative mx-auto hidden h-[740px] w-full max-w-[1340px] sm:block md:h-[820px] lg:h-[920px]">
        {/* LAYER A: Sculpted Cream-Ivory Silk Ribbon U-Turn Loops & Fold Shadows (Behind Art Bands) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 940"
          preserveAspectRatio="none"
          fill="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          <defs>
            <linearGradient id="silkFoldGradR" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffef9" stopOpacity="0.96" />
              <stop offset="48%" stopColor="#eef6f2" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#cbe5dd" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="silkFoldGradL" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fffef9" stopOpacity="0.96" />
              <stop offset="52%" stopColor="#ebf5f1" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#c2e0d7" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="silkFoldShadow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f4f46" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#0f4f46" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Silk U-Turn 1 (Right Bend: Band 1 right edge -> Band 2 right start) */}
          <path
            d="M 930,113 C 1132,148 1152,254 994,281 L 994,439 C 1060,404 1086,294 930,260 Z"
            fill="url(#silkFoldGradR)"
          />
          <path
            d="M 932,218 C 1044,234 1062,324 994,366 L 994,439 C 1056,404 1082,294 932,260 Z"
            fill="url(#silkFoldShadow)"
          />

          {/* Silk U-Turn 2 (Left Bend: Band 2 left end -> Band 3 left start) */}
          <path
            d="M 158,331 C 22,374 16,472 92,502 L 92,664 C 46,612 52,516 158,484 Z"
            fill="url(#silkFoldGradL)"
          />
          <path
            d="M 158,434 C 74,458 64,548 92,598 L 92,664 C 46,612 52,516 158,484 Z"
            fill="url(#silkFoldShadow)"
          />

          {/* Silk U-Turn 3 (Right-Lower Bend: Band 3 right end -> Band 4 right start) */}
          <path
            d="M 1064,535 C 1192,584 1188,690 1006,720 L 1006,892 C 1110,842 1152,728 1064,686 Z"
            fill="url(#silkFoldGradR)"
          />
          <path
            d="M 1064,644 C 1138,674 1130,776 1006,826 L 1006,892 C 1110,842 1152,728 1064,686 Z"
            fill="url(#silkFoldShadow)"
          />

          {/* Final Lower Silk Plunge Tail diving softly behind the foaming ocean surface waves */}
          <path
            d="M 194,758 C 98,796 86,876 138,940 L 298,940 C 234,922 204,884 194,852 Z"
            fill="url(#silkFoldGradL)"
            opacity="0.78"
          />
        </svg>

        {/* Quiet Editorial Curatorial Annotations in Open Negative-Space Sky Pockets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[5.5%] right-[3%] z-10 hidden max-w-[205px] text-right lg:block"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#285c54]/85">
            {artworks.length} Exhibited Works
          </p>
          <p className="mt-1 font-display text-sm italic text-[#174b43]/80">
            Select any work within the silk flow to inspect
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[27%] left-[2.5%] z-10 hidden max-w-[165px] lg:block"
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#285c54]/70">
            Above The Tide
          </p>
          <p className="mt-1 font-display text-xs italic leading-relaxed text-[#184b43]/75">
            From sunlit cloud mist into calm coastal waters
          </p>
        </div>

        {/* LAYER B: 4 True Curved SVG-Clipped Artwork Bands (All 32 Artworks Edge-to-Edge) */}
        {/* BAND 1 (Emerges out of top-left clouds -> curves toward Right Fold 1) */}
        {desktopTiers[0] && desktopTiers[0].length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "10%",
              top: "6%",
              width: "68%",
              height: "23%",
              filter: "drop-shadow(0 18px 24px rgba(10, 56, 49, 0.14))",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-d-band-1)",
                WebkitClipPath: "url(#silk-d-band-1)",
                maskImage:
                  "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.68) 7%, rgba(0,0,0,1) 17%, rgba(0,0,0,1) 100%)",
                WebkitMaskImage:
                  "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.68) 7%, rgba(0,0,0,1) 17%, rgba(0,0,0,1) 100%)",
              }}
            >
              <div
                className="grid h-full w-full divide-x divide-[#fffdf8]/22"
                style={{
                  gridTemplateColumns: `repeat(${desktopTiers[0].length}, minmax(0, 1fr))`,
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0.34) 92%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0.34) 92%, rgba(0,0,0,0) 100%)",
                }}
              >
                {desktopTiers[0].map((art) => (
                  <RibbonArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 1024px) 14vw, 180px"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BAND 2 (Sweeps right-to-left in graceful downward S-curve -> Left Fold 2) */}
        {desktopTiers[1] && desktopTiers[1].length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "13%",
              top: "28%",
              width: "70%",
              height: "24%",
              filter: "drop-shadow(0 18px 26px rgba(10, 56, 49, 0.15))",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-d-band-2)",
                WebkitClipPath: "url(#silk-d-band-2)",
              }}
            >
              <div
                className="grid h-full w-full divide-x divide-[#fffdf8]/22"
                style={{
                  gridTemplateColumns: `repeat(${desktopTiers[1].length}, minmax(0, 1fr))`,
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 68%, rgba(0,0,0,0.32) 93%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 68%, rgba(0,0,0,0.32) 93%, rgba(0,0,0,0) 100%)",
                }}
              >
                {desktopTiers[1].map((art) => (
                  <RibbonArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 1024px) 12vw, 165px"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BAND 3 (Grand Central Sweep left-to-far-right -> Right-Lower Fold 3) */}
        {desktopTiers[2] && desktopTiers[2].length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "7.5%",
              top: "50%",
              width: "81.5%",
              height: "24.5%",
              filter: "drop-shadow(0 20px 28px rgba(10, 56, 49, 0.16))",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-d-band-3)",
                WebkitClipPath: "url(#silk-d-band-3)",
              }}
            >
              <div
                className="grid h-full w-full divide-x divide-[#fffdf8]/22"
                style={{
                  gridTemplateColumns: `repeat(${desktopTiers[2].length}, minmax(0, 1fr))`,
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 68%, rgba(0,0,0,0.32) 93%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 68%, rgba(0,0,0,0.32) 93%, rgba(0,0,0,0) 100%)",
                }}
              >
                {desktopTiers[2].map((art) => (
                  <RibbonArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 1024px) 11vw, 155px"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BAND 4 (Lower curved sweep plunging straight behind OceanSurfaceHorizon waves) */}
        {desktopTiers[3] && desktopTiers[3].length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "16%",
              top: "73.5%",
              width: "68%",
              height: "25.5%",
              filter: "drop-shadow(0 18px 24px rgba(10, 56, 49, 0.14))",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-d-band-4)",
                WebkitClipPath: "url(#silk-d-band-4)",
              }}
            >
              <div
                className="grid h-full w-full divide-x divide-[#fffdf8]/22"
                style={{
                  gridTemplateColumns: `repeat(${desktopTiers[3].length}, minmax(0, 1fr))`,
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0.36) 92%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 66%, rgba(0,0,0,0.36) 92%, rgba(0,0,0,0) 100%)",
                }}
              >
                {desktopTiers[3].map((art) => (
                  <RibbonArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 1024px) 12vw, 165px"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LAYER C: Continuous Luminous Ivory-Silk Ribbon Crest Stroke Tracing the Entire S-Curve */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 940"
          preserveAspectRatio="none"
          fill="none"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        >
          <defs>
            <linearGradient id="silkCrestStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="10%" stopColor="#fffef8" stopOpacity="0.96" />
              <stop offset="50%" stopColor="#fbf8ef" stopOpacity="0.94" />
              <stop offset="88%" stopColor="#f2f8f5" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#d8efe8" stopOpacity="0.35" />
            </linearGradient>
          </defs>

          {/* Single unbroken sculpted ivory silk edge tracing Band 1 -> Turn 1 -> Band 2 -> Turn 2 -> Band 3 -> Turn 3 -> Band 4 -> Plunge */}
          <path
            d="M 116,108 C 348,56 692,65 936,113 C 1132,148 1152,254 996,281 C 728,268 408,308 156,331 C 22,374 16,472 90,502 C 402,470 774,488 1068,535 C 1192,584 1188,690 1008,720 C 778,696 470,720 192,758 C 98,796 86,876 138,940"
            stroke="url(#silkCrestStroke)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Ultra-fine warm gold editorial silk thread nested inside the ivory crest */}
          <path
            d="M 122,108 C 348,56 692,65 936,113 C 1132,148 1152,254 996,281 C 728,268 408,308 156,331 C 22,374 16,472 90,502 C 402,470 774,488 1068,535 C 1192,584 1188,690 1008,720 C 778,696 470,720 192,758 C 98,796 86,876 138,940"
            stroke="#e49b4e"
            strokeOpacity="0.28"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>

        {/* LAYER D: Luminous Sunlit Cloud Bank at Top-Left Origin (Ribbon emerges organically from clouds!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-visible"
        >
          {/* Main Cloud Origin enveloping top-left entry of Band 1 */}
          <div className="absolute -top-8 -left-16 w-[340px] opacity-95 lg:-left-20 lg:w-[440px]">
            <SoftCloud idPrefix="silk-origin-a" className="h-auto w-full" />
          </div>
          <div className="absolute top-6 -left-6 w-[250px] opacity-88 lg:w-[320px]">
            <SoftCloud idPrefix="silk-origin-b" backlit className="h-auto w-full" />
          </div>

          {/* Delicate foreground sunlit cloud wisp kissing Silk U-Turn 1 on the right */}
          <div className="absolute top-[19%] -right-14 w-[240px] opacity-72 lg:-right-16 lg:w-[310px]">
            <SoftCloud idPrefix="silk-veil-r" backlit className="h-auto w-full" />
          </div>

          {/* Soft translucent mist veil kissing Silk U-Turn 2 on the left */}
          <div className="absolute top-[45%] -left-16 w-[230px] opacity-65 lg:-left-20 lg:w-[290px]">
            <SoftCloud idPrefix="silk-veil-l" className="h-auto w-full" />
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MOBILE PORTRAIT S-CURVE SILK SCROLL (8 Alternating Sweeps x 4 Works)  */}
      {/* Echoes the vertical poster composition with zero squished images!     */}
      {/* ===================================================================== */}
      <div className="relative mx-auto max-w-[420px] pt-8 sm:hidden">
        {/* Top Cloud Origin from which the mobile silk ribbon emerges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 -left-12 z-20 w-[260px] opacity-95"
        >
          <SoftCloud idPrefix="silk-mob-origin" backlit className="h-auto w-full" />
        </div>

        <div className="relative z-10 space-y-2.5">
          {mobileTiers.map((row, idx) => {
            const isEven = idx % 2 === 0;
            const clipId = isEven ? "url(#silk-m-even)" : "url(#silk-m-odd)";
            return (
              <div
                key={`mob-silk-${idx}`}
                className={`relative ${isEven ? "pr-5 pl-1" : "pr-1 pl-5"}`}
              >
                {/* Delicate curved ivory silk loop connector on alternating sides */}
                {idx < mobileTiers.length - 1 && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 60 90"
                    fill="none"
                    className={`pointer-events-none absolute -bottom-7 z-0 h-16 w-12 ${
                      isEven ? "right-0" : "left-0 -scale-x-100"
                    }`}
                  >
                    <path
                      d="M 8,10 C 54,18 54,72 8,82"
                      stroke="#fffdf7"
                      strokeOpacity="0.88"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />
                  </svg>
                )}

                <div
                  className="relative h-[126px] w-full overflow-hidden"
                  style={{
                    clipPath: clipId,
                    WebkitClipPath: clipId,
                    filter: "drop-shadow(0 10px 16px rgba(10, 56, 49, 0.14))",
                  }}
                >
                  <div
                    className="grid h-full w-full divide-x divide-[#fffdf8]/25"
                    style={{
                      gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))`,
                      maskImage:
                        "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0.34) 94%, rgba(0,0,0,0) 100%)",
                      WebkitMaskImage:
                        "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0.34) 94%, rgba(0,0,0,0) 100%)",
                    }}
                  >
                    {row.map((art) => (
                      <RibbonArtworkCell
                        key={art.id}
                        art={art}
                        onInspect={onInspect}
                        sizes="24vw"
                      />
                    ))}
                  </div>
                </div>

                {/* Matching ivory silk top crest arc */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 40"
                  preserveAspectRatio="none"
                  fill="none"
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-9 w-full"
                >
                  <path
                    d={
                      isEven
                        ? "M 4,26 C 128,2 280,6 382,30"
                        : "M 18,30 C 120,6 272,2 396,26"
                    }
                    stroke="#fffef8"
                    strokeOpacity="0.92"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
