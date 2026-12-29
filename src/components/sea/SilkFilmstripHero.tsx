"use client";

import { useMemo } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { isExternalUnoptimizedUrl, type Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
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
  /** Subtle focal position bias keeping faces & primary subjects above the lower mist fade */
  focalClass?: string;
}

/**
 * Pure flush silk-printed artwork cell:
 * - Zero box borders, zero hard frames, zero running marquee animation.
 * - Upper-weighted focal framing (`object-[50%_24%]`) keeps faces & primary subjects
 *   crystal clear inside the luminous upper curve while lower areas dissolve into mist.
 * - Subtle gallery hover bloom & click-to-inspect Lightbox.
 */
function SilkArtworkCell({
  art,
  onInspect,
  sizes,
  priority = false,
  focalClass = "object-[50%_24%]",
}: SilkCellProps) {
  const deg = normalizeRotationDeg(art.rotation);
  const isRotated = deg !== 0;

  return (
    <button
      type="button"
      onClick={() => onInspect(art)}
      aria-label={`Inspect ${art.title}`}
      className="group relative h-full w-full cursor-pointer overflow-hidden bg-[#e7f1ed] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#136d5f]"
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
            isRotated ? "object-contain" : `object-cover ${focalClass}`
          } opacity-[0.95] transition-transform duration-700 ease-out group-hover:scale-[1.038] group-hover:opacity-100`}
        />
      </div>

      {/* Whisper-soft warm silk veil harmonizing artwork contrast with sunlit ocean sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fffef8]/8 via-transparent to-[#cde6df]/42 transition-opacity duration-300 group-hover:opacity-0"
      />

      {/* Minimal hover title revealed cleanly in the upper-middle safe zone */}
      <span className="pointer-events-none absolute inset-x-2 top-[34%] -translate-y-1/2 rounded-[2px] bg-[#082e29]/78 px-2.5 py-1 text-center font-display text-[11px] font-medium leading-tight text-[#f8fcfa] opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 sm:text-xs">
        <span className="block truncate">{art.title}</span>
      </span>
    </button>
  );
}

/**
 * Smart automatic curation for the 7-segment poster cascade (1-1-1-3-3-1-1 = 11 works):
 * - Excludes rotated works from automatic default selection so Segment 1 never shows
 *   a sideways portrait (explicit Studio `heroArtworkIds` <= 11 are always preserved as-is!).
 * - Prioritizes richly toned paintings/portraits in the upper silk bends for strong
 *   sculptural contrast against the bright sunlit sky.
 */
function selectPosterSilkWorks(items: Artwork[]): Artwork[] {
  if (items.length <= 11) return items;

  const upright = items.filter((a) => normalizeRotationDeg(a.rotation) === 0);
  const pool = upright.length >= 11 ? upright : items;

  const ordered = [...pool].sort((a, b) => {
    const score = (art: Artwork) => {
      const m = `${art.medium} ${art.series} ${art.title}`.toLowerCase();
      if (m.includes("shirt") || m.includes("infographic")) return 2;
      if (
        m.includes("colored pencil") ||
        m.includes("watercolor") ||
        m.includes("graphite")
      ) {
        return 0;
      }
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
 * V23 Museum-Grade "In the Flow of Silk" 7-Segment Hero Sculpture:
 * - Exact continuous tangential alignment across all 7 bends (48% -> 31% -> 60% -> 6% -> 92% -> 64%).
 * - Zero thick white strokes or hard box walls: sculpted purely by organic SVG clipPaths,
 *   3D cylindrical silk-fold wrap shading, subtle atmospheric silk mist behind the spine,
 *   and deep multi-edge watercolor fade emerging from top-left clouds into soft sea waves.
 * - Upper-right sky stays open for the revealed Golden Sun, shifted backlit clouds, and
 *   detailed layered watercolor seabirds.
 */
export function SilkFilmstripHero({
  artworks,
  onInspect,
}: SilkFilmstripHeroProps) {
  const reduce = useReducedMotion();
  const works = useMemo(() => selectPosterSilkWorks(artworks), [artworks]);

  const seg1 = works[0];
  const seg2 = works[1];
  const seg3 = works[2];
  const seg4 = works.slice(3, 6);
  const seg5 = works.slice(6, 9);
  const seg6 = works[9];
  const seg7 = works[10];

  // Deep exponential-feel bottom watercolor mist dissolution (keeps upper 40% vivid, bottom dissolves to 0)
  const deepSilkFade = {
    maskImage:
      "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.98) 38%, rgba(0,0,0,0.68) 62%, rgba(0,0,0,0.22) 84%, rgba(0,0,0,0) 100%)",
    WebkitMaskImage:
      "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.98) 38%, rgba(0,0,0,0.68) 62%, rgba(0,0,0,0.22) 84%, rgba(0,0,0,0) 100%)",
  };

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.95, delay: 0.08, ease: EASE_OCEAN }}
      className="relative mx-auto w-full max-w-[1060px] pb-4 sm:pb-10"
    >
      {/* Global active SVG clipPath definitions (never display:none for Chromium/Safari) */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          {/* Seg 1 (left 9% -> right tangent 48%): Soft entry curving into round right apex */}
          <clipPath id="silk-v23-s1" clipPathUnits="objectBoundingBox">
            <path d="M 0,0.03 C 0.34,0.00 0.72,0.05 0.91,0.22 C 1.03,0.36 1.02,0.62 0.86,0.77 C 0.72,0.88 0.58,0.90 0.54,1.00 L 0,1.00 Z" />
          </clipPath>

          {/* Seg 2 (left tangent 31% -> right tangent 48%): Inner crescent bend tucked cleanly under Seg 1 */}
          <clipPath id="silk-v23-s2" clipPathUnits="objectBoundingBox">
            <path d="M 1.00,0.02 C 0.78,0.24 0.38,0.34 0.12,0.52 C -0.02,0.64 -0.02,0.86 0.16,0.96 C 0.44,1.02 0.78,0.98 1.00,0.90 Z" />
          </clipPath>

          {/* Seg 3 (left tangent 31% -> right tangent 60%): Smooth sweep down-right into rounded lobe */}
          <clipPath id="silk-v23-s3" clipPathUnits="objectBoundingBox">
            <path d="M 0.00,0.02 C 0.20,0.18 0.58,0.28 0.86,0.42 C 1.02,0.52 1.03,0.76 0.92,0.90 C 0.78,1.00 0.40,1.00 0.00,1.00 Z" />
          </clipPath>

          {/* Seg 4 (left tangent 6% -> right tangent 60%): Sweeping diagonal down-left 3-work arc */}
          <clipPath id="silk-v23-s4" clipPathUnits="objectBoundingBox">
            <path d="M 1.00,0.02 C 0.74,0.18 0.38,0.30 0.13,0.49 C -0.01,0.62 -0.02,0.84 0.09,0.96 L 1.00,1.00 Z" />
          </clipPath>

          {/* Seg 5 (left tangent 6% -> right tangent 92%): Grand 3-work centerpiece sweeping left-to-right */}
          <clipPath id="silk-v23-s5" clipPathUnits="objectBoundingBox">
            <path d="M 0.00,0.02 C 0.03,0.14 0.14,0.15 0.38,0.14 C 0.66,0.13 0.89,0.18 0.97,0.36 C 1.03,0.50 1.00,0.76 0.89,0.90 C 0.75,0.99 0.40,1.00 0.00,1.00 Z" />
          </clipPath>

          {/* Seg 6 (left tangent 64% -> right tangent 92%): Lower-right diagonal curve down-left */}
          <clipPath id="silk-v23-s6" clipPathUnits="objectBoundingBox">
            <path d="M 1.00,0.02 C 0.88,0.26 0.56,0.44 0.18,0.63 C 0.01,0.74 0.00,0.92 0.14,1.00 L 1.00,1.00 Z" />
          </clipPath>

          {/* Seg 7 (left tangent 64% -> right 98%): Final gentle scoop dissolving into ocean surface mist */}
          <clipPath id="silk-v23-s7" clipPathUnits="objectBoundingBox">
            <path d="M 0.00,0.02 C 0.10,0.15 0.46,0.22 1.00,0.24 L 1.00,1.00 L 0.00,1.00 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Unified Proportional Editorial Poster Canvas (Exact 1-1-1-3-3-1-1 geometry on Desktop & Mobile!) */}
      <div className="relative mx-auto h-[620px] w-full sm:h-[920px] lg:h-[1040px]">
        {/* SUBTLE ATMOSPHERIC SILK-MIST AURA BEHIND THE S-CURVE SPINE (Pure soft blur, ZERO hard lines!) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 1040"
          preserveAspectRatio="none"
          fill="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-55 blur-[22px]"
        >
          <defs>
            <linearGradient id="silkAuraWash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffef8" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#eef8f4" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#c9eae0" stopOpacity="0.32" />
            </linearGradient>
          </defs>
          <path
            d="M 140,70 C 380,60 510,120 440,165 C 330,195 340,245 550,285 C 620,315 260,385 110,455 C 55,495 160,545 520,545 C 880,545 960,645 810,725 C 655,785 675,865 890,940"
            stroke="url(#silkAuraWash)"
            strokeWidth="120"
            strokeLinecap="round"
          />
        </svg>

        {/* Cloud mist bank softly cradling Segment 1's top-left emergence (zero hard left edge!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -left-14 z-20 w-[210px] opacity-86 sm:-top-14 sm:-left-18 sm:w-[340px]"
        >
          <SoftCloud idPrefix="silk-entry-cloud-a" className="h-auto w-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 -left-8 z-20 w-[140px] opacity-68 sm:top-3 sm:-left-10 sm:w-[220px]"
        >
          <SoftCloud idPrefix="silk-entry-cloud-b" backlit className="h-auto w-full" />
        </div>

        {/* ================================================================= */}
        {/* SEGMENT 1: Top-Left Cloud Emergence (left 9% -> right tangent 48%) */}
        {/* ================================================================= */}
        {seg1 && (
          <div
            className="absolute z-10"
            style={{
              left: "9%",
              top: "0%",
              width: "39%",
              height: "15.8%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v23-s1)",
                WebkitClipPath: "url(#silk-v23-s1)",
                // Left cloud emergence fade removes any sharp left vertical wall!
                maskImage:
                  "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.72) 10%, rgba(0,0,0,1) 24%, rgba(0,0,0,1) 100%)",
                WebkitMaskImage:
                  "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.72) 10%, rgba(0,0,0,1) 24%, rgba(0,0,0,1) 100%)",
              }}
            >
              <div className="relative h-full w-full" style={deepSilkFade}>
                <SilkArtworkCell
                  art={seg1}
                  onInspect={onInspect}
                  priority
                  sizes="(max-width: 640px) 42vw, 410px"
                />
                {/* 3D Cylindrical Silk Wrap Shading: sunlit belly + velvety right-turn shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(255,253,246,0.06) 0%, rgba(255,253,246,0.14) 48%, rgba(12,62,54,0.05) 76%, rgba(8,46,41,0.22) 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SEGMENT 2: Inner Crescent Curl (left tangent 31% -> right 48%)    */}
        {/* ================================================================= */}
        {seg2 && (
          <div
            className="absolute z-10"
            style={{
              left: "31%",
              top: "10.0%",
              width: "17%",
              height: "8.8%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v23-s2)",
                WebkitClipPath: "url(#silk-v23-s2)",
              }}
            >
              <div
                className="relative h-full w-full"
                style={{
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.94) 58%, rgba(0,0,0,0.28) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.94) 58%, rgba(0,0,0,0.28) 100%)",
                }}
              >
                <SilkArtworkCell
                  art={seg2}
                  onInspect={onInspect}
                  priority
                  sizes="(max-width: 640px) 22vw, 195px"
                />
                {/* Inner recessed fold shadow creating authentic 3D ribbon turn depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(125deg, rgba(8,46,41,0.24) 0%, rgba(8,46,41,0.06) 44%, rgba(255,253,246,0.12) 78%, rgba(8,46,41,0.18) 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SEGMENT 3: Upper-Mid Right Lobe (left tangent 31% -> right 60%)   */}
        {/* ================================================================= */}
        {seg3 && (
          <div
            className="absolute z-10"
            style={{
              left: "31%",
              top: "15.8%",
              width: "29%",
              height: "15.4%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v23-s3)",
                WebkitClipPath: "url(#silk-v23-s3)",
              }}
            >
              <div className="relative h-full w-full" style={deepSilkFade}>
                <SilkArtworkCell
                  art={seg3}
                  onInspect={onInspect}
                  priority
                  sizes="(max-width: 640px) 34vw, 320px"
                />
                {/* Cylindrical silk lighting: shaded left fold -> luminous center -> wrapped right bend */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(8,46,41,0.20) 0%, rgba(8,46,41,0.04) 16%, rgba(255,253,246,0.14) 54%, rgba(12,62,54,0.06) 80%, rgba(8,46,41,0.22) 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SEGMENT 4: Diagonal Sweep Down-Left (3 works, left 6% -> right 60%) */}
        {/* ================================================================= */}
        {seg4.length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "6%",
              top: "25.4%",
              width: "54%",
              height: "22.4%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v23-s4)",
                WebkitClipPath: "url(#silk-v23-s4)",
                // Subtle softening along the far-right receding fold edge
                maskImage:
                  "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 92%, rgba(0,0,0,0.72) 100%)",
                WebkitMaskImage:
                  "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 92%, rgba(0,0,0,0.72) 100%)",
              }}
            >
              <div
                className="relative grid h-full w-full divide-x divide-[#fffdf8]/16"
                style={{
                  gridTemplateColumns: `repeat(${seg4.length}, minmax(0, 1fr))`,
                  ...deepSilkFade,
                }}
              >
                {seg4.map((art) => (
                  <SilkArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 640px) 20vw, 200px"
                  />
                ))}
                {/* 3D Cylindrical diagonal silk shading */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(8,46,41,0.22) 0%, rgba(8,46,41,0.04) 15%, rgba(255,253,246,0.12) 52%, rgba(8,46,41,0.04) 84%, rgba(8,46,41,0.20) 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SEGMENT 5: Grand Centerpiece Wave (3 BIG works, left 6% -> right 92%) */}
        {/* ================================================================= */}
        {seg5.length > 0 && (
          <div
            className="absolute z-10"
            style={{
              left: "6%",
              top: "44.6%",
              width: "86%",
              height: "25%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v23-s5)",
                WebkitClipPath: "url(#silk-v23-s5)",
              }}
            >
              <div
                className="relative grid h-full w-full divide-x divide-[#fffdf8]/16"
                style={{
                  gridTemplateColumns: `repeat(${seg5.length}, minmax(0, 1fr))`,
                  ...deepSilkFade,
                }}
              >
                {seg5.map((art) => (
                  <SilkArtworkCell
                    key={art.id}
                    art={art}
                    onInspect={onInspect}
                    sizes="(max-width: 640px) 32vw, 315px"
                  />
                ))}
                {/* Grand centerpiece cylindrical silk lighting catching upper-right sunlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(8,46,41,0.18) 0%, rgba(8,46,41,0.03) 10%, rgba(255,253,246,0.14) 56%, rgba(12,62,54,0.05) 85%, rgba(8,46,41,0.22) 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SEGMENT 6: Lower-Right Turn (left tangent 64% -> right 92%)       */}
        {/* ================================================================= */}
        {seg6 && (
          <div
            className="absolute z-10"
            style={{
              left: "64%",
              top: "58.6%",
              width: "28%",
              height: "19%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v23-s6)",
                WebkitClipPath: "url(#silk-v23-s6)",
              }}
            >
              <div className="relative h-full w-full" style={deepSilkFade}>
                <SilkArtworkCell
                  art={seg6}
                  onInspect={onInspect}
                  sizes="(max-width: 640px) 32vw, 300px"
                />
                {/* Cylindrical fold shading curving down-left from right centerpiece apex */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(8,46,41,0.22) 0%, rgba(8,46,41,0.04) 18%, rgba(255,253,246,0.12) 55%, rgba(8,46,41,0.18) 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SEGMENT 7: Final Ocean Plunge (left tangent 64% -> soft right fade) */}
        {/* ================================================================= */}
        {seg7 && (
          <div
            className="absolute z-10"
            style={{
              left: "64%",
              top: "74.6%",
              width: "34%",
              height: "22%",
            }}
          >
            <div
              className="relative h-full w-full overflow-hidden"
              style={{
                clipPath: "url(#silk-v23-s7)",
                WebkitClipPath: "url(#silk-v23-s7)",
                // Soft right-edge mist dissolution removes any sharp vertical cliff on the right!
                maskImage:
                  "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 76%, rgba(0,0,0,0.45) 92%, rgba(0,0,0,0) 100%)",
                WebkitMaskImage:
                  "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 76%, rgba(0,0,0,0.45) 92%, rgba(0,0,0,0) 100%)",
              }}
            >
              <div
                className="relative h-full w-full"
                style={{
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.94) 34%, rgba(0,0,0,0.44) 68%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.98) 0%, rgba(0,0,0,0.94) 34%, rgba(0,0,0,0.44) 68%, rgba(0,0,0,0) 100%)",
                }}
              >
                <SilkArtworkCell
                  art={seg7}
                  onInspect={onInspect}
                  sizes="(max-width: 640px) 38vw, 360px"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(8,46,41,0.18) 0%, rgba(8,46,41,0.03) 18%, rgba(255,253,246,0.10) 58%, transparent 100%)",
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
