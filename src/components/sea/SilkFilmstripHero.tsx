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
 * Varied translucent refractive glass water pearls drifting gently outside the
 * centrifugal bends of the S-curve and along all 3 Pink-zone wispy water waves
 * (strictly positioned outside artwork faces so zero paintings are obscured).
 */
const LIQUID_PEARLS: Array<{
  cx: number;
  cy: number;
  r: number;
  op: number;
  group: "a" | "b";
}> = [
  // Turn 1 outer sky pocket
  { cx: 518, cy: 36, r: 3.4, op: 0.78, group: "a" },
  { cx: 544, cy: 62, r: 4.6, op: 0.84, group: "b" },
  { cx: 562, cy: 92, r: 2.3, op: 0.66, group: "a" },
  { cx: 534, cy: 118, r: 3.0, op: 0.74, group: "b" },
  { cx: 576, cy: 48, r: 1.8, op: 0.6, group: "a" },
  // Pink Zone 1 (Upper-left gap: under Seg 1 -> left of Seg 3)
  { cx: 158, cy: 204, r: 2.6, op: 0.68, group: "b" },
  { cx: 208, cy: 184, r: 3.6, op: 0.76, group: "a" },
  { cx: 266, cy: 222, r: 4.2, op: 0.8, group: "b" },
  { cx: 248, cy: 274, r: 2.4, op: 0.66, group: "a" },
  { cx: 268, cy: 328, r: 3.4, op: 0.74, group: "b" },
  { cx: 292, cy: 374, r: 2.1, op: 0.62, group: "a" },
  // Pink Zone 2 (Mid-right flank: outside Seg 2 -> around Turn 3 -> under Seg 4)
  { cx: 564, cy: 196, r: 2.8, op: 0.7, group: "a" },
  { cx: 632, cy: 238, r: 3.8, op: 0.78, group: "b" },
  { cx: 678, cy: 294, r: 5.0, op: 0.84, group: "a" },
  { cx: 704, cy: 338, r: 2.6, op: 0.68, group: "b" },
  { cx: 684, cy: 392, r: 4.1, op: 0.8, group: "a" },
  { cx: 644, cy: 454, r: 3.2, op: 0.74, group: "b" },
  { cx: 572, cy: 508, r: 2.4, op: 0.64, group: "a" },
  // Turn 4 grand left swirl
  { cx: 118, cy: 502, r: 3.5, op: 0.76, group: "b" },
  { cx: 56, cy: 536, r: 4.8, op: 0.82, group: "a" },
  { cx: 22, cy: 582, r: 5.4, op: 0.86, group: "b" },
  { cx: 14, cy: 626, r: 2.7, op: 0.68, group: "a" },
  { cx: 46, cy: 662, r: 3.6, op: 0.76, group: "b" },
  { cx: 98, cy: 674, r: 2.2, op: 0.62, group: "a" },
  // Pink Zone 3 (Lower horizontal wave under Seg 5)
  { cx: 142, cy: 874, r: 2.8, op: 0.7, group: "a" },
  { cx: 236, cy: 898, r: 3.8, op: 0.76, group: "b" },
  { cx: 342, cy: 876, r: 2.4, op: 0.66, group: "a" },
  { cx: 458, cy: 904, r: 4.0, op: 0.78, group: "b" },
  { cx: 564, cy: 882, r: 2.7, op: 0.68, group: "a" },
  // Turn 5 grand right swirl
  { cx: 952, cy: 664, r: 4.6, op: 0.82, group: "b" },
  { cx: 984, cy: 716, r: 5.2, op: 0.84, group: "a" },
  { cx: 992, cy: 764, r: 2.8, op: 0.7, group: "b" },
  { cx: 944, cy: 816, r: 3.8, op: 0.76, group: "a" },
  // Turn 6 & ocean plunge splash zone
  { cx: 614, cy: 916, r: 4.0, op: 0.8, group: "b" },
  { cx: 602, cy: 964, r: 2.8, op: 0.7, group: "a" },
  { cx: 664, cy: 1004, r: 3.4, op: 0.74, group: "b" },
  { cx: 958, cy: 1018, r: 4.8, op: 0.84, group: "a" },
  { cx: 992, cy: 1084, r: 3.6, op: 0.78, group: "b" },
];

/**
 * Sleek angled teardrop splash droplets flying tangentially off outer bends
 * and Pink-zone waves to impart authentic dynamic watercolor splash motion.
 */
const LIQUID_TEARDROPS: Array<{
  x: number;
  y: number;
  rot: number;
  scale: number;
  op: number;
  group: "a" | "b";
}> = [
  { x: 548, y: 38, rot: 28, scale: 1.05, op: 0.78, group: "a" },
  { x: 560, y: 112, rot: 132, scale: 0.88, op: 0.7, group: "b" },
  { x: 244, y: 204, rot: -148, scale: 0.92, op: 0.72, group: "a" },
  { x: 258, y: 356, rot: -162, scale: 0.85, op: 0.68, group: "b" },
  { x: 664, y: 266, rot: 36, scale: 1.15, op: 0.82, group: "a" },
  { x: 702, y: 364, rot: 88, scale: 1.0, op: 0.76, group: "b" },
  { x: 662, y: 478, rot: 138, scale: 0.92, op: 0.72, group: "a" },
  { x: 38, y: 556, rot: -128, scale: 1.18, op: 0.82, group: "b" },
  { x: 24, y: 642, rot: 156, scale: 0.96, op: 0.74, group: "a" },
  { x: 302, y: 892, rot: -84, scale: 0.9, op: 0.7, group: "b" },
  { x: 974, y: 686, rot: 46, scale: 1.16, op: 0.82, group: "a" },
  { x: 978, y: 782, rot: 126, scale: 0.95, op: 0.74, group: "b" },
  { x: 604, y: 942, rot: -158, scale: 1.0, op: 0.76, group: "a" },
  { x: 984, y: 1052, rot: 112, scale: 1.14, op: 0.82, group: "b" },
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

            {/* 4. V26 PAINTERLY 3D GLASSY LIQUID-SILK GRADIENTS & SOFT MIST FILTERS */}
            <linearGradient id="v25-under-wash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#daf3ec" stopOpacity="0.34" />
              <stop offset="42%" stopColor="#8ed5c9" stopOpacity="0.38" />
              <stop offset="82%" stopColor="#58b8ae" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#3c9b94" stopOpacity="0.28" />
            </linearGradient>

            {/* Shaded marine-teal underside trough giving real 3D liquid volume (anti-flat!) */}
            <linearGradient id="v26-under-shadow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1c7a82" stopOpacity="0.28" />
              <stop offset="48%" stopColor="#14656e" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#26878d" stopOpacity="0.26" />
            </linearGradient>

            {/* Primary translucent glassy sea-water body */}
            <linearGradient id="v26-liquid-body" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.72" />
              <stop offset="28%" stopColor="#c8f4ec" stopOpacity="0.62" />
              <stop offset="62%" stopColor="#5bc0b8" stopOpacity="0.52" />
              <stop offset="86%" stopColor="#329699" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#dcf9f4" stopOpacity="0.64" />
            </linearGradient>

            {/* Secondary interwoven translucent aqua current */}
            <linearGradient id="v26-liquid-mid" x1="0%" y1="10%" x2="100%" y2="90%">
              <stop offset="0%" stopColor="#dffaf5" stopOpacity="0.56" />
              <stop offset="46%" stopColor="#46a9a4" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#8ce0d6" stopOpacity="0.52" />
            </linearGradient>

            {/* Luminous sunlit crest sheen */}
            <linearGradient id="v26-liquid-crest" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
              <stop offset="34%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="72%" stopColor="#d2f7ef" stopOpacity="0.64" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
            </linearGradient>

            {/* Gossamer tapered watercolor wave veil for the 3 Pink zones */}
            <linearGradient id="v26-pink-wisp" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e8fcf8" stopOpacity="0.06" />
              <stop offset="24%" stopColor="#ccf4ec" stopOpacity="0.54" />
              <stop offset="56%" stopColor="#5abcb6" stopOpacity="0.46" />
              <stop offset="82%" stopColor="#dcf9f3" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
            </linearGradient>

            {/* Subtle shaded belly for Pink-zone thin waves so they feel 3D & organic */}
            <linearGradient id="v26-pink-depth" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#26858b" stopOpacity="0" />
              <stop offset="38%" stopColor="#1b747c" stopOpacity="0.34" />
              <stop offset="72%" stopColor="#2d8e92" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#26858b" stopOpacity="0" />
            </linearGradient>

            {/* Continuous downhill sunlit flow glint */}
            <linearGradient id="v26-flow-glint" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="50%" stopColor="#e6fcf8" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#c4f4ec" stopOpacity="0.78" />
            </linearGradient>

            {/* Refractive glass water pearl sphere */}
            <radialGradient id="v26-pearl-glass" cx="34%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="36%" stopColor="#d8f8f2" stopOpacity="0.72" />
              <stop offset="74%" stopColor="#66c2b9" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#1d777e" stopOpacity="0.28" />
            </radialGradient>

            {/* Glossy translucent water teardrop */}
            <linearGradient id="v26-teardrop" x1="25%" y1="15%" x2="80%" y2="95%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.94" />
              <stop offset="48%" stopColor="#b2ece4" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#2c8e94" stopOpacity="0.38" />
            </linearGradient>

            <filter id="v25-aura-blur" x="-15%" y="-10%" width="130%" height="120%">
              <feGaussianBlur stdDeviation="20" />
            </filter>
            <filter id="v26-soft-mist" x="-14%" y="-10%" width="128%" height="120%">
              <feGaussianBlur stdDeviation="5.5" />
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
          {/* LAYER 8: V26 5-LAYER 3D GLASSY LIQUID-SILK STREAM, BRANCHING    */}
          {/* SPLASH TENDRILS, & 3 PINK-ZONE DELICATE WISPY WAVES             */}
          {/* =============================================================== */}
          <g pointerEvents="none">
            {/* --- LAYER 8A: SOFT DIFFUSED SEA-GLASS MIST AURA (Kills harsh flat cutout edges!) --- */}
            <g filter="url(#v26-soft-mist)" opacity="0.56">
              <path
                d="M -24,-10 C 120,12 292,0 434,20 C 504,30 526,58 518,94 C 508,142 384,168 312,208 C 296,246 492,268 594,296 C 646,312 652,364 606,400 C 542,442 260,486 88,548 C 34,572 34,626 106,646 C 242,662 676,644 824,654 C 934,664 974,698 962,754 C 948,814 736,862 654,912 C 626,936 644,974 748,988 C 884,998 996,1014 1012,1076"
                fill="none"
                stroke="#bdf2ea"
                strokeWidth="20"
                strokeLinecap="round"
              />
              {/* Soft mist glow behind Pink Zone 1, Pink Zone 2, & Pink Zone 3 */}
              <path
                d="M 142,224 C 192,196 244,186 272,226 C 292,258 272,324 298,366 C 312,384 332,390 348,386"
                fill="none"
                stroke="#cbf5ee"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 522,184 C 594,214 668,266 686,348 C 698,414 652,482 574,522 C 538,540 508,548 486,552"
                fill="none"
                stroke="#cbf5ee"
                strokeWidth="18"
                strokeLinecap="round"
              />
              <path
                d="M 106,886 C 228,864 366,892 496,872 C 568,860 622,876 654,904"
                fill="none"
                stroke="#cbf5ee"
                strokeWidth="16"
                strokeLinecap="round"
              />
            </g>

            {/* --- LAYER 8B: 3D SHADED DEEP-TEAL UNDERSIDE BELLY (Authentic translucent depth!) --- */}
            <g opacity="0.82">
              {/* Underside Turn 1 */}
              <path
                d="M 38,14 C 180,22 346,16 446,34 C 500,44 522,68 514,98 C 504,136 436,162 344,184 C 424,158 488,132 496,94 C 502,64 472,42 414,32 C 314,18 168,26 38,14 Z"
                fill="url(#v26-under-shadow)"
              />
              {/* Underside Turn 2 -> Turn 3 -> Seg 4 sweep */}
              <path
                d="M 314,224 C 350,256 468,274 568,296 C 626,310 644,344 628,382 C 606,422 504,454 334,494 C 218,522 126,544 74,572 C 138,532 260,500 408,464 C 534,432 612,402 618,362 C 622,332 586,312 506,294 C 402,272 326,252 314,224 Z"
                fill="url(#v26-under-shadow)"
              />
              {/* Underside Turn 4 -> Seg 5 -> Grand Turn 5 -> Turn 6 */}
              <path
                d="M 64,562 C 32,590 32,632 92,652 C 166,668 386,662 678,660 C 836,660 956,686 958,748 C 960,806 876,846 738,886 C 676,904 646,924 644,948 C 654,918 704,894 794,864 C 896,830 946,794 944,744 C 942,690 834,656 680,654 L 222,654 C 102,654 52,634 52,598 C 52,582 56,570 64,562 Z"
                fill="url(#v26-under-shadow)"
              />
              {/* Underside Turn 6 -> Ocean Plunge */}
              <path
                d="M 642,952 C 660,986 736,1000 842,1006 C 938,1012 996,1034 1006,1084 C 1012,1110 996,1132 958,1148 C 986,1124 996,1096 988,1068 C 974,1032 912,1014 816,1008 C 708,1002 648,984 642,952 Z"
                fill="url(#v26-under-shadow)"
              />
            </g>

            {/* --- LAYER 8C: MULTI-STRAND 3D TAPERED LIQUID-SILK RIBBONS (Main S-Curve) --- */}
            {/* STREAM 1: Top-left cloud mist entry -> Turn 1 (492) -> Turn 2 (316) */}
            <path
              d="M -28,-16 C 98,14 252,-4 388,6 C 478,12 530,42 528,88 C 526,138 462,168 364,188 C 328,195 314,202 315,214 C 302,208 298,192 314,178 C 336,162 374,154 420,140 C 472,124 500,104 500,76 C 500,50 464,30 392,20 C 262,4 114,26 -28,-4 Z"
              fill="url(#v26-liquid-body)"
              opacity="0.86"
            />
            {/* Interwoven secondary aqua thread crossing Stream 1 */}
            <path
              d="M 4,-2 C 136,22 288,8 416,24 C 482,32 516,56 512,92 C 508,128 452,154 358,176 C 436,148 494,122 498,86 C 502,54 468,34 402,24 C 280,10 132,26 4,-2 Z"
              fill="url(#v26-liquid-mid)"
              opacity="0.72"
            />
            {/* Sunlit upper water crest & fine silk threads */}
            <path
              d="M 14,-6 C 148,14 294,4 424,18 C 486,25 518,50 516,84 C 514,120 462,148 370,170"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M 64,12 C 188,20 330,14 446,30 C 494,38 510,60 506,86"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.72"
            />

            {/* STREAM 2: Turn 2 (316) -> Seg 3 -> Turn 3 (608) -> diagonal channel above Seg 4 */}
            <path
              d="M 314,210 C 314,236 376,252 498,272 C 594,288 644,316 642,354 C 640,400 572,430 434,462 C 288,495 164,520 96,550 C 158,508 282,476 426,438 C 546,408 612,380 612,344 C 612,314 568,296 488,282 C 374,262 308,242 308,212 Z"
              fill="url(#v26-liquid-body)"
              opacity="0.88"
            />
            {/* Interwoven secondary aqua thread hugging outer Turn 3 */}
            <path
              d="M 526,274 C 612,292 664,324 652,370 C 640,404 592,430 492,458 C 578,424 628,394 634,358 C 640,322 598,294 526,274 Z"
              fill="url(#v26-liquid-mid)"
              opacity="0.72"
            />
            <path
              d="M 322,222 C 384,250 510,270 598,296 C 636,310 644,350 612,384 C 566,420 442,450 258,494"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M 416,262 C 516,282 608,304 624,342 C 632,370 596,400 508,428"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.68"
            />

            {/* STREAM 3: Grand Left Turn 4 (64) -> Centerpiece Seg 5 -> Grand Right Turn 5 (932) -> Turn 6 */}
            <path
              d="M 156,514 C 82,540 34,568 38,602 C 42,644 110,660 242,658 L 692,654 C 840,654 964,678 966,742 C 968,804 882,842 746,880 C 684,898 648,916 646,944 C 634,938 634,912 666,890 C 704,864 766,844 826,822 C 898,794 934,768 934,728 C 934,672 832,642 690,642 L 234,642 C 118,642 66,626 66,592 C 66,568 98,544 156,514 Z"
              fill="url(#v26-liquid-body)"
              opacity="0.9"
            />
            {/* Multi-strand cradling swells around Turn 4 left & Turn 5 right */}
            <path
              d="M 122,516 C 50,544 14,578 22,616 C 30,652 94,670 220,668 C 114,658 52,638 46,600 C 42,570 72,544 122,516 Z"
              fill="url(#v26-liquid-mid)"
              opacity="0.74"
            />
            <path
              d="M 796,642 C 916,650 984,686 980,748 C 976,804 910,842 806,876 C 896,836 956,796 960,740 C 962,688 902,654 796,642 Z"
              fill="url(#v26-liquid-mid)"
              opacity="0.74"
            />
            <path
              d="M 122,528 C 62,554 38,578 46,608 C 56,642 124,652 260,652 L 698,648 C 846,648 952,676 952,736 C 952,788 878,824 742,866"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M 52,584 C 46,622 98,642 208,644 M 772,652 C 896,660 966,690 962,744 C 958,782 912,812 832,840"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.72"
            />

            {/* STREAM 4: Turn 6 (646) -> Seg 7 crest -> expressive forked plunge into OceanSurfaceHorizon */}
            <path
              d="M 644,940 C 644,970 698,986 826,990 C 932,994 1002,1014 1024,1058 C 1040,1090 1018,1128 940,1152 C 986,1118 1002,1084 990,1056 C 974,1022 912,1004 816,998 C 696,992 634,974 634,940 Z"
              fill="url(#v26-liquid-body)"
              opacity="0.88"
            />
            <path
              d="M 762,994 C 898,996 984,1020 1006,1070 C 1020,1102 1004,1132 958,1150 C 986,1124 994,1094 980,1066 C 962,1030 886,1006 762,994 Z"
              fill="url(#v26-liquid-mid)"
              opacity="0.68"
            />
            <path
              d="M 650,952 C 674,978 740,990 844,994 C 946,998 1008,1024 1012,1076 C 1014,1104 998,1126 962,1144"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            {/* =============================================================== */}
            {/* LAYER 8D: THE 3 PINK-ZONE DELICATE WISPY WAVES ("waves tipis")  */}
            {/* Layered with 3D underside depth + multi-strand silk threads so  */}
            {/* they look airy, fluid, painterly, and NEVER flat 2D lines!      */}
            {/* =============================================================== */}

            {/* PINK ZONE 1: Upper-left curving wave (under Seg 1 -> outer Turn 2 -> left edge of Seg 3) */}
            <g className="animate-splash-sway">
              {/* Subtle shaded teal belly underneath Pink 1 */}
              <path
                d="M 148,230 C 194,200 242,190 274,228 C 296,256 276,320 302,362 C 316,380 332,388 348,388 C 324,394 300,384 286,360 C 262,318 278,258 260,234 C 234,202 192,208 148,230 Z"
                fill="url(#v26-pink-depth)"
              />
              {/* Gossamer primary undulating thin wave ribbon */}
              <path
                d="M 134,226 C 186,192 246,180 278,218 C 304,250 282,316 306,356 C 320,378 338,386 358,384 C 334,392 308,382 292,356 C 266,314 286,254 264,228 C 236,196 188,204 134,226 Z"
                fill="url(#v26-pink-wisp)"
              />
              {/* Delicate branching curl flicking off Pink 1 outer crest */}
              <path
                d="M 276,252 C 254,264 242,282 246,300 C 252,282 264,270 280,262 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.86"
              />
              {/* Twin fine sunlit silk threads weaving inside Pink 1 */}
              <path
                d="M 150,220 C 196,194 244,186 272,220 C 294,248 276,314 298,354 C 310,374 328,384 344,384"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.9"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M 174,216 C 216,198 250,202 268,232 C 282,258 274,310 292,344"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.1"
                strokeLinecap="round"
                opacity="0.62"
              />
            </g>

            {/* PINK ZONE 2: Mid-right sweeping wave (outside Seg 2 -> arcing Turn 3 -> under Seg 4) */}
            <g className="animate-splash-sway-alt">
              {/* Subtle shaded teal belly underneath Pink 2 */}
              <path
                d="M 526,184 C 600,210 676,264 694,346 C 708,414 662,486 582,526 C 542,544 508,554 480,558 C 516,544 552,530 584,512 C 652,472 688,410 676,348 C 660,274 596,218 526,184 Z"
                fill="url(#v26-pink-depth)"
              />
              {/* Sweeping translucent thin watercolor veil arcing gracefully around Turn 3 */}
              <path
                d="M 516,178 C 594,204 676,258 696,342 C 712,412 664,484 584,524 C 542,544 506,554 476,558 C 514,540 554,524 588,502 C 654,462 686,404 674,344 C 658,270 592,214 516,178 Z"
                fill="url(#v26-pink-wisp)"
              />
              {/* Secondary delicate crossing wave strand inside Pink 2 */}
              <path
                d="M 562,210 C 632,248 682,304 684,368 C 686,424 644,474 568,512 C 632,472 668,422 668,368 C 668,308 624,254 562,210 Z"
                fill="url(#v26-liquid-mid)"
                opacity="0.46"
              />
              {/* Airy outward calligraphic spray tendrils off Pink 2 crest */}
              <path
                d="M 654,274 C 684,264 708,274 716,294 C 702,282 682,278 658,284 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.9"
              />
              <path
                d="M 678,402 C 698,420 700,444 686,464 C 690,444 686,424 672,410 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.82"
              />
              {/* Twin sunlit silk threads gliding along Pink 2 */}
              <path
                d="M 526,184 C 600,214 672,266 688,346 C 702,412 656,478 576,518 C 542,534 512,546 488,552"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M 578,224 C 638,262 676,312 676,368 C 676,418 640,464 584,498"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.15"
                strokeLinecap="round"
                opacity="0.62"
              />
            </g>

            {/* PINK ZONE 3: Lower horizontal undulating wave cradling underside of Seg 5 -> Turn 6 */}
            <g className="animate-splash-sway">
              {/* Subtle shaded teal belly underneath Pink 3 */}
              <path
                d="M 106,892 C 214,872 328,898 446,882 C 534,870 606,880 656,912 C 604,894 532,884 446,896 C 328,912 214,888 106,892 Z"
                fill="url(#v26-pink-depth)"
              />
              {/* Primary undulating gossamer horizontal wave beneath Seg 5 */}
              <path
                d="M 94,888 C 206,862 324,892 444,874 C 538,860 612,872 664,908 C 612,884 538,874 446,888 C 326,906 208,878 94,888 Z"
                fill="url(#v26-pink-wisp)"
              />
              {/* Soft drifting lower secondary wave echo */}
              <path
                d="M 178,908 C 276,924 388,912 496,896 C 402,922 282,934 178,908 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.72"
              />
              {/* Delicate curling spray wisp bridging into Turn 6 */}
              <path
                d="M 548,874 C 584,860 616,864 636,882 C 612,872 582,872 548,874 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.86"
              />
              {/* Twin fine sunlit silk threads gliding along Pink 3 */}
              <path
                d="M 114,884 C 218,866 332,894 448,878 C 534,866 602,874 648,900"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="2.0"
                strokeLinecap="round"
                opacity="0.86"
              />
              <path
                d="M 196,908 C 288,920 388,910 478,898"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.1"
                strokeLinecap="round"
                opacity="0.58"
              />
            </g>

            {/* =============================================================== */}
            {/* LAYER 8E: EXPRESSIVE CALLIGRAPHIC BRANCHING SPLASH TENDRILS     */}
            {/* Radiating gracefully off outer centrifugal turns (Turn 1..6)    */}
            {/* =============================================================== */}
            <g className="animate-splash-sway">
              {/* Turn 1 outer sky forked spray whip */}
              <path
                d="M 488,36 C 526,28 558,42 568,66 C 552,48 524,42 496,46 Z"
                fill="url(#v26-liquid-crest)"
                opacity="0.84"
              />
              <path
                d="M 516,82 C 542,92 554,112 546,132 C 544,114 532,100 512,92 Z"
                fill="url(#v26-liquid-mid)"
                opacity="0.68"
              />
              {/* Turn 4 grand left swirl forked splash plumes */}
              <path
                d="M 88,532 C 42,526 14,544 10,572 C 26,552 52,542 84,544 Z"
                fill="url(#v26-liquid-crest)"
                opacity="0.86"
              />
              <path
                d="M 32,608 C 8,632 10,664 38,680 C 24,660 22,638 40,618 Z"
                fill="url(#v26-liquid-mid)"
                opacity="0.72"
              />
              <path
                d="M 74,648 C 46,668 48,690 82,698 C 62,684 62,668 84,656 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.84"
              />
            </g>

            <g className="animate-splash-sway-alt">
              {/* Turn 5 grand right swirl double-forked splash tendrils */}
              <path
                d="M 918,666 C 958,654 990,672 998,704 C 982,682 954,672 924,676 Z"
                fill="url(#v26-liquid-crest)"
                opacity="0.86"
              />
              <path
                d="M 964,742 C 992,764 996,796 974,820 C 982,796 978,772 958,754 Z"
                fill="url(#v26-liquid-mid)"
                opacity="0.74"
              />
              <path
                d="M 912,812 C 942,824 954,844 938,864 C 940,846 928,832 904,822 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.82"
              />
              {/* Turn 6 left flick + dramatic ocean plunge forked tail */}
              <path
                d="M 640,926 C 612,938 600,960 612,982 C 614,962 624,946 644,938 Z"
                fill="url(#v26-liquid-crest)"
                opacity="0.8"
              />
              <path
                d="M 922,1004 C 966,1002 1002,1022 1018,1054 C 998,1030 964,1016 924,1016 Z"
                fill="url(#v26-liquid-crest)"
                opacity="0.86"
              />
              <path
                d="M 992,1068 C 1024,1084 1034,1112 1016,1138 C 1020,1114 1010,1092 986,1080 Z"
                fill="url(#v26-pink-wisp)"
                opacity="0.88"
              />
            </g>

            {/* =============================================================== */}
            {/* LAYER 8F: CONTINUOUS GENTLE ANIMATED DOWNHILL FLOW GLINT (GPU)  */}
            {/* Luminous sunlit water reflections gliding softly down S-curve!  */}
            {/* =============================================================== */}
            <path
              d="M 10,-6 C 148,14 310,4 436,22 C 498,32 522,58 514,92 C 504,136 392,162 320,198 C 304,234 456,260 568,288 C 632,306 644,352 606,388 C 552,430 278,476 112,534 C 46,560 36,614 96,642 C 218,658 648,646 804,652 C 926,658 962,692 954,744 C 944,804 754,856 668,904 C 636,928 646,968 740,986 C 864,996 984,1010 1006,1068 C 1014,1094 998,1122 962,1144"
              fill="none"
              stroke="url(#v26-flow-glint)"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="animate-liquid-flow"
            />
            <path
              d="M 38,6 C 176,20 330,14 452,32 C 504,42 514,68 504,98 C 490,138 380,166 318,208 C 314,242 464,268 578,296 C 634,314 636,356 594,392 C 536,434 260,482 96,544 C 42,570 42,622 108,648 C 234,662 666,652 820,658 C 934,666 968,700 958,750 C 946,808 748,862 662,912 C 638,934 654,974 754,992 C 882,1002 994,1020 1012,1078"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.72"
              className="animate-liquid-flow-slow"
            />

            {/* =============================================================== */}
            {/* LAYER 9: 38 GLASS WATER PEARLS & 14 ANGLED TEARDROP DROPLETS    */}
            {/* Staggered micro-float clusters outside outer turns & Pink zones */}
            {/* =============================================================== */}
            <g className="animate-droplet-float-a">
              {LIQUID_PEARLS.filter((p) => p.group === "a").map((p, idx) => (
                <g key={`pearl-a-${idx}`} opacity={p.op}>
                  <circle cx={p.cx} cy={p.cy} r={p.r} fill="url(#v26-pearl-glass)" />
                  <circle
                    cx={p.cx - p.r * 0.28}
                    cy={p.cy - p.r * 0.28}
                    r={Math.max(0.7, p.r * 0.3)}
                    fill="#ffffff"
                    fillOpacity="0.96"
                  />
                </g>
              ))}
              {LIQUID_TEARDROPS.filter((d) => d.group === "a").map((d, idx) => (
                <g
                  key={`drop-a-${idx}`}
                  transform={`translate(${d.x} ${d.y}) rotate(${d.rot}) scale(${d.scale})`}
                  opacity={d.op}
                >
                  <path
                    d="M 0,-7.5 C 3.4,-1.8 4.4,2.8 0,6.2 C -4.4,2.8 -3.4,-1.8 0,-7.5 Z"
                    fill="url(#v26-teardrop)"
                  />
                  <ellipse cx="-1.1" cy="-0.8" rx="0.9" ry="2.0" fill="#ffffff" fillOpacity="0.92" />
                </g>
              ))}
            </g>

            <g className="animate-droplet-float-b">
              {LIQUID_PEARLS.filter((p) => p.group === "b").map((p, idx) => (
                <g key={`pearl-b-${idx}`} opacity={p.op}>
                  <circle cx={p.cx} cy={p.cy} r={p.r} fill="url(#v26-pearl-glass)" />
                  <circle
                    cx={p.cx - p.r * 0.28}
                    cy={p.cy - p.r * 0.28}
                    r={Math.max(0.7, p.r * 0.3)}
                    fill="#ffffff"
                    fillOpacity="0.96"
                  />
                </g>
              ))}
              {LIQUID_TEARDROPS.filter((d) => d.group === "b").map((d, idx) => (
                <g
                  key={`drop-b-${idx}`}
                  transform={`translate(${d.x} ${d.y}) rotate(${d.rot}) scale(${d.scale})`}
                  opacity={d.op}
                >
                  <path
                    d="M 0,-7.5 C 3.4,-1.8 4.4,2.8 0,6.2 C -4.4,2.8 -3.4,-1.8 0,-7.5 Z"
                    fill="url(#v26-teardrop)"
                  />
                  <ellipse cx="-1.1" cy="-0.8" rx="0.9" ry="2.0" fill="#ffffff" fillOpacity="0.92" />
                </g>
              ))}
            </g>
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
