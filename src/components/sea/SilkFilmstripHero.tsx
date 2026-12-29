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
  cxPct: number;
  cyPct: number;
}

/**
 * Sparse translucent glass-like coastal water pearls drifting gently outside the
 * centrifugal bends of the liquid-silk S-curve (refined restraint, zero clutter over artworks).
 */
const LIQUID_PEARLS: Array<{ cx: number; cy: number; r: number; op: number }> = [
  { cx: 522, cy: 52, r: 3.4, op: 0.72 },
  { cx: 540, cy: 96, r: 2.3, op: 0.56 },
  { cx: 288, cy: 196, r: 3.0, op: 0.64 },
  { cx: 636, cy: 322, r: 4.2, op: 0.74 },
  { cx: 656, cy: 364, r: 2.5, op: 0.55 },
  { cx: 112, cy: 500, r: 3.6, op: 0.68 },
  { cx: 34, cy: 584, r: 4.4, op: 0.74 },
  { cx: 48, cy: 642, r: 2.6, op: 0.58 },
  { cx: 958, cy: 696, r: 4.8, op: 0.76 },
  { cx: 974, cy: 748, r: 2.8, op: 0.58 },
  { cx: 616, cy: 924, r: 3.8, op: 0.7 },
  { cx: 622, cy: 968, r: 2.4, op: 0.55 },
  { cx: 956, cy: 1036, r: 4.4, op: 0.72 },
];

/**
 * Curates 11 upright fine-art showcase works for the 7-segment silk flow
 * (1 - 1 - 1 - 3 - 3 - 1 - 1), honoring explicit Studio selections first.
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
 * V25 Awwwards Refined Liquid-Silk Water Stream S-Curve (`viewBox="0 0 1000 1140"`):
 * - Preserves V24's exact C1 vertical-tangent isotropic SVG geometry across all 6 turns.
 * - Weaves refined, gossamer, tapered calligraphic liquid-silk water filaments along the
 *   exact S-curve spine & outer turns (closed tapered watercolor shapes, NOT harsh uniform
 *   strokes or brutal splashes) plus 13 delicate glass water pearls orbiting outer bends.
 * - The liquid-silk tail pours smoothly down into the curled watercolor ocean waves below,
 *   uniting the Hero artworks and ocean world into ONE continuous visual story.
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

  const seg4Slots = [
    { x: 64, w: 182, cx: 155, cy: 545 },
    { x: 246, w: 181, cx: 336, cy: 496 },
    { x: 427, w: 181, cx: 517, cy: 446 },
  ];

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
      className="relative mx-auto w-full max-w-[1040px] pb-2 sm:pb-6"
    >
      {/* Unified Isotropic Poster Container (exact 1000:1140 aspect ratio at every viewport & zoom) */}
      <div className="relative mx-auto w-full aspect-[1000/1140]">
        {/* Soft morning sky clouds cradling Segment 1's top-left emergence */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[4.5%] -left-[9%] z-20 w-[34%] opacity-86"
        >
          <SoftCloud idPrefix="v25-entry-cl-a" className="h-auto w-full" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[1.5%] -left-[4%] z-20 w-[23%] opacity-66"
        >
          <SoftCloud idPrefix="v25-entry-cl-b" backlit className="h-auto w-full" />
        </div>

        {/* =================================================================== */}
        {/* SINGLE UNIFIED ISOTROPIC SVG SILK-WATER SCULPTURE (1000 x 1140)     */}
        {/* =================================================================== */}
        <svg
          viewBox="0 0 1000 1140"
          fill="none"
          className="relative z-10 block h-full w-full overflow-visible select-none"
          aria-label="Curated portfolio artworks arranged in a flowing liquid-silk S-curve"
        >
          <defs>
            {/* 1. EXACT C1 VERTICAL-TANGENT CLIP PATHS (492 -> 316 -> 608 -> 64 -> 932 -> 646) */}
            <clipPath id="v25-c1">
              <path d="M 80,12 C 245,8 400,15 460,40 C 484,50 492,64 492,78 C 492,114 446,138 338,162 L 296,172 L 296,216 L 80,216 Z" />
            </clipPath>
            <clipPath id="v25-c2">
              <path d="M 492,102 C 492,138 446,162 365,180 C 334,187 316,198 316,212 L 316,282 L 492,262 Z" />
            </clipPath>
            <clipPath id="v25-c3">
              <path d="M 316,212 C 316,242 372,258 486,280 C 566,296 608,316 608,344 C 608,380 554,404 430,432 L 316,454 Z" />
            </clipPath>
            <clipPath id="v25-c4">
              <path d="M 608,368 C 608,404 556,428 430,456 C 280,490 156,516 98,546 C 72,560 64,574 64,592 L 64,742 L 608,610 Z" />
            </clipPath>
            <clipPath id="v25-c5">
              <path d="M 64,592 C 64,626 112,642 230,642 L 690,642 C 830,642 932,664 932,728 C 932,786 864,818 730,852 L 64,894 Z" />
            </clipPath>
            <clipPath id="v25-c6">
              <path d="M 932,754 C 932,810 864,844 745,876 C 680,894 646,914 646,942 L 646,1050 L 932,990 Z" />
            </clipPath>
            <clipPath id="v25-c7">
              <path d="M 646,942 C 646,972 694,988 818,992 L 990,994 L 990,1140 L 646,1140 Z" />
            </clipPath>

            {seg4Slots.map((slot, i) => (
              <clipPath key={`c4s-${i}`} id={`v25-c4-s${i}`}>
                <rect x={slot.x} y={350} width={slot.w} height={410} />
              </clipPath>
            ))}
            {seg5Slots.map((slot, i) => (
              <clipPath key={`c5s-${i}`} id={`v25-c5-s${i}`}>
                <rect x={slot.x} y={580} width={slot.w} height={330} />
              </clipPath>
            ))}

            {/* 2. DIRECTIONAL PERPENDICULAR SILK-FADE MASKS */}
            <linearGradient id="v25-g1-v" gradientUnits="userSpaceOnUse" x1="286" y1="20" x2="286" y2="212">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="54%" stopColor="white" stopOpacity="0.98" />
              <stop offset="80%" stopColor="white" stopOpacity="0.46" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v25-g1-h" gradientUnits="userSpaceOnUse" x1="80" y1="100" x2="215" y2="100">
              <stop offset="0%" stopColor="black" stopOpacity="1" />
              <stop offset="38%" stopColor="black" stopOpacity="0.38" />
              <stop offset="100%" stopColor="black" stopOpacity="0" />
            </linearGradient>
            <mask id="v25-m1" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="80" y="0" width="420" height="220" fill="url(#v25-g1-v)" />
              <rect x="80" y="0" width="145" height="220" fill="url(#v25-g1-h)" />
            </mask>

            <linearGradient id="v25-g2" gradientUnits="userSpaceOnUse" x1="392" y1="148" x2="424" y2="254">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="56%" stopColor="white" stopOpacity="0.95" />
              <stop offset="84%" stopColor="white" stopOpacity="0.36" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v25-m2" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="310" y="96" width="190" height="190" fill="url(#v25-g2)" />
            </mask>

            <linearGradient id="v25-g3" gradientUnits="userSpaceOnUse" x1="470" y1="242" x2="438" y2="438">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="48%" stopColor="white" stopOpacity="0.96" />
              <stop offset="76%" stopColor="white" stopOpacity="0.44" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v25-m3" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="310" y="205" width="305" height="255" fill="url(#v25-g3)" />
            </mask>

            <linearGradient id="v25-g4" gradientUnits="userSpaceOnUse" x1="312" y1="452" x2="386" y2="634">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="44%" stopColor="white" stopOpacity="0.98" />
              <stop offset="74%" stopColor="white" stopOpacity="0.46" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v25-m4" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="58" y="360" width="558" height="390" fill="url(#v25-g4)" />
            </mask>

            <linearGradient id="v25-g5" gradientUnits="userSpaceOnUse" x1="498" y1="615" x2="498" y2="884">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="44%" stopColor="white" stopOpacity="0.98" />
              <stop offset="74%" stopColor="white" stopOpacity="0.44" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v25-m5" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="58" y="586" width="882" height="314" fill="url(#v25-g5)" />
            </mask>

            <linearGradient id="v25-g6" gradientUnits="userSpaceOnUse" x1="775" y1="836" x2="848" y2="996">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="46%" stopColor="white" stopOpacity="0.96" />
              <stop offset="78%" stopColor="white" stopOpacity="0.38" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id="v25-m6" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="640" y="748" width="300" height="310" fill="url(#v25-g6)" />
            </mask>

            <linearGradient id="v25-g7-v" gradientUnits="userSpaceOnUse" x1="818" y1="952" x2="818" y2="1136">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="38%" stopColor="white" stopOpacity="0.95" />
              <stop offset="70%" stopColor="white" stopOpacity="0.42" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v25-g7-r" gradientUnits="userSpaceOnUse" x1="885" y1="1040" x2="990" y2="1040">
              <stop offset="0%" stopColor="black" stopOpacity="0" />
              <stop offset="60%" stopColor="black" stopOpacity="0.42" />
              <stop offset="100%" stopColor="black" stopOpacity="1" />
            </linearGradient>
            <mask id="v25-m7" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1140">
              <rect x="640" y="936" width="355" height="206" fill="url(#v25-g7-v)" />
              <rect x="880" y="936" width="115" height="206" fill="url(#v25-g7-r)" />
            </mask>

            {/* 3. 3D CYLINDRICAL SILK-FOLD LIGHTING */}
            <linearGradient id="v25-shade-r" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fffef8" stopOpacity="0.04" />
              <stop offset="50%" stopColor="#fffef8" stopOpacity="0.14" />
              <stop offset="78%" stopColor="#0e4d44" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#07312b" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id="v25-shade-both" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#07312b" stopOpacity="0.24" />
              <stop offset="14%" stopColor="#0e4d44" stopOpacity="0.04" />
              <stop offset="54%" stopColor="#fffef8" stopOpacity="0.14" />
              <stop offset="84%" stopColor="#0e4d44" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#07312b" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id="v25-shade-l" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#07312b" stopOpacity="0.22" />
              <stop offset="18%" stopColor="#0e4d44" stopOpacity="0.04" />
              <stop offset="58%" stopColor="#fffef8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#fffef8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v25-shade-inner" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#07312b" stopOpacity="0.26" />
              <stop offset="48%" stopColor="#0e4d44" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#07312b" stopOpacity="0.2" />
            </linearGradient>

            {/* 4. REFINED LIQUID-SILK WATER STREAM GRADIENTS (Translucent Watercolor Aqua-Ivory) */}
            <linearGradient id="v25-under-wash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#daf3ec" stopOpacity="0.34" />
              <stop offset="42%" stopColor="#8ed5c9" stopOpacity="0.36" />
              <stop offset="82%" stopColor="#65bfb3" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#4aa59a" stopOpacity="0.26" />
            </linearGradient>

            <linearGradient id="v25-water-main" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.68" />
              <stop offset="32%" stopColor="#d4f4ec" stopOpacity="0.64" />
              <stop offset="68%" stopColor="#7ad0c4" stopOpacity="0.54" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.62" />
            </linearGradient>

            <linearGradient id="v25-water-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
              <stop offset="36%" stopColor="#fffef9" stopOpacity="0.78" />
              <stop offset="72%" stopColor="#c9f1e8" stopOpacity="0.56" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.14" />
            </linearGradient>

            <linearGradient id="v25-water-deep" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6ec5b9" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#42a297" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#8ad7cb" stopOpacity="0.22" />
            </linearGradient>

            <radialGradient id="v25-pearl" cx="35%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
              <stop offset="38%" stopColor="#daf7f0" stopOpacity="0.65" />
              <stop offset="78%" stopColor="#74c8bc" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#3c968b" stopOpacity="0.18" />
            </radialGradient>

            <filter id="v25-aura-blur" x="-15%" y="-10%" width="130%" height="120%">
              <feGaussianBlur stdDeviation="20" />
            </filter>
          </defs>

          {/* =============================================================== */}
          {/* LAYER 0: TRANSLUCENT UNDER-RIBBON WATERCOLOR STREAM WASH        */}
          {/* Grounds the floating S-curve inside a luminous flowing current! */}
          {/* =============================================================== */}
          <path
            d="M 40,22 C 250,12 496,26 510,80 C 520,130 330,170 306,214 C 292,252 606,284 624,344 C 638,402 104,484 52,588 C 22,648 210,654 520,652 C 858,650 960,694 946,746 C 930,812 652,882 638,944 C 626,994 845,998 996,1044"
            stroke="url(#v25-under-wash)"
            strokeWidth="104"
            strokeLinecap="round"
            filter="url(#v25-aura-blur)"
            opacity="0.72"
          />

          {/* =============================================================== */}
          {/* LAYERS 1..7: ALL 7 CURATED C1 SILK ARTWORK SEGMENTS             */}
          {/* =============================================================== */}
          {seg1 && (
            <g mask="url(#v25-m1)">
              <g
                clipPath="url(#v25-c1)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg1.title}`}
                onClick={() => onInspect(seg1)}
                onKeyDown={(e) => handleKeyActivate(e, seg1)}
                onMouseEnter={() => setHovered({ art: seg1, cxPct: 30, cyPct: 8 })}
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
                  preserveAspectRatio="xMidYMid slice"
                  opacity={hovered?.art.id === seg1.id ? 1 : 0.94}
                  className="transition-opacity duration-300"
                />
                <rect x="80" y="0" width="414" height="220" fill="url(#v25-shade-r)" pointerEvents="none" />
              </g>
            </g>
          )}

          {seg2 && (
            <g mask="url(#v25-m2)">
              <g
                clipPath="url(#v25-c2)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg2.title}`}
                onClick={() => onInspect(seg2)}
                onKeyDown={(e) => handleKeyActivate(e, seg2)}
                onMouseEnter={() => setHovered({ art: seg2, cxPct: 40.5, cyPct: 16.5 })}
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
                <rect x="316" y="100" width="178" height="184" fill="url(#v25-shade-inner)" pointerEvents="none" />
              </g>
            </g>
          )}

          {seg3 && (
            <g mask="url(#v25-m3)">
              <g
                clipPath="url(#v25-c3)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg3.title}`}
                onClick={() => onInspect(seg3)}
                onKeyDown={(e) => handleKeyActivate(e, seg3)}
                onMouseEnter={() => setHovered({ art: seg3, cxPct: 46, cyPct: 28 })}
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
                <rect x="316" y="210" width="294" height="248" fill="url(#v25-shade-both)" pointerEvents="none" />
              </g>
            </g>
          )}

          {seg4.length > 0 && (
            <g mask="url(#v25-m4)">
              <g clipPath="url(#v25-c4)">
                <rect x="64" y="366" width="546" height="380" fill="#e6f1ed" />
                {seg4.map((art, i) => {
                  const slot = seg4Slots[i];
                  if (!slot) return null;
                  const imgY = i === 0 ? 485 : i === 1 ? 430 : 368;
                  return (
                    <g
                      key={art.id}
                      clipPath={`url(#v25-c4-s${i})`}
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
                <line x1="246" y1="450" x2="246" y2="700" stroke="#fffef8" strokeOpacity="0.2" strokeWidth="1" pointerEvents="none" />
                <line x1="427" y1="400" x2="427" y2="660" stroke="#fffef8" strokeOpacity="0.2" strokeWidth="1" pointerEvents="none" />
                <rect x="64" y="366" width="546" height="380" fill="url(#v25-shade-both)" pointerEvents="none" />
              </g>
            </g>
          )}

          {seg5.length > 0 && (
            <g mask="url(#v25-m5)">
              <g clipPath="url(#v25-c5)">
                <rect x="64" y="590" width="870" height="310" fill="#e6f1ed" />
                {seg5.map((art, i) => {
                  const slot = seg5Slots[i];
                  if (!slot) return null;
                  return (
                    <g
                      key={art.id}
                      clipPath={`url(#v25-c5-s${i})`}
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
                <rect x="64" y="590" width="870" height="310" fill="url(#v25-shade-both)" pointerEvents="none" />
              </g>
            </g>
          )}

          {seg6 && (
            <g mask="url(#v25-m6)">
              <g
                clipPath="url(#v25-c6)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg6.title}`}
                onClick={() => onInspect(seg6)}
                onKeyDown={(e) => handleKeyActivate(e, seg6)}
                onMouseEnter={() => setHovered({ art: seg6, cxPct: 79, cyPct: 79 })}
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
                <rect x="646" y="752" width="288" height="300" fill="url(#v25-shade-both)" pointerEvents="none" />
              </g>
            </g>
          )}

          {seg7 && (
            <g mask="url(#v25-m7)">
              <g
                clipPath="url(#v25-c7)"
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${seg7.title}`}
                onClick={() => onInspect(seg7)}
                onKeyDown={(e) => handleKeyActivate(e, seg7)}
                onMouseEnter={() => setHovered({ art: seg7, cxPct: 80, cyPct: 91 })}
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
                <rect x="646" y="940" width="346" height="202" fill="url(#v25-shade-l)" pointerEvents="none" />
              </g>
            </g>
          )}

          {/* =============================================================== */}
          {/* LAYER 8: REFINED GOSSAMER LIQUID-SILK WATER FILAMENTS           */}
          {/* Closed tapered calligraphic ribbons gliding strictly along the  */}
          {/* C1 S-curve edges & outer bends (refined 50% grace, NOT brutal!) */}
          {/* =============================================================== */}
          <g pointerEvents="none">
            {/* FILAMENT 1: Top-left cloud mist entry -> Turn 1 (492) -> gliding into Turn 2 (316) */}
            <path
              d="M -26,-16 C 95,12 246,-2 380,6 C 468,12 522,42 520,86 C 518,136 456,164 362,184 C 328,191 314,200 315,212 C 304,206 300,192 314,180 C 334,166 370,158 416,144 C 468,128 498,108 498,78 C 498,52 464,32 396,20 C 266,4 114,24 -26,-6 Z"
              fill="url(#v25-water-main)"
              opacity="0.72"
            />
            <path
              d="M 18,-6 C 148,14 294,4 422,18 C 482,25 512,50 510,82 C 508,118 460,144 374,166"
              stroke="url(#v25-water-sheen)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M 46,8 C 174,16 322,12 440,28 C 490,36 504,58 502,80"
              stroke="url(#v25-water-deep)"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.45"
            />

            {/* FILAMENT 2: Turn 2 (316) -> Seg 3 crest -> Turn 3 (608) -> diagonal channel above Seg 4 */}
            <path
              d="M 314,210 C 314,236 376,252 496,272 C 588,288 636,314 634,352 C 632,396 568,426 436,456 C 292,489 170,514 106,542 C 164,504 282,474 426,438 C 546,408 612,380 612,344 C 612,314 568,296 488,282 C 374,262 308,242 308,212 Z"
              fill="url(#v25-water-main)"
              opacity="0.74"
            />
            {/* Delicate wispy outer ripple fanning softly off Turn 3 right bend */}
            <path
              d="M 556,282 C 626,298 660,330 644,368 C 634,390 604,408 564,422 C 608,402 630,380 634,354 C 638,324 608,298 556,282 Z"
              fill="url(#v25-water-deep)"
              opacity="0.42"
            />
            <path
              d="M 326,222 C 386,250 510,270 594,296 C 630,310 636,348 606,380 C 562,414 442,444 268,486"
              stroke="url(#v25-water-sheen)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* FILAMENT 3: Signature sweeping left Turn 4 (64) -> Centerpiece Seg 5 -> Grand Turn 5 (932) */}
            <path
              d="M 152,516 C 84,542 42,566 44,598 C 46,638 112,654 240,652 L 690,650 C 836,650 956,672 958,736 C 960,798 878,836 746,874 C 686,892 648,912 646,942 C 636,936 636,912 666,890 C 702,866 764,846 824,824 C 896,796 934,768 934,728 C 934,672 832,642 690,642 L 234,642 C 118,642 66,626 66,592 C 66,568 96,544 152,516 Z"
              fill="url(#v25-water-main)"
              opacity="0.78"
            />
            {/* Secondary translucent aqua crest cradling outer Turn 4 left swirl */}
            <path
              d="M 118,520 C 54,546 22,576 28,610 C 34,644 92,664 210,664 C 112,656 54,638 48,602 C 44,572 72,546 118,520 Z"
              fill="url(#v25-water-deep)"
              opacity="0.48"
            />
            {/* Secondary translucent aqua crest cradling Grand Right Turn 5 swirl */}
            <path
              d="M 808,644 C 918,652 978,684 974,744 C 970,796 908,834 812,866 C 896,830 954,792 958,738 C 960,686 906,656 808,644 Z"
              fill="url(#v25-water-deep)"
              opacity="0.46"
            />
            <path
              d="M 122,530 C 66,554 44,578 50,606 C 58,638 124,648 258,648 L 698,646 C 844,646 946,672 946,732 C 946,784 876,820 744,862"
              stroke="url(#v25-water-sheen)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            {/* FILAMENT 4: Whisper-soft floating mist swirl balancing open lower-left beneath Seg 5 */}
            <path
              d="M 12,846 C 98,872 214,876 352,852 C 242,884 118,890 12,864 C -10,858 -6,842 12,846 Z"
              fill="url(#v25-water-main)"
              opacity="0.46"
            />
            <path
              d="M 38,856 C 122,874 226,874 316,858"
              stroke="url(#v25-water-sheen)"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* FILAMENT 5: Turn 6 (646) -> Seg 7 crest -> pouring smoothly into OceanSurfaceHorizon waves */}
            <path
              d="M 644,940 C 644,970 698,986 824,990 C 928,994 994,1012 1018,1054 C 1034,1084 1016,1122 944,1148 C 986,1116 1002,1084 990,1056 C 974,1022 912,1004 816,998 C 696,992 634,974 634,940 Z"
              fill="url(#v25-water-main)"
              opacity="0.72"
            />
            {/* Soft horizontal flow ribbon sweeping out of Seg 7 left base into the ocean swell */}
            <path
              d="M 468,948 C 542,974 646,988 776,996 C 660,1004 552,992 468,962 Z"
              fill="url(#v25-water-deep)"
              opacity="0.38"
            />
            <path
              d="M 650,952 C 674,978 738,990 842,994 C 942,998 1004,1024 1006,1070"
              stroke="url(#v25-water-sheen)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* LAYER 9: 13 SPARSE TRANSLUCENT GLASS WATER PEARLS AT OUTER TURNS */}
            {LIQUID_PEARLS.map((p, idx) => (
              <g key={`pearl-${idx}`} opacity={p.op}>
                <circle cx={p.cx} cy={p.cy} r={p.r} fill="url(#v25-pearl)" />
                <circle
                  cx={p.cx - p.r * 0.28}
                  cy={p.cy - p.r * 0.28}
                  r={Math.max(0.7, p.r * 0.28)}
                  fill="#ffffff"
                  fillOpacity="0.95"
                />
              </g>
            ))}
          </g>
        </svg>

        {/* Crisp Floating Museum Hover Caption Pill */}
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
