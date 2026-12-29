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

interface SilkCellProps {
  art: Artwork;
  onInspect: (art: Artwork) => void;
  sizes: string;
  priority?: boolean;
}

/**
 * Pure flush silk-printed artwork cell:
 * - Zero box borders, zero hard edges, zero running animation.
 * - Soft dreamy atmospheric tint matching the sunlit sky-teal silk poster.
 * - Quiet hover title reveal & click-to-inspect Lightbox.
 */
function SilkArtworkCell({
  art,
  onInspect,
  sizes,
  priority = false,
}: SilkCellProps) {
  const deg = normalizeRotationDeg(art.rotation);
  const isRotated = deg !== 0;

  return (
    <button
      type="button"
      onClick={() => onInspect(art)}
      aria-label={`Inspect ${art.title}`}
      className="group relative h-full w-full cursor-pointer overflow-hidden bg-[#eaf3ef] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#136d5f]"
    >
      <div
        className={`relative h-full w-full ${
          isRotated ? "flex items-center justify-center bg-[#f3f2eb]" : ""
        }`}
        style={isRotated ? getArtworkRotationStyle(deg) : undefined}
      >
        <Image
          src={art.image}
          alt={art.title}
          fill
          priority={priority}
          sizes={sizes}
          unoptimized={isExternalUnoptimizedUrl(art.image)}
          className={`${
            isRotated ? "object-contain" : "object-cover"
          } opacity-[0.94] transition-transform duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100`}
        />
      </div>

      {/* Whisper-soft warm silk veil blending artwork tones organically with sky-mist */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fffef9]/10 via-transparent to-[#d4eae3]/45 transition-opacity duration-300 group-hover:opacity-10"
      />

      {/* Minimal hover title revealed cleanly in upper-middle safe area */}
      <span className="pointer-events-none absolute inset-x-2 top-[38%] -translate-y-1/2 rounded-[2px] bg-[#082e29]/76 px-2.5 py-1 text-center font-display text-[11px] font-medium leading-tight text-[#f8fcfa] opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 sm:text-xs">
        <span className="block truncate">{art.title}</span>
      </span>
    </button>
  );
}

/**
 * Curates up to 11 balanced works across the provided array so the exact
 * 7-segment poster flow (1 - 1 - 1 - 3 - 3 - 1 - 1) never feels overcrowded.
 */
function selectPosterSilkWorks(items: Artwork[]): Artwork[] {
  if (items.length <= 11) return items;
  // Prioritize richly-toned studies/portraits (non-white-card look) in the upper curves
  // while still sampling a balanced mix across Traditional & Digital artworks.
  const ordered = [...items].sort((a, b) => {
    const score = (art: Artwork) => {
      const m = `${art.medium} ${art.series} ${art.title}`.toLowerCase();
      if (m.includes("shirt") || m.includes("infographic")) return 2;
      if (m.includes("colored pencil") || m.includes("watercolor") || m.includes("graphite")) return 0;
      return 1;
    };
    return score(a) - score(b);
  });

  const picked: Artwork[] = [];
  const step = (ordered.length - 1) / 10;
  const used = new Set<string>();
  for (let i = 0; i < 11; i++) {
    const idx = Math.round(i * step);
    const candidate = ordered[idx];
    if (candidate && !used.has(candidate.id)) {
      picked.push(candidate);
      used.add(candidate.id);
    }
  }
  for (const item of ordered) {
    if (picked.length >= 11) break;
    if (!used.has(item.id)) {
      picked.push(item);
      used.add(item.id);
    }
  }
  return picked.slice(0, 11);
}

/**
 * V22 Exact "In the Flow of Silk" 7-Segment Asymmetric Hero Showcase:
 * Faithfully mirrors the reference poster silhouette (`1 -> 1 -> 1 -> 3 -> 3 -> 1 -> 1`):
 * - Displays a curated selection of up to 11 artworks (NOT all 32 works),
 *   so every piece breathes at museum scale inside the winding asymmetric flow.
 * - ZERO thick white lines or drawn borders on the S-curve: shaped purely by
 *   organic SVG clipPath silhouettes + deep vertical mist fade (`fade gitu`)
 *   emerging gently from top-left clouds and dissolving into soft sea waves below.
 * - Upper-right sky remains wide open for the restored pre-V20 Sun & Veiling Clouds.
 * - ZERO small texts between S-curves and 100% static (no running marquee animation).
 */
export function SilkFilmstripHero({
  artworks,
  onInspect,
}: SilkFilmstripHeroProps) {
  const works = useMemo(() => selectPosterSilkWorks(artworks), [artworks]);

  const seg1 = works[0];
  const seg2 = works[1];
  const seg3 = works[2];
  const seg4 = works.slice(3, 6);
  const seg5 = works.slice(6, 9);
  const seg6 = works[9];
  const seg7 = works[10];

  const verticalSoftFade = {
    maskImage:
      "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.98) 44%, rgba(0,0,0,0.52) 74%, rgba(0,0,0,0) 100%)",
    WebkitMaskImage:
      "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.98) 44%, rgba(0,0,0,0.52) 74%, rgba(0,0,0,0) 100%)",
  };

  return (
    <div className="relative mx-auto w-full max-w-[980px] pb-6 sm:pb-12">
      {/* Global active SVG clipPath definitions (never display:none for Chromium/Safari) */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {/* Seg 1 (Top-Left, 1 work): Soft upper sweep curving around tight right silk bend */}
          <clipPath id="silk-v22-s1" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.02 C 0.36,0.00 0.72,0.05 0.90,0.22 C 1.03,0.36 1.02,0.60 0.84,0.74 C 0.68,0.85 0.56,0.88 0.52,1.00 L 0,1.00 Z" />
          </clipPath>

          {/* Seg 2 (Inner Curl, 1 work): Crescent silk fold tucked cleanly beneath Seg 1 */}
          <clipPath id="silk-v22-s2" clipPathUnits="objectBoundingBox">
            <path d="M 1.00,0.02 C 0.74,0.26 0.36,0.34 0.12,0.52 C -0.02,0.64 -0.02,0.86 0.18,0.96 C 0.46,1.02 0.78,0.98 1.00,0.90 Z" />
          </clipPath>

          {/* Seg 3 (Upper-Mid Right Lobe, 1 work): Curves smoothly out to right below inner curl */}
          <clipPath id="silk-v22-s3" clipPathUnits="objectBoundingBox">
            <path d="M 0.00,0.02 C 0.20,0.20 0.58,0.28 0.85,0.42 C 1.01,0.52 1.03,0.74 0.92,0.88 C 0.76,1.00 0.40,1.00 0.00,1.00 Z" />
          </clipPath>

          {/* Seg 4 (Diagonal Sweep Down-Left, 3 works): Iconic sweeping diagonal silk band */}
          <clipPath id="silk-v22-s4" clipPathUnits="objectBoundingBox">
            <path d="M 1.00,0.02 C 0.74,0.20 0.38,0.32 0.13,0.50 C -0.01,0.62 -0.02,0.82 0.10,0.95 L 1.00,1.00 Z" />
          </clipPath>

          {/* Seg 5 (Grand Centerpiece Sweep, 3 big works): Wide horizontal arc rounding on right */}
          <clipPath id="silk-v22-s5" clipPathUnits="objectBoundingBox">
            <path d="M 0.00,0.02 C 0.03,0.14 0.14,0.16 0.36,0.15 C 0.64,0.14 0.88,0.18 0.97,0.36 C 1.03,0.50 1.00,0.74 0.88,0.88 C 0.74,0.98 0.40,1.00 0.00,1.00 Z" />
          </clipPath>

          {/* Seg 6 (Lower-Right Diagonal Turn, 1 work): Curves down-left from right centerpiece loop */}
          <clipPath id="silk-v22-s6" clipPathUnits="objectBoundingBox">
            <path d="M 1.00,0.02 C 0.86,0.26 0.56,0.44 0.18,0.64 C 0.01,0.74 0.00,0.92 0.16,1.00 L 1.00,1.00 Z" />
          </clipPath>

          {/* Seg 7 (Bottom-Right Ocean Plunge, 1 work): Gently scoops and melts into ocean waves */}
          <clipPath id="silk-v22-s7" clipPathUnits="objectBoundingBox">
            <path d="M 0.00,0.02 C 0.08,0.16 0.44,0.22 1.00,0.24 L 1.00,1.00 L 0.00,1.00 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Unified Proportional Editorial Poster Canvas (Preserves exact 1-1-1-3-3-1-1 silhouette on Desktop & Mobile!) */}
      <div className="relative mx-auto h-[620px] w-full sm:h-[940px] lg:h-[1120px]">
        {/* Whisper-soft cloud mist veiling top-left entry so Seg 1 emerges organically from clouds */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-10 z-20 w-[200px] opacity-80 sm:-top-14 sm:-left-14 sm:w-[320px]"
        >
          <SoftCloud idPrefix="silk-entry-cloud" className="h-auto w-full" />
        </div>

        {/* SEGMENT 1: Top-Left Curved Emergence (1 artwork) */}
        {seg1 && (
          <div
            className="absolute z-10"
            style={{
              left: "9%",
              top: "0%",
              width: "39%",
              height: "15.2%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v22-s1)",
                WebkitClipPath: "url(#silk-v22-s1)",
              }}
            >
              <div className="h-full w-full" style={verticalSoftFade}>
                <SilkArtworkCell
                  art={seg1}
                  onInspect={onInspect}
                  priority
                  sizes="(max-width: 640px) 42vw, 380px"
                />
              </div>
            </div>
          </div>
        )}

        {/* SEGMENT 2: Tight Inner Upper Silk Bend (1 artwork) */}
        {seg2 && (
          <div
            className="absolute z-10"
            style={{
              left: "30.5%",
              top: "10.6%",
              width: "17.8%",
              height: "8.8%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v22-s2)",
                WebkitClipPath: "url(#silk-v22-s2)",
              }}
            >
              <div
                className="h-full w-full"
                style={{
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.92) 60%, rgba(0,0,0,0.22) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.92) 60%, rgba(0,0,0,0.22) 100%)",
                }}
              >
                <SilkArtworkCell
                  art={seg2}
                  onInspect={onInspect}
                  priority
                  sizes="(max-width: 640px) 22vw, 190px"
                />
              </div>
            </div>
          </div>
        )}

        {/* SEGMENT 3: Upper-Mid Right Silk Curve (1 artwork) */}
        {seg3 && (
          <div
            className="absolute z-10"
            style={{
              left: "30.5%",
              top: "16.2%",
              width: "29.5%",
              height: "15.2%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v22-s3)",
                WebkitClipPath: "url(#silk-v22-s3)",
              }}
            >
              <div className="h-full w-full" style={verticalSoftFade}>
                <SilkArtworkCell
                  art={seg3}
                  onInspect={onInspect}
                  priority
                  sizes="(max-width: 640px) 34vw, 310px"
                />
              </div>
            </div>
          </div>
        )}

        {/* SEGMENT 4: Iconic Diagonal Silk Sweep Down-Left (3 artworks flush side-by-side) */}
        {seg4.length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "6.5%",
              top: "24.6%",
              width: "54%",
              height: "22.5%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v22-s4)",
                WebkitClipPath: "url(#silk-v22-s4)",
              }}
            >
              <div
                className="grid h-full w-full"
                style={{
                  gridTemplateColumns: `repeat(${seg4.length}, minmax(0, 1fr))`,
                  ...verticalSoftFade,
                }}
              >
                {seg4.map((art) => (
                  <SilkArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 640px) 20vw, 190px"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SEGMENT 5: Grand Centerpiece Silk Wave (3 large focal artworks sweeping left-to-right) */}
        {seg5.length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "5.5%",
              top: "44.5%",
              width: "87%",
              height: "24.8%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v22-s5)",
                WebkitClipPath: "url(#silk-v22-s5)",
              }}
            >
              <div
                className="grid h-full w-full"
                style={{
                  gridTemplateColumns: `repeat(${seg5.length}, minmax(0, 1fr))`,
                  ...verticalSoftFade,
                }}
              >
                {seg5.map((art) => (
                  <SilkArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 640px) 32vw, 300px"
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SEGMENT 6: Lower-Right Curved Turn (1 artwork) */}
        {seg6 && (
          <div
            className="absolute z-10"
            style={{
              left: "64%",
              top: "58.2%",
              width: "28.5%",
              height: "19%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v22-s6)",
                WebkitClipPath: "url(#silk-v22-s6)",
              }}
            >
              <div className="h-full w-full" style={verticalSoftFade}>
                <SilkArtworkCell
                  art={seg6}
                  onInspect={onInspect}
                  sizes="(max-width: 640px) 32vw, 290px"
                />
              </div>
            </div>
          </div>
        )}

        {/* SEGMENT 7: Final Lower-Right Plunge Melting Into Ocean Surface Waves (1 artwork) */}
        {seg7 && (
          <div
            className="absolute z-10"
            style={{
              left: "64%",
              top: "74.8%",
              width: "35%",
              height: "21.5%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v22-s7)",
                WebkitClipPath: "url(#silk-v22-s7)",
              }}
            >
              <div
                className="h-full w-full"
                style={{
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.95) 38%, rgba(0,0,0,0.4) 72%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.95) 38%, rgba(0,0,0,0.4) 72%, rgba(0,0,0,0) 100%)",
                }}
              >
                <SilkArtworkCell
                  art={seg7}
                  onInspect={onInspect}
                  sizes="(max-width: 640px) 38vw, 350px"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
