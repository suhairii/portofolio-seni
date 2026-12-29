"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { normalizeRotationDeg } from "@/lib/rotation";
import { SoftCloud } from "@/components/sea/SurfaceAtmosphereTop";

interface SilkFilmstripHeroProps {
  artworks: Artwork[];
  onInspect: (art: Artwork) => void;
}

interface HoveredSilkItem {
  art: Artwork;
  /** Percentage center X inside the 1000x1140 silk canvas */
  cxPct: number;
  /** Percentage safe Y inside the 1000x1140 silk canvas */
  cyPct: number;
}

/**
 * Curates 11 upright fine-art showcase works for the exact 7-segment poster
 * flow (1 - 1 - 1 - 3 - 3 - 1 - 1):
 * - If user explicitly curated works in Studio (`items.length <= 11`), honors their exact order.
 * - Otherwise auto-curates upright, richly shaded fine-art & scenic illustrations
 *   (prioritizing Colored Pencil & Watercolor first so Segment 1 opens with a striking upright piece,
 *   while avoiding white-box infographics/shirts in the default Hero silk flow).
 */
function selectPosterSilkWorks(items: Artwork[]): Artwork[] {
  if (items.length <= 11) return items;

  const upright = items.filter((a) => normalizeRotationDeg(a.rotation) === 0);
  const pool = upright.length >= 11 ? upright : items;

  const scored = [...pool].sort((a, b) => {
    const rank = (art: Artwork) => {
      const m = `${art.medium} ${art.series} ${art.title} ${art.groupId ?? ""}`.toLowerCase();
      if (m.includes("infographic") || m.includes("siklus") || m.includes("shirt") || m.includes("kaos")) {
        return 4;
      }
      if (m.includes("black and white") || m.includes("bnw")) {
        return 2;
      }
      if (m.includes("colored pencil")) return 0;
      if (m.includes("watercolor")) return 1;
      return 3;
    };
    return rank(a) - rank(b);
  });

  // Take rich fine-art works + balanced architectural/digital scenic works (excluding tier 4 if enough exist)
  const preferred = scored.filter((art) => {
    const m = `${art.medium} ${art.series} ${art.title}`.toLowerCase();
    return !(m.includes("infographic") || m.includes("siklus") || m.includes("shirt"));
  });
  const finalPool = preferred.length >= 11 ? preferred : scored;

  const picked: Artwork[] = [];
  const step = (finalPool.length - 1) / 10;
  const used = new Set<string>();
  for (let i = 0; i < 11; i++) {
    const idx = Math.round(i * step);
    const candidate = finalPool[idx];
    if (candidate && !used.has(candidate.id)) {
      picked.push(candidate);
      used.add(candidate.id);
    }
  }
  for (const item of finalPool) {
    if (picked.length >= 11) break;
    if (!used.has(item.id)) {
      picked.push(item);
      used.add(item.id);
    }
  }
  return picked.slice(0, 11);
}

/**
 * V24 Awwwards Unified Isotropic C1 Silk Ribbon Hero (`viewBox="0 0 1000 1140"`):
 * - Entire 7-segment "In the Flow of Silk" sculpture lives in ONE single isotropic
 *   SVG coordinate space so zooming (25%-400%) or resizing NEVER breaks a single bend!
 * - Exact mathematical C1 vertical-tangent continuity (dx/dt = 0, dy/dt > 0) at ALL
 *   6 turning creases (x = 492, 316, 608, 64, 932, 646) -> ZERO sharp V-spikes,
 *   ZERO pointy beaks, ZERO disconnected corners!
 * - True SVG grayscale `<mask>` directional fades aligned perpendicular to diagonal
 *   ribbon slants + 3D cylindrical wrap shading & fold ambient occlusion (ZERO white strokes!).
 * - Completely static & poised, with crisp floating museum hover title & Lightbox click.
 */
export function SilkFilmstripHero({
  artworks,
  onInspect,
}: SilkFilmstripHeroProps) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState<HoveredSilkItem | null>(null);

  const works = useMemo(() => selectPosterSilkWorks(artworks), [artworks]);

  const seg1 = works[0];
  const seg2 = works[1];
  const seg3 = works[2];
  const seg4 = works.slice(3, 6);
  const seg5 = works.slice(6, 9);
  const seg6 = works[9];
  const seg7 = works[10];

  const handleKeyActivate = (e: React.KeyboardEvent, art: Artwork) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onInspect(art);
    }
  };

  // Seg 4 spans x: 64 -> 608 (width 544 split cleanly into 3 equal slices of ~181.3)
  const seg4Slots = [
    { x: 64, w: 182, cx: 155, cy: 545 },
    { x: 246, w: 181, cx: 336, cy: 496 },
    { x: 427, w: 181, cx: 517, cy: 446 },
  ];

  // Seg 5 spans x: 64 -> 932 (width 868 split cleanly into 3 equal slices of ~289.3)
  const seg5Slots = [
    { x: 64, w: 290, cx: 209, cy: 710 },
    { x: 354, w: 289, cx: 498, cy: 710 },
    { x: 643, w: 289, cx: 787, cy: 710 },
  ];

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.95, delay: 0.08, ease: EASE_OCEAN }}
      className="relative mx-auto w-full max-w-[1040px] pb-2 sm:pb-8"
    >
      {/* Unified Isotropic Poster Container (exact 1000:1140 aspect ratio at every viewport & zoom!) */}
      <div className="relative mx-auto w-full aspect-[1000/1140]">
        {/* Soft morning sky clouds cradling Segment 1's top-left emergence */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[4.5%] -left-[9%] z-20 w-[34%] opacity-88"
        >
          <SoftCloud idPrefix="v24-entry-cl-a" className="h-auto w-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[1.5%] -left-[4%] z-20 w-[23%] opacity-68"
        >
          <SoftCloud idPrefix="v24-entry-cl-b" backlit className="h-auto w-full" />
        </div>

        {/* =================================================================== */}
        {/* SINGLE UNIFIED ISOTROPIC SVG SILK RIBBON (1000 x 1140)              */}
        {/* Every turn shares exact C1 vertical-tangent geometry (0 sharp tips) */}
        {/* =================================================================== */}
        <svg
          viewBox="0 0 1000 1140"
          fill="none"
          className="relative z-10 block h-full w-full overflow-visible select-none"
          aria-label="Curated portfolio artworks arranged in a flowing silk S-curve"
        >
          <defs>
            {/* ------------------------------------------------------------- */}
            {/* 1. EXACT C1 VERTICAL-TANGENT CLIP PATHS (ALL 7 SILK SEGMENTS) */}
            {/* Turning x-axes locked: 492 -> 316 -> 608 -> 64 -> 932 -> 646  */}
            {/* ------------------------------------------------------------- */}

            {/* SEG 1: Top-left emergence -> pure vertical tangent at (492, 78) -> 180deg return arc */}
            <clipPath id="v24-c1">
              <path d="M 80,12 C 245,8 400,15 460,40 C 484,50 492,64 492,78 C 492,114 446,138 338,162 L 296,172 L 296,216 L 80,216 Z" />
            </clipPath>

            {/* SEG 2: Pure vertical tangent at (492, 102) -> parallel return curve -> pure vertical tangent at (316, 212) */}
            <clipPath id="v24-c2">
              <path d="M 492,102 C 492,138 446,162 365,180 C 334,187 316,198 316,212 L 316,282 L 492,262 Z" />
            </clipPath>

            {/* SEG 3: Starts IN FRONT at exact (316, 212) vertical tangent -> sweeps down-right -> pure vertical tangent at (608, 344) -> 180deg return arc */}
            <clipPath id="v24-c3">
              <path d="M 316,212 C 316,242 372,258 486,280 C 566,296 608,316 608,344 C 608,380 554,404 430,432 L 316,454 Z" />
            </clipPath>

            {/* SEG 4: Pure vertical tangent at (608, 368) -> sweeping diagonal down-left -> pure vertical tangent at (64, 592) */}
            <clipPath id="v24-c4">
              <path d="M 608,368 C 608,404 556,428 430,456 C 280,490 156,516 98,546 C 72,560 64,574 64,592 L 64,742 L 608,610 Z" />
            </clipPath>

            {/* SEG 5: Starts IN FRONT at exact (64, 592) vertical tangent -> grand centerpiece sweep -> pure vertical tangent at (932, 728) -> 180deg return arc */}
            <clipPath id="v24-c5">
              <path d="M 64,592 C 64,626 112,642 230,642 L 690,642 C 830,642 932,664 932,728 C 932,786 864,818 730,852 L 64,894 Z" />
            </clipPath>

            {/* SEG 6: Pure vertical tangent at (932, 754) -> diagonal lower-right sweep -> pure vertical tangent at (646, 942) */}
            <clipPath id="v24-c6">
              <path d="M 932,754 C 932,810 864,844 745,876 C 680,894 646,914 646,942 L 646,1050 L 932,990 Z" />
            </clipPath>

            {/* SEG 7: Starts IN FRONT at exact (646, 942) vertical tangent -> smooth lower plunge into ocean horizon */}
            <clipPath id="v24-c7">
              <path d="M 646,942 C 646,972 694,988 818,992 L 990,994 L 990,1140 L 646,1140 Z" />
            </clipPath>

            {/* Individual vertical column clip slices for multi-work bands (Seg 4 & Seg 5) */}
            {seg4Slots.map((slot, i) => (
              <clipPath key={`c4s-${i}`} id={`v24-c4-s${i}`}>
                <rect x={slot.x} y={350} width={slot.w} height={410} />
              </clipPath>
            ))}
            {seg5Slots.map((slot, i) => (
              <clipPath key={`c5s-${i}`} id={`v24-c5-s${i}`}>
                <rect x={slot.x} y={580} width={slot.w} height={330} />
              </clipPath>
            ))}

            {/* ------------------------------------------------------------- */}
            {/* 2. DIRECTIONAL PERPENDICULAR SILK-FADE GRADIENTS & MASKS      */}
            {/* ------------------------------------------------------------- */}

            {/* Seg 1 dual-axis mask: soft cloud left fade + soft silky bottom fade */}
            <linearGradient id="v24-g1-v" gradientUnits="userSpaceOnUse" x1="286" y1="20" x2="286" y2="206">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="44%" stopColor="white" stopOpacity="0.98" />
              <stop offset="72%" stopColor="white" stopOpacity="0.48" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v24-g1-h" gradientUnits="userSpaceOnUse" x1="80" y1="100" x2="215" y2="100">
              <stop offset="0%" stopColor="black" stopOpacity="1" />
              <stop offset="38%" stopColor="black" stopOpacity="0.38" />
              <stop offset="100%" stopColor="black" stopOpacity="0" />
            </linearGradient>
            <mask id="v24-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="80" y="0" width="420" height="220" fill="url(#v24-g1-v)" />
              <rect x="80" y="0" width="145" height="220" fill="url(#v24-g1-h)" />
            </mask>

            {/* Seg 2 mask: perpendicular to slant from (492,102) -> (316,212) */}
            <linearGradient id="v24-g2" gradientUnits="userSpaceOnUse" x1="392" y1="148" x2="424" y2="254">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="56%" stopColor="white" stopOpacity="0.95" />
              <stop offset="84%" stopColor="white" stopOpacity="0.36" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v24-m2" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="310" y="96" width="190" height="190" fill="url(#v24-g2)" />
            </mask>

            {/* Seg 3 mask: smooth downward-left perpendicular silk dissolution */}
            <linearGradient id="v24-g3" gradientUnits="userSpaceOnUse" x1="470" y1="242" x2="438" y2="438">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="48%" stopColor="white" stopOpacity="0.96" />
              <stop offset="76%" stopColor="white" stopOpacity="0.44" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v24-m3" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="310" y="205" width="305" height="255" fill="url(#v24-g3)" />
            </mask>

            {/* Seg 4 mask: EXACT PERPENDICULAR NORMAL to diagonal slant (608,368 -> 64,592)!
                Ensures all 3 artworks across the diagonal have identical lush silk height! */}
            <linearGradient id="v24-g4" gradientUnits="userSpaceOnUse" x1="312" y1="452" x2="386" y2="634">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="44%" stopColor="white" stopOpacity="0.98" />
              <stop offset="74%" stopColor="white" stopOpacity="0.46" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v24-m4" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="58" y="360" width="558" height="390" fill="url(#v24-g4)" />
            </mask>

            {/* Seg 5 mask: Grand centerpiece silky horizontal fade */}
            <linearGradient id="v24-g5" gradientUnits="userSpaceOnUse" x1="498" y1="615" x2="498" y2="884">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="44%" stopColor="white" stopOpacity="0.98" />
              <stop offset="74%" stopColor="white" stopOpacity="0.44" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v24-m5" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="58" y="586" width="882" height="314" fill="url(#v24-g5)" />
            </mask>

            {/* Seg 6 mask: EXACT PERPENDICULAR NORMAL to lower-right diagonal slant (932,754 -> 646,942)! */}
            <linearGradient id="v24-g6" gradientUnits="userSpaceOnUse" x1="775" y1="836" x2="848" y2="996">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="46%" stopColor="white" stopOpacity="0.96" />
              <stop offset="78%" stopColor="white" stopOpacity="0.38" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v24-m6" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="640" y="748" width="300" height="310" fill="url(#v24-g6)" />
            </mask>

            {/* Seg 7 dual-axis mask: melts softly right & downward straight into 5-layer ocean waves */}
            <linearGradient id="v24-g7-v" gradientUnits="userSpaceOnUse" x1="818" y1="952" x2="818" y2="1136">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="38%" stopColor="white" stopOpacity="0.95" />
              <stop offset="70%" stopColor="white" stopOpacity="0.42" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v24-g7-r" gradientUnits="userSpaceOnUse" x1="885" y1="1040" x2="990" y2="1040">
              <stop offset="0%" stopColor="black" stopOpacity="0" />
              <stop offset="60%" stopColor="black" stopOpacity="0.42" />
              <stop offset="100%" stopColor="black" stopOpacity="1" />
            </linearGradient>
            <mask id="v24-m7" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="640" y="936" width="355" height="206" fill="url(#v24-g7-v)" />
              <rect x="880" y="936" width="115" height="206" fill="url(#v24-g7-r)" />
            </mask>

            {/* ------------------------------------------------------------- */}
            {/* 3. 3D CYLINDRICAL SILK-FOLD LIGHTING & AMBIENT OCCLUSION      */}
            {/* (Zero white borders - pure painterly wrap light & depth!)     */}
            {/* ------------------------------------------------------------- */}
            <linearGradient id="v24-shade-r" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fffef8" stopOpacity="0.04" />
              <stop offset="50%" stopColor="#fffef8" stopOpacity="0.14" />
              <stop offset="78%" stopColor="#0e4d44" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#07312b" stopOpacity="0.26" />
            </linearGradient>

            <linearGradient id="v24-shade-both" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#07312b" stopOpacity="0.26" />
              <stop offset="14%" stopColor="#0e4d44" stopOpacity="0.04" />
              <stop offset="54%" stopColor="#fffef8" stopOpacity="0.14" />
              <stop offset="84%" stopColor="#0e4d44" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#07312b" stopOpacity="0.26" />
            </linearGradient>

            <linearGradient id="v24-shade-l" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#07312b" stopOpacity="0.24" />
              <stop offset="18%" stopColor="#0e4d44" stopOpacity="0.04" />
              <stop offset="58%" stopColor="#fffef8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#fffef8" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="v24-shade-inner" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#07312b" stopOpacity="0.28" />
              <stop offset="48%" stopColor="#0e4d44" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#07312b" stopOpacity="0.22" />
            </linearGradient>

            {/* Atmospheric pastel-silk aura softly glowing behind the entire S-spine */}
            <linearGradient id="v24-aura" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffef9" stopOpacity="0.72" />
              <stop offset="48%" stopColor="#edf8f4" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#c4e8de" stopOpacity="0.34" />
            </linearGradient>

            <filter id="v24-aura-blur" x="-15%" y="-10%" width="130%" height="120%">
              <feGaussianBlur stdDeviation="24" />
            </filter>
          </defs>

          {/* LAYER 0: Whisper-soft atmospheric silk aura unifying the winding negative space */}
          <path
            d="M 150,76 C 365,62 500,90 440,148 C 330,192 332,256 540,312 C 625,356 260,446 110,552 C 58,602 180,660 510,666 C 865,672 955,754 810,836 C 655,902 685,990 885,1050"
            stroke="url(#v24-aura)"
            strokeWidth="128"
            strokeLinecap="round"
            filter="url(#v24-aura-blur)"
            opacity="0.58"
          />

          {/* =============================================================== */}
          {/* LAYER 1: SEGMENT 1 (Top-Left Emergence -> Right Vertical 492)   */}
          {/* =============================================================== */}
          {seg1 && (
            <g mask="url(#v24-m1)">
              <g
                clipPath="url(#v24-c1)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg1.title}`}
                onClick={() => onInspect(seg1)}
                onKeyDown={(e) => handleKeyActivate(e, seg1)}
                onMouseEnter={() =>
                  setHovered({ art: seg1, cxPct: 30, cyPct: 8 })
                }
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer outline-none"
              >
                <rect x="80" y="0" width="416" height="220" fill="#e6f1ed" />
                <image
                  href={seg1.image}
                  x="80"
                  y="4"
                  width="414"
                  height="216"
                  preserveAspectRatio="xMidYMin slice"
                  opacity={hovered?.art.id === seg1.id ? 1 : 0.94}
                  className="transition-opacity duration-300"
                />
                <rect
                  x="80"
                  y="0"
                  width="414"
                  height="220"
                  fill="url(#v24-shade-r)"
                  pointerEvents="none"
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* LAYER 2: SEGMENT 2 (Inner Crescent Curl: 492 -> 316, Behind S3) */}
          {/* =============================================================== */}
          {seg2 && (
            <g mask="url(#v24-m2)">
              <g
                clipPath="url(#v24-c2)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg2.title}`}
                onClick={() => onInspect(seg2)}
                onKeyDown={(e) => handleKeyActivate(e, seg2)}
                onMouseEnter={() =>
                  setHovered({ art: seg2, cxPct: 40.5, cyPct: 16.5 })
                }
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer outline-none"
              >
                <rect x="316" y="100" width="178" height="184" fill="#e6f1ed" />
                <image
                  href={seg2.image}
                  x="316"
                  y="100"
                  width="178"
                  height="180"
                  preserveAspectRatio="xMidYMin slice"
                  opacity={hovered?.art.id === seg2.id ? 1 : 0.92}
                  className="transition-opacity duration-300"
                />
                <rect
                  x="316"
                  y="100"
                  width="178"
                  height="184"
                  fill="url(#v24-shade-inner)"
                  pointerEvents="none"
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* LAYER 3: SEGMENT 3 (In Front at 316 -> Right Vertical 608)      */}
          {/* =============================================================== */}
          {seg3 && (
            <g mask="url(#v24-m3)">
              <g
                clipPath="url(#v24-c3)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg3.title}`}
                onClick={() => onInspect(seg3)}
                onKeyDown={(e) => handleKeyActivate(e, seg3)}
                onMouseEnter={() =>
                  setHovered({ art: seg3, cxPct: 46, cyPct: 28 })
                }
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer outline-none"
              >
                <rect x="316" y="210" width="294" height="248" fill="#e6f1ed" />
                <image
                  href={seg3.image}
                  x="316"
                  y="210"
                  width="294"
                  height="245"
                  preserveAspectRatio="xMidYMin slice"
                  opacity={hovered?.art.id === seg3.id ? 1 : 0.94}
                  className="transition-opacity duration-300"
                />
                <rect
                  x="316"
                  y="210"
                  width="294"
                  height="248"
                  fill="url(#v24-shade-both)"
                  pointerEvents="none"
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* LAYER 4: SEGMENT 4 (Diagonal Down-Left 3 Works: 608 -> 64)      */}
          {/* =============================================================== */}
          {seg4.length > 0 && (
            <g mask="url(#v24-m4)">
              <g clipPath="url(#v24-c4)">
                <rect x="64" y="366" width="546" height="380" fill="#e6f1ed" />
                {seg4.map((art, i) => {
                  const slot = seg4Slots[i];
                  if (!slot) return null;
                  // Align each image's top Y smoothly along the diagonal ribbon slope
                  const imgY = i === 0 ? 485 : i === 1 ? 430 : 368;
                  return (
                    <g
                      key={art.id}
                      clipPath={`url(#v24-c4-s${i})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${art.title}`}
                      onClick={() => onInspect(art)}
                      onKeyDown={(e) => handleKeyActivate(e, art)}
                      onMouseEnter={() =>
                        setHovered({
                          art,
                          cxPct: slot.cx / 10,
                          cyPct: (slot.cy / 1140) * 100,
                        })
                      }
                      onMouseLeave={() => setHovered(null)}
                      className="cursor-pointer outline-none"
                    >
                      <image
                        href={art.image}
                        x={slot.x}
                        y={imgY}
                        width={slot.w + 1}
                        height={265}
                        preserveAspectRatio="xMidYMin slice"
                        opacity={hovered?.art.id === art.id ? 1 : 0.94}
                        className="transition-opacity duration-300"
                      />
                    </g>
                  );
                })}
                {/* Ultra-subtle hairline silk seams between adjacent artworks */}
                <line x1="246" y1="450" x2="246" y2="700" stroke="#fffef8" strokeOpacity="0.22" strokeWidth="1" pointerEvents="none" />
                <line x1="427" y1="400" x2="427" y2="660" stroke="#fffef8" strokeOpacity="0.22" strokeWidth="1" pointerEvents="none" />
                {/* Continuous 3D cylindrical wrap lighting across the diagonal fold */}
                <rect
                  x="64"
                  y="366"
                  width="546"
                  height="380"
                  fill="url(#v24-shade-both)"
                  pointerEvents="none"
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* LAYER 5: SEGMENT 5 (Grand Centerpiece 3 Works: 64 -> 932)       */}
          {/* =============================================================== */}
          {seg5.length > 0 && (
            <g mask="url(#v24-m5)">
              <g clipPath="url(#v24-c5)">
                <rect x="64" y="590" width="870" height="310" fill="#e6f1ed" />
                {seg5.map((art, i) => {
                  const slot = seg5Slots[i];
                  if (!slot) return null;
                  return (
                    <g
                      key={art.id}
                      clipPath={`url(#v24-c5-s${i})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Inspect ${art.title}`}
                      onClick={() => onInspect(art)}
                      onKeyDown={(e) => handleKeyActivate(e, art)}
                      onMouseEnter={() =>
                        setHovered({
                          art,
                          cxPct: slot.cx / 10,
                          cyPct: (slot.cy / 1140) * 100,
                        })
                      }
                      onMouseLeave={() => setHovered(null)}
                      className="cursor-pointer outline-none"
                    >
                      <image
                        href={art.image}
                        x={slot.x}
                        y={612}
                        width={slot.w + 1}
                        height={285}
                        preserveAspectRatio="xMidYMin slice"
                        opacity={hovered?.art.id === art.id ? 1 : 0.95}
                        className="transition-opacity duration-300"
                      />
                    </g>
                  );
                })}
                <line x1="354" y1="635" x2="354" y2="890" stroke="#fffef8" strokeOpacity="0.2" strokeWidth="1" pointerEvents="none" />
                <line x1="643" y1="635" x2="643" y2="890" stroke="#fffef8" strokeOpacity="0.2" strokeWidth="1" pointerEvents="none" />
                <rect
                  x="64"
                  y="590"
                  width="870"
                  height="310"
                  fill="url(#v24-shade-both)"
                  pointerEvents="none"
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* LAYER 6: SEGMENT 6 (Lower-Right Turn: 932 -> 646, Behind S7)    */}
          {/* =============================================================== */}
          {seg6 && (
            <g mask="url(#v24-m6)">
              <g
                clipPath="url(#v24-c6)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg6.title}`}
                onClick={() => onInspect(seg6)}
                onKeyDown={(e) => handleKeyActivate(e, seg6)}
                onMouseEnter={() =>
                  setHovered({ art: seg6, cxPct: 79, cyPct: 79 })
                }
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer outline-none"
              >
                <rect x="646" y="752" width="288" height="300" fill="#e6f1ed" />
                <image
                  href={seg6.image}
                  x="646"
                  y="756"
                  width="288"
                  height="285"
                  preserveAspectRatio="xMidYMin slice"
                  opacity={hovered?.art.id === seg6.id ? 1 : 0.94}
                  className="transition-opacity duration-300"
                />
                <rect
                  x="646"
                  y="752"
                  width="288"
                  height="300"
                  fill="url(#v24-shade-both)"
                  pointerEvents="none"
                />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* LAYER 7: SEGMENT 7 (In Front at 646 -> Plunging into Ocean!)    */}
          {/* =============================================================== */}
          {seg7 && (
            <g mask="url(#v24-m7)">
              <g
                clipPath="url(#v24-c7)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg7.title}`}
                onClick={() => onInspect(seg7)}
                onKeyDown={(e) => handleKeyActivate(e, seg7)}
                onMouseEnter={() =>
                  setHovered({ art: seg7, cxPct: 80, cyPct: 91 })
                }
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer outline-none"
              >
                <rect x="646" y="940" width="346" height="202" fill="#e6f1ed" />
                <image
                  href={seg7.image}
                  x="646"
                  y="954"
                  width="346"
                  height="190"
                  preserveAspectRatio="xMidYMin slice"
                  opacity={hovered?.art.id === seg7.id ? 1 : 0.94}
                  className="transition-opacity duration-300"
                />
                <rect
                  x="646"
                  y="940"
                  width="346"
                  height="202"
                  fill="url(#v24-shade-l)"
                  pointerEvents="none"
                />
              </g>
            </g>
          )}
        </svg>

        {/* Crisp Floating Museum Hover Caption Pill (never clipped by SVG masks) */}
        {hovered && (
          <div
            aria-hidden="true"
            style={{
              left: `${hovered.cxPct}%`,
              top: `${hovered.cyPct}%`,
            }}
            className="pointer-events-none absolute z-30 max-w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-[3px] border border-[#fffef8]/25 bg-[#082e29]/82 px-3 py-1.5 text-center shadow-lg backdrop-blur-xs transition-opacity duration-200"
          >
            <p className="truncate font-display text-xs font-medium text-[#f8fcfa] sm:text-sm">
              {hovered.art.title}
            </p>
            <p className="truncate text-[10px] text-[#b9e1d6]">
              {hovered.art.medium}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
