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
 * centrifugal bends of the S-curve and around the rising/falling Seg 6-7 water swell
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
  { cx: 544, cy: 62, r: 4.4, op: 0.84, group: "b" },
  { cx: 560, cy: 94, r: 2.3, op: 0.66, group: "a" },
  { cx: 530, cy: 120, r: 2.9, op: 0.74, group: "b" },
  // Below Seg 1 & Turn 2 lower water lip
  { cx: 146, cy: 198, r: 2.4, op: 0.68, group: "b" },
  { cx: 248, cy: 194, r: 3.1, op: 0.74, group: "a" },
  { cx: 294, cy: 220, r: 2.5, op: 0.66, group: "b" },
  // Turn 3 right outer spray pocket & Seg 4 lower-right liquid cradle
  { cx: 634, cy: 304, r: 3.6, op: 0.78, group: "a" },
  { cx: 656, cy: 344, r: 4.6, op: 0.84, group: "b" },
  { cx: 644, cy: 386, r: 2.6, op: 0.68, group: "a" },
  { cx: 598, cy: 422, r: 3.0, op: 0.72, group: "b" },
  { cx: 636, cy: 486, r: 3.4, op: 0.78, group: "a" },
  { cx: 618, cy: 548, r: 4.0, op: 0.82, group: "b" },
  { cx: 564, cy: 592, r: 2.6, op: 0.7, group: "a" },
  // Turn 4 grand left swirl & left sheer wrap
  { cx: 112, cy: 506, r: 3.4, op: 0.76, group: "b" },
  { cx: 48, cy: 542, r: 4.4, op: 0.82, group: "a" },
  { cx: 20, cy: 592, r: 5.0, op: 0.86, group: "b" },
  { cx: 24, cy: 658, r: 2.8, op: 0.7, group: "a" },
  { cx: 34, cy: 764, r: 3.4, op: 0.74, group: "b" },
  { cx: 56, cy: 848, r: 2.4, op: 0.64, group: "a" },
  // Lower edge of Seg 5 horizontal water ribbon
  { cx: 158, cy: 874, r: 2.6, op: 0.7, group: "a" },
  { cx: 274, cy: 894, r: 3.6, op: 0.76, group: "b" },
  { cx: 384, cy: 878, r: 2.3, op: 0.66, group: "a" },
  { cx: 492, cy: 896, r: 3.8, op: 0.78, group: "b" },
  { cx: 584, cy: 882, r: 2.5, op: 0.68, group: "a" },
  // Turn 5 grand right swirl & outer right wrap
  { cx: 952, cy: 668, r: 4.4, op: 0.82, group: "b" },
  { cx: 980, cy: 724, r: 5.0, op: 0.84, group: "a" },
  { cx: 974, cy: 786, r: 2.8, op: 0.72, group: "b" },
  { cx: 940, cy: 842, r: 3.5, op: 0.76, group: "a" },
  // Rising/falling translucent water swell left of Seg 6-7 & climbing wave crests on Seg 7
  { cx: 224, cy: 1054, r: 2.8, op: 0.7, group: "a" },
  { cx: 356, cy: 1004, r: 3.6, op: 0.76, group: "b" },
  { cx: 446, cy: 966, r: 4.2, op: 0.82, group: "a" },
  { cx: 518, cy: 992, r: 2.6, op: 0.7, group: "b" },
  { cx: 576, cy: 948, r: 3.8, op: 0.8, group: "a" },
  { cx: 558, cy: 1044, r: 2.5, op: 0.68, group: "b" },
  { cx: 418, cy: 1088, r: 3.2, op: 0.74, group: "a" },
  { cx: 704, cy: 1044, r: 3.4, op: 0.84, group: "a" },
  { cx: 762, cy: 1060, r: 2.4, op: 0.76, group: "b" },
  { cx: 836, cy: 1074, r: 2.8, op: 0.78, group: "a" },
  { cx: 904, cy: 1042, r: 3.6, op: 0.86, group: "b" },
  { cx: 952, cy: 1024, r: 4.2, op: 0.88, group: "a" },
  { cx: 996, cy: 1048, r: 2.8, op: 0.78, group: "b" },
  { cx: 962, cy: 1022, r: 4.6, op: 0.84, group: "b" },
  { cx: 992, cy: 1086, r: 3.4, op: 0.78, group: "a" },
];

/**
 * Sleek angled teardrop splash droplets flying tangentially off outer bends
 * to impart authentic dynamic liquid-silk motion.
 */
const LIQUID_TEARDROPS: Array<{
  x: number;
  y: number;
  rot: number;
  scale: number;
  op: number;
  group: "a" | "b";
}> = [
  { x: 546, y: 40, rot: 28, scale: 1.0, op: 0.76, group: "a" },
  { x: 554, y: 110, rot: 132, scale: 0.86, op: 0.7, group: "b" },
  { x: 646, y: 312, rot: 40, scale: 1.08, op: 0.8, group: "a" },
  { x: 654, y: 374, rot: 114, scale: 0.92, op: 0.74, group: "b" },
  { x: 642, y: 522, rot: 138, scale: 0.94, op: 0.76, group: "a" },
  { x: 34, y: 558, rot: -128, scale: 1.12, op: 0.82, group: "b" },
  { x: 26, y: 642, rot: 158, scale: 0.94, op: 0.74, group: "a" },
  { x: 326, y: 894, rot: -84, scale: 0.88, op: 0.7, group: "b" },
  { x: 972, y: 688, rot: 46, scale: 1.12, op: 0.82, group: "a" },
  { x: 972, y: 784, rot: 126, scale: 0.94, op: 0.74, group: "b" },
  { x: 472, y: 978, rot: 24, scale: 0.92, op: 0.74, group: "a" },
  { x: 590, y: 954, rot: -154, scale: 0.98, op: 0.76, group: "b" },
  { x: 734, y: 1044, rot: 36, scale: 0.9, op: 0.78, group: "a" },
  { x: 932, y: 1030, rot: -32, scale: 0.96, op: 0.82, group: "b" },
  { x: 984, y: 1054, rot: 112, scale: 1.1, op: 0.82, group: "a" },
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

            {/* 3. 3D CYLINDRICAL SILK-FOLD LIGHTING (Ocean Blue subtle tint) */}
            <linearGradient id="v25-shade-r" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fffef8" stopOpacity="0.04" />
              <stop offset="50%" stopColor="#fffef8" stopOpacity="0.14" />
              <stop offset="78%" stopColor="#0c4260" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#07273c" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id="v25-shade-both" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#07273c" stopOpacity="0.24" />
              <stop offset="14%" stopColor="#0c4260" stopOpacity="0.04" />
              <stop offset="54%" stopColor="#fffef8" stopOpacity="0.14" />
              <stop offset="84%" stopColor="#0c4260" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#07273c" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id="v25-shade-l" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#07273c" stopOpacity="0.22" />
              <stop offset="18%" stopColor="#0c4260" stopOpacity="0.04" />
              <stop offset="58%" stopColor="#fffef8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#fffef8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v25-shade-inner" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#07273c" stopOpacity="0.26" />
              <stop offset="48%" stopColor="#0c4260" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#07273c" stopOpacity="0.2" />
            </linearGradient>

            {/* 4. V27 OCEAN BLUE + SEA-GREEN TOUCH LIQUID-SILK GRADIENTS */}
            <linearGradient id="v25-under-wash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d8effa" stopOpacity="0.36" />
              <stop offset="40%" stopColor="#7ccae5" stopOpacity="0.38" />
              <stop offset="76%" stopColor="#48b3c2" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#2a8ab6" stopOpacity="0.3" />
            </linearGradient>

            {/* Shaded deep ocean-blue underside trough giving authentic 3D liquid depth */}
            <linearGradient id="v26-under-shadow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1b6f9a" stopOpacity="0.3" />
              <stop offset="48%" stopColor="#115580" stopOpacity="0.44" />
              <stop offset="100%" stopColor="#1f7b96" stopOpacity="0.28" />
            </linearGradient>

            {/* Primary luminous glassy Ocean Blue body with subtle turquoise sea-green glint */}
            <linearGradient id="v26-liquid-body" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.74" />
              <stop offset="28%" stopColor="#bee9fa" stopOpacity="0.64" />
              <stop offset="60%" stopColor="#4eaed4" stopOpacity="0.54" />
              <stop offset="84%" stopColor="#359aa8" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#daf5ff" stopOpacity="0.64" />
            </linearGradient>

            {/* Secondary interwoven translucent cerulean-aqua current */}
            <linearGradient id="v26-liquid-mid" x1="0%" y1="10%" x2="100%" y2="90%">
              <stop offset="0%" stopColor="#def6ff" stopOpacity="0.58" />
              <stop offset="46%" stopColor="#3898c2" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#6ecbd4" stopOpacity="0.52" />
            </linearGradient>

            {/* Luminous sunlit crest sheen */}
            <linearGradient id="v26-liquid-crest" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.12" />
              <stop offset="34%" stopColor="#ffffff" stopOpacity="0.94" />
              <stop offset="72%" stopColor="#cceffa" stopOpacity="0.66" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
            </linearGradient>

            {/* Delicate gossamer translucent veil for the lower-edge S-curve & outer wraps */}
            <linearGradient id="v27-lower-veil" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ecf9ff" stopOpacity="0.06" />
              <stop offset="24%" stopColor="#bce8fa" stopOpacity="0.54" />
              <stop offset="56%" stopColor="#46a9cf" stopOpacity="0.46" />
              <stop offset="82%" stopColor="#4bb6b2" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
            </linearGradient>

            {/* Subtle shaded ocean-blue depth for lower S-curve edge */}
            <linearGradient id="v27-lower-depth" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1c749e" stopOpacity="0" />
              <stop offset="38%" stopColor="#14608c" stopOpacity="0.34" />
              <stop offset="74%" stopColor="#26839b" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#1c749e" stopOpacity="0" />
            </linearGradient>

            {/* Rising & falling silky layered translucent water plume beside Seg 6-7 */}
            <linearGradient id="v27-swell-a" x1="12%" y1="0%" x2="72%" y2="100%">
              <stop offset="0%" stopColor="#b8e8fa" stopOpacity="0.48" />
              <stop offset="28%" stopColor="#46a7ce" stopOpacity="0.54" />
              <stop offset="64%" stopColor="#2c8ab3" stopOpacity="0.46" />
              <stop offset="88%" stopColor="#49b4b4" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#96cbe0" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="v27-swell-b" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#8cd6ee" stopOpacity="0.46" />
              <stop offset="32%" stopColor="#257da8" stopOpacity="0.56" />
              <stop offset="70%" stopColor="#1c6790" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#71b2ce" stopOpacity="0" />
            </linearGradient>

            {/* V29 Coastal Sea-Green Turquoise Crest Diving into Tropical Ocean Blue */}
            <linearGradient id="v28-climb-left" x1="20%" y1="0%" x2="65%" y2="100%">
              <stop offset="0%" stopColor="#e8fffb" stopOpacity="0.78" />
              <stop offset="18%" stopColor="#6edcd4" stopOpacity="0.66" />
              <stop offset="48%" stopColor="#2a9bb8" stopOpacity="0.6" />
              <stop offset="80%" stopColor="#1f7ca8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#186896" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="v28-climb-right" x1="80%" y1="0%" x2="30%" y2="100%">
              <stop offset="0%" stopColor="#effffd" stopOpacity="0.82" />
              <stop offset="20%" stopColor="#76e2d8" stopOpacity="0.68" />
              <stop offset="52%" stopColor="#2692b6" stopOpacity="0.62" />
              <stop offset="82%" stopColor="#1c74a4" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#155e8c" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="v28-climb-foam" x1="0%" y1="0%" x2="100%" y2="10%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="28%" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="68%" stopColor="#bdf5ec" stopOpacity="0.76" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
            </linearGradient>

            {/* Continuous downhill sunlit flow glint */}
            <linearGradient id="v26-flow-glint" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.94" />
              <stop offset="50%" stopColor="#e4f8ff" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#bceafa" stopOpacity="0.8" />
            </linearGradient>

            {/* Refractive glass water pearl sphere */}
            <radialGradient id="v26-pearl-glass" cx="34%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="36%" stopColor="#d4f3fe" stopOpacity="0.74" />
              <stop offset="74%" stopColor="#58b4d8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#16608b" stopOpacity="0.3" />
            </radialGradient>

            {/* Glossy translucent water teardrop */}
            <linearGradient id="v26-teardrop" x1="25%" y1="15%" x2="80%" y2="95%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.94" />
              <stop offset="48%" stopColor="#a8e2f8" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#237ca8" stopOpacity="0.4" />
            </linearGradient>

            <filter id="v25-aura-blur" x="-15%" y="-10%" width="130%" height="120%">
              <feGaussianBlur stdDeviation="20" />
            </filter>
            <filter id="v26-soft-mist" x="-14%" y="-10%" width="128%" height="120%">
              <feGaussianBlur stdDeviation="5.5" />
            </filter>

            {/* Smooth horizontal + vertical feather mask for Layer 8E rising swell so it never shows a blunt left tip at ultrawide/zoom-out */}
            <linearGradient id="v27-swell-fade-x" gradientUnits="userSpaceOnUse" x1="-88" y1="1060" x2="215" y2="1060">
              <stop offset="0%" stopColor="black" stopOpacity="1" />
              <stop offset="48%" stopColor="black" stopOpacity="0.52" />
              <stop offset="100%" stopColor="black" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="v27-swell-fade-y" gradientUnits="userSpaceOnUse" x1="300" y1="955" x2="300" y2="1150">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="76%" stopColor="white" stopOpacity="0.92" />
              <stop offset="100%" stopColor="black" stopOpacity="1" />
            </linearGradient>
            <mask id="v27-swell-mask" maskUnits="userSpaceOnUse" x="-120" y="920" width="1020" height="260">
              <rect x="-120" y="920" width="1020" height="260" fill="url(#v27-swell-fade-y)" />
              <rect x="-120" y="920" width="340" height="260" fill="url(#v27-swell-fade-x)" />
            </mask>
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
                <rect x="80" y="0" width="416" height="220" fill="#e4f0f6" />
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
                <rect x="316" y="100" width="178" height="184" fill="#e4f0f6" />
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
                <rect x="316" y="210" width="294" height="248" fill="#e4f0f6" />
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
                <rect x="64" y="366" width="546" height="380" fill="#e4f0f6" />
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
                <rect x="64" y="590" width="870" height="310" fill="#e4f0f6" />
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
                <rect x="646" y="752" width="288" height="300" fill="#e4f0f6" />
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
                <rect x="646" y="940" width="346" height="202" fill="#e4f0f6" />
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
          {/* LAYER 8: V27 DUAL-EDGE OCEAN BLUE LIQUID S-CURVE + RISING/      */}
          {/* FALLING SILKY TRANSLUCENT WATER SWELL BESIDE SEGMENTS 6-7       */}
          {/* =============================================================== */}
          <g pointerEvents="none">
            {/* --- LAYER 8A: SOFT DIFFUSED OCEAN-GLASS MIST AURA (Upper Spine + Lower Contour) --- */}
            <g filter="url(#v26-soft-mist)" opacity="0.54">
              {/* Upper Spine Mist */}
              <path
                d="M -24,-10 C 120,12 292,0 434,20 C 504,30 526,58 518,94 C 508,142 384,168 312,208 C 296,246 492,268 594,296 C 646,312 652,364 606,400 C 542,442 260,486 88,548 C 34,572 34,626 106,646 C 242,662 676,644 824,654 C 934,664 974,698 962,754 C 948,814 736,862 654,912 C 626,936 644,974 748,988 C 884,998 996,1014 1012,1076"
                fill="none"
                stroke="#b4e6f9"
                strokeWidth="20"
                strokeLinecap="round"
              />
              {/* Soft Mist Glow along Lower S-Curve Contour (Under Seg 1, Seg 3, Right+Lower Seg 4, Outer Turn 4 -> Under Seg 5, Outer Turn 5, Left Seg 6-7) */}
              <path
                d="M 88,198 C 186,184 268,198 326,214 M 322,420 C 446,412 544,394 596,374 M 614,376 C 634,432 634,504 592,554 C 546,596 446,614 294,630 M 44,586 C 34,692 38,812 88,870 C 216,892 412,866 566,876 C 622,882 650,896 658,916 M 950,718 C 962,796 932,876 864,938 M 626,942 C 578,992 574,1068 622,1124"
                fill="none"
                stroke="#bfe9fa"
                strokeWidth="15"
                strokeLinecap="round"
              />
            </g>

            {/* --- LAYER 8B: 3D SHADED DEEP OCEAN-BLUE UNDERSIDE BELLY (Upper Spine Volume) --- */}
            <g opacity="0.8">
              <path
                d="M 38,14 C 180,22 346,16 446,34 C 500,44 522,68 514,98 C 504,136 436,162 344,184 C 424,158 488,132 496,94 C 502,64 472,42 414,32 C 314,18 168,26 38,14 Z"
                fill="url(#v26-under-shadow)"
              />
              <path
                d="M 314,224 C 350,256 468,274 568,296 C 626,310 644,344 628,382 C 606,422 504,454 334,494 C 218,522 126,544 74,572 C 138,532 260,500 408,464 C 534,432 612,402 618,362 C 622,332 586,312 506,294 C 402,272 326,252 314,224 Z"
                fill="url(#v26-under-shadow)"
              />
              <path
                d="M 64,562 C 32,590 32,632 92,652 C 166,668 386,662 678,660 C 836,660 956,686 958,748 C 960,806 876,846 738,886 C 676,904 646,924 644,948 C 654,918 704,894 794,864 C 896,830 946,794 944,744 C 942,690 834,656 680,654 L 222,654 C 102,654 52,634 52,598 C 52,582 56,570 64,562 Z"
                fill="url(#v26-under-shadow)"
              />
              <path
                d="M 642,952 C 660,986 736,1000 842,1006 C 938,1012 996,1034 1006,1084 C 1012,1110 996,1132 958,1148 C 986,1124 996,1096 988,1068 C 974,1032 912,1014 816,1008 C 708,1002 648,984 642,952 Z"
                fill="url(#v26-under-shadow)"
              />
            </g>

            {/* --- LAYER 8C: PRIMARY UPPER SPINE LIQUID-SILK RIBBONS (3D Multi-Strand) --- */}
            {/* STREAM 1: Top-left cloud entry -> Turn 1 (492) -> Turn 2 (316) */}
            <path
              d="M -28,-16 C 98,14 252,-4 388,6 C 478,12 530,42 528,88 C 526,138 462,168 364,188 C 328,195 314,202 315,214 C 302,208 298,192 314,178 C 336,162 374,154 420,140 C 472,124 500,104 500,76 C 500,50 464,30 392,20 C 262,4 114,26 -28,-4 Z"
              fill="url(#v26-liquid-body)"
              opacity="0.86"
            />
            <path
              d="M 4,-2 C 136,22 288,8 416,24 C 482,32 516,56 512,92 C 508,128 452,154 358,176 C 436,148 494,122 498,86 C 502,54 468,34 402,24 C 280,10 132,26 4,-2 Z"
              fill="url(#v26-liquid-mid)"
              opacity="0.72"
            />
            <path
              d="M 14,-6 C 148,14 294,4 424,18 C 486,25 518,50 516,84 C 514,120 462,148 370,170"
              stroke="url(#v26-liquid-crest)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* STREAM 2: Turn 2 (316) -> Seg 3 -> Turn 3 (608) -> diagonal channel above Seg 4 */}
            <path
              d="M 314,210 C 314,236 376,252 498,272 C 594,288 644,316 642,354 C 640,400 572,430 434,462 C 288,495 164,520 96,550 C 158,508 282,476 426,438 C 546,408 612,380 612,344 C 612,314 568,296 488,282 C 374,262 308,242 308,212 Z"
              fill="url(#v26-liquid-body)"
              opacity="0.88"
            />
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

            {/* STREAM 3: Grand Left Turn 4 (64) -> Centerpiece Seg 5 -> Grand Right Turn 5 (932) -> Turn 6 */}
            <path
              d="M 156,514 C 82,540 34,568 38,602 C 42,644 110,660 242,658 L 692,654 C 840,654 964,678 966,742 C 968,804 882,842 746,880 C 684,898 648,916 646,944 C 634,938 634,912 666,890 C 704,864 766,844 826,822 C 898,794 934,768 934,728 C 934,672 832,642 690,642 L 234,642 C 118,642 66,626 66,592 C 66,568 98,544 156,514 Z"
              fill="url(#v26-liquid-body)"
              opacity="0.9"
            />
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

            {/* STREAM 4: Turn 6 (646) -> Seg 7 crest -> expressive silky plunge into ocean */}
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
            {/* LAYER 8D: EXACT LOWER-EDGE S-CURVE SILKY LIQUID CONTOUR         */}
            {/* Hugs the exact bottom contour of Segments 1-7 & wraps outer     */}
            {/* Turns 4 & 5 cleanly (matches reference, ZERO detached squiggles) */}
            {/* =============================================================== */}

            {/* 1. Lower Edge under Segment 1 (Youth in Blue Hoodie -> flowing gently into Turn 2) */}
            <g className="animate-splash-sway">
              <path
                d="M 78,200 C 146,184 218,184 282,198 C 304,203 318,210 326,220 C 306,214 288,208 266,204 C 206,194 142,198 78,200 Z"
                fill="url(#v27-lower-depth)"
              />
              <path
                d="M 66,198 C 142,180 222,178 292,194 C 312,199 324,208 332,218 C 310,210 290,204 268,200 C 202,190 134,196 66,198 Z"
                fill="url(#v27-lower-veil)"
              />
              <path
                d="M 92,194 C 156,182 224,182 292,196 C 308,200 318,206 326,214"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.86"
              />
            </g>

            {/* 2. Lower Edge under Segments 2 & 3 (Cracked Wall & Hand -> curving into Turn 3) */}
            <g className="animate-splash-sway-alt">
              <path
                d="M 322,268 C 384,264 446,256 492,244 C 452,264 388,274 322,268 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.72"
              />
              <path
                d="M 314,424 C 414,418 518,402 596,374 C 534,408 424,430 314,424 Z"
                fill="url(#v27-lower-depth)"
              />
              <path
                d="M 304,422 C 412,414 522,396 606,364 C 538,404 422,428 304,422 Z"
                fill="url(#v27-lower-veil)"
              />
              <path
                d="M 328,418 C 424,410 518,394 588,370"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.82"
              />
            </g>

            {/* 2B. V28 Outer-Right & Lower-Diagonal Liquid Cradle Hugging Segment 4 (Toast -> Bird -> Mask) */}
            <g className="animate-splash-sway">
              {/* Shaded ocean-blue belly wrapping outer vertical edge of Toast & sweeping diagonally underneath Seg 4 */}
              <path
                d="M 610,372 C 636,426 638,504 598,558 C 556,600 456,618 312,632 C 254,638 202,642 158,644 C 218,632 288,622 362,612 C 472,596 548,576 584,540 C 618,498 618,430 606,380 Z"
                fill="url(#v27-lower-depth)"
              />
              {/* Sheer primary silky liquid veil cradling right flank & lower diagonal edge of Seg 4 */}
              <path
                d="M 608,366 C 640,424 642,508 598,564 C 554,606 452,624 304,636 C 246,640 192,644 146,646 C 210,632 286,620 364,608 C 478,592 552,570 588,532 C 622,490 622,424 606,374 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.92"
              />
              {/* Delicate secondary flowing wave echo drifting gently beneath Toast */}
              <path
                d="M 612,538 C 584,584 516,608 424,622 C 504,616 574,598 614,556 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.72"
              />
              {/* Sunlit silver-blue silk highlight hugging outer-right & lower edge of Seg 4 */}
              <path
                d="M 614,380 C 636,434 632,506 592,554 C 550,594 456,612 316,628 C 266,634 222,638 182,640"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="2.0"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M 610,516 C 588,562 536,588 456,604"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.15"
                strokeLinecap="round"
                opacity="0.62"
              />
            </g>

            {/* 3. Sheer Outer Left Cradle Wrapping Turn 4 -> Sweeping Continuously Under ALL of Segment 5! */}
            <g className="animate-splash-sway">
              {/* Shaded ocean-blue belly cradling left Turn 4 & entire underside of Seg 5 */}
              <path
                d="M 54,580 C 26,646 28,764 62,844 C 82,882 146,896 254,890 C 374,884 504,872 608,886 C 636,890 652,902 660,916 C 638,904 606,894 556,890 C 446,882 326,898 206,898 C 118,898 68,884 50,842 C 18,764 18,644 54,580 Z"
                fill="url(#v27-lower-depth)"
              />
              {/* Primary sheer glassy liquid ribbon hugging outer left wall & bottom of Seg 5 */}
              <path
                d="M 52,574 C 18,642 20,766 56,848 C 76,888 148,902 264,894 C 388,886 516,870 618,886 C 644,890 660,904 666,920 C 642,902 606,890 548,884 C 436,874 316,892 198,892 C 112,892 66,876 48,836 C 14,760 14,640 52,574 Z"
                fill="url(#v27-lower-veil)"
              />
              {/* Delicate secondary flowing wave echo beneath Seg 5 */}
              <path
                d="M 152,904 C 268,918 398,904 522,892 C 414,916 276,930 152,904 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.72"
              />
              {/* Luminous silky highlight filament gliding continuously around left edge & under Seg 5 */}
              <path
                d="M 44,600 C 26,676 30,776 62,844 C 82,880 156,892 268,886 C 392,880 518,868 614,884 C 636,888 650,898 658,910"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M 176,904 C 282,914 398,904 498,894"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.15"
                strokeLinecap="round"
                opacity="0.6"
              />
            </g>

            {/* 4. Sheer Outer Right Cradle Wrapping Turn 5 & Rounded Glassy Cradle Around Left & Right of Seg 6-7 */}
            <g className="animate-splash-sway-alt">
              {/* Outer right wrap cradling Turn 5 -> Seg 6 right flank */}
              <path
                d="M 940,702 C 974,748 972,824 926,892 C 900,928 864,954 818,974 C 868,944 906,912 930,874 C 962,818 962,750 940,702 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.86"
              />
              <path
                d="M 948,718 C 968,764 962,826 920,884 C 896,916 866,942 828,962"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="1.7"
                strokeLinecap="round"
                opacity="0.82"
              />

              {/* Exact Sheer Curved Glass Cradle Hugging the LEFT Wall of Segments 6 & 7 (from close-up reference!) */}
              <path
                d="M 638,930 C 578,976 566,1054 606,1118 C 624,1144 656,1152 698,1148 C 654,1140 626,1124 612,1096 C 584,1042 594,978 644,938 Z"
                fill="url(#v27-lower-depth)"
                opacity="0.72"
              />
              <path
                d="M 634,926 C 566,976 554,1058 598,1124 C 620,1152 664,1156 718,1148 C 662,1142 624,1124 608,1092 C 578,1036 592,972 642,934 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.92"
              />
              <path
                d="M 624,940 C 574,986 568,1054 604,1112 C 620,1134 646,1144 686,1146"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.86"
              />

              {/* Soft Glassy Lower Cradle Embracing Bottom of Segment 7 -> Melting into Ocean */}
              <path
                d="M 642,1120 C 742,1136 864,1138 968,1112 C 884,1146 748,1150 642,1120 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.82"
              />
            </g>

            {/* =============================================================== */}
            {/* LAYER 8E: RISING & FALLING SILKY TRANSLUCENT WATER SWELL PLUME  */}
            {/* LEFT OF SEGMENTS 6-7 (EXACT MATCH TO USER CLOSE-UP REFERENCE!)  */}
            {/* Feathered via v27-swell-mask so left edge melts smoothly even   */}
            {/* on ultrawide / 50% zoom-out viewports!                          */}
            {/* =============================================================== */}
            <g mask="url(#v27-swell-mask)">
              {/* Soft atmospheric mist halo unifying the rising water swell */}
              <g filter="url(#v26-soft-mist)" opacity="0.46">
                <path
                  d="M -60,1126 C 95,1104 235,1074 345,1012 C 415,972 478,966 544,1008 C 594,1040 628,1096 672,1142 L -60,1148 Z"
                  fill="url(#v27-swell-a)"
                />
              </g>

              {/* Tier 1: Highest Silky Translucent Rising/Falling Swell (Rises gently beside Seg 6-7!) */}
              <g className="animate-water-swell-a">
                <path
                  d="M -80,1138 C 72,1112 204,1084 316,1022 C 388,982 448,966 508,992 C 556,1014 596,1066 648,1144 L -80,1148 Z"
                  fill="url(#v27-swell-a)"
                  opacity="0.72"
                />
                {/* Luminous crest highlight gliding up the rising slope */}
                <path
                  d="M 46,1108 C 176,1084 276,1046 356,1004 C 412,976 462,972 508,992"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.82"
                />
                <path
                  d="M 122,1114 C 244,1082 344,1034 432,1002 C 478,988 520,1002 562,1036"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  opacity="0.62"
                />
              </g>

              {/* Tier 2: Overlapping Deeper Translucent Mid-Swell (Natural pigment darkening where overlapped!) */}
              <g className="animate-water-swell-b">
                <path
                  d="M -80,1144 C 52,1118 164,1066 286,1048 C 378,1034 452,1002 528,1036 C 588,1062 634,1108 712,1148 L -80,1148 Z"
                  fill="url(#v27-swell-b)"
                  opacity="0.64"
                />
                {/* Flowing translucent silk crest sweeping down-right across the swell */}
                <path
                  d="M -30,1114 C 118,1096 226,1054 338,1044 C 424,1036 492,1022 564,1064 C 608,1090 644,1118 688,1136"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="2.0"
                  strokeLinecap="round"
                  opacity="0.78"
                />
              </g>

              {/* Tier 3: Foreground Crossing S-Curve Liquid Ribbon Bridging Directly Into OceanSurfaceHorizon */}
              <g className="animate-water-swell-a" style={{ animationDelay: "1.8s" }}>
                <path
                  d="M -90,1092 C 36,1076 154,1118 286,1092 C 398,1070 492,1054 584,1094 C 656,1124 726,1134 832,1126 C 724,1146 646,1142 566,1112 C 476,1078 386,1096 276,1116 C 148,1138 36,1100 -90,1112 Z"
                  fill="url(#v26-liquid-body)"
                  opacity="0.76"
                />
                <path
                  d="M -60,1098 C 68,1084 176,1120 302,1094 C 412,1072 504,1064 592,1098 C 662,1124 734,1134 818,1126"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity="0.86"
                />
                <path
                  d="M 18,1124 C 142,1136 274,1108 408,1120 C 522,1130 628,1138 746,1132"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.68"
                />
              </g>
            </g>

            {/* =============================================================== */}
            {/* LAYER 8E-2: V28 SURGING TRANSLUCENT WAVES CLIMBING UP ONTO      */}
            {/* THE LOWER ~28-32% OF SEGMENT 7 (Refracting glass water + foam!) */}
            {/* pointerEvents="none" keeps Segment 7 100% clickable to Lightbox */}
            {/* =============================================================== */}
            <g>
              {/* 1. Left-to-Center Surging Wave Tongue Climbing RIGHT UP ONTO Segment 7! */}
              <g className="animate-wave-climb-a">
                {/* Soft glowing water mist cushioning the climbing crest over Seg 7 */}
                <path
                  d="M 480,1124 C 574,1088 648,1050 716,1054 C 778,1058 824,1096 896,1134"
                  fill="none"
                  stroke="#d8f6ff"
                  strokeWidth="12"
                  strokeOpacity="0.34"
                  filter="url(#v26-soft-mist)"
                />
                {/* Translucent refracting climbing wave body lapping up over Seg 7 left & bottom-center */}
                <path
                  d="M 380,1148 C 482,1124 576,1086 656,1060 C 702,1045 746,1052 786,1076 C 828,1100 866,1120 924,1148 Z"
                  fill="url(#v28-climb-left)"
                  opacity="0.86"
                />
                {/* Feathered translucent white-aqua sea-foam lace hugging the climbing lip */}
                <path
                  d="M 556,1096 C 618,1066 676,1044 732,1052 C 772,1058 806,1082 842,1104 C 804,1088 764,1068 716,1064 C 664,1060 612,1084 556,1096 Z"
                  fill="url(#v28-climb-foam)"
                  opacity="0.9"
                />
                {/* Delicate upward splash tongue licking gently above the climbing wave */}
                <path
                  d="M 654,1060 C 682,1042 714,1036 742,1048 C 716,1046 688,1052 654,1060 Z"
                  fill="url(#v28-climb-foam)"
                  opacity="0.84"
                />
                {/* Crisp sunlit crest shimmer & internal silk refraction thread */}
                <path
                  d="M 508,1112 C 588,1086 656,1054 714,1054 C 764,1054 808,1084 872,1118"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.92"
                />
                <path
                  d="M 564,1118 C 636,1096 694,1078 756,1094 C 804,1106 846,1124 896,1138"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.68"
                />
              </g>

              {/* 2. Right-to-Center Diagonal Climbing Crest Surging UP-LEFT Onto Segment 7 Right Shoulder! */}
              <g className="animate-wave-climb-b">
                {/* Soft mist halo along the right climbing crest */}
                <path
                  d="M 762,1128 C 836,1092 904,1042 964,1038 C 1004,1036 1024,1072 1036,1118"
                  fill="none"
                  stroke="#e0f8ff"
                  strokeWidth="12"
                  strokeOpacity="0.36"
                  filter="url(#v26-soft-mist)"
                />
                {/* Translucent refracting wave body climbing diagonally up onto lower-right Seg 7 */}
                <path
                  d="M 726,1148 C 794,1118 858,1072 920,1046 C 958,1030 996,1038 1022,1068 C 1038,1088 1044,1118 1042,1148 Z"
                  fill="url(#v28-climb-right)"
                  opacity="0.88"
                />
                {/* Feathered sea-foam lip riding the diagonal right climbing crest */}
                <path
                  d="M 784,1116 C 846,1082 906,1038 962,1036 C 994,1034 1018,1054 1030,1082 C 1012,1058 986,1048 948,1052 C 896,1058 842,1096 784,1116 Z"
                  fill="url(#v28-climb-foam)"
                  opacity="0.92"
                />
                {/* Airy splash tongue flicking gracefully up-left off the climbing crest */}
                <path
                  d="M 886,1056 C 912,1032 946,1022 978,1030 C 948,1032 918,1042 886,1056 Z"
                  fill="url(#v28-climb-foam)"
                  opacity="0.86"
                />
                {/* Luminous crest silk thread + inner curved current */}
                <path
                  d="M 758,1132 C 824,1098 892,1050 952,1040 C 988,1034 1016,1056 1028,1092"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  opacity="0.94"
                />
                <path
                  d="M 792,1136 C 860,1112 918,1076 974,1072 C 1002,1070 1020,1086 1028,1114"
                  stroke="url(#v26-liquid-crest)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>

              {/* 3. Seamless Foreground Lapping Base Wave Welding Climbing Waves Into OceanSurfaceHorizon */}
              <path
                d="M 548,1148 C 654,1104 756,1124 858,1100 C 932,1082 992,1094 1044,1126 L 1044,1152 L 548,1152 Z"
                fill="url(#v28-climb-left)"
                opacity="0.78"
              />
              <path
                d="M 588,1132 C 676,1108 764,1122 862,1100 C 930,1084 984,1096 1030,1120"
                stroke="url(#v26-liquid-crest)"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity="0.88"
              />
            </g>

            {/* --- LAYER 8F: REFINED CALLIGRAPHIC SPLASH TENDRILS AT OUTER TURNS --- */}
            <g className="animate-splash-sway">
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
              <path
                d="M 616,304 C 650,296 674,312 678,340 C 666,320 644,312 618,314 Z"
                fill="url(#v26-liquid-crest)"
                opacity="0.84"
              />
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
            </g>

            <g className="animate-splash-sway-alt">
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
                d="M 922,1004 C 966,1002 1002,1022 1018,1054 C 998,1030 964,1016 924,1016 Z"
                fill="url(#v26-liquid-crest)"
                opacity="0.86"
              />
              <path
                d="M 992,1068 C 1024,1084 1034,1112 1016,1138 C 1020,1114 1010,1092 986,1080 Z"
                fill="url(#v27-lower-veil)"
                opacity="0.88"
              />
            </g>

            {/* --- LAYER 8G: CONTINUOUS GENTLE ANIMATED DOWNHILL FLOW GLINT (GPU 60fps) --- */}
            <path
              d="M 10,-6 C 148,14 310,4 436,22 C 498,32 522,58 514,92 C 504,136 392,162 320,198 C 304,234 456,260 568,288 C 632,306 644,352 606,388 C 552,430 278,476 112,534 C 46,560 36,614 96,642 C 218,658 648,646 804,652 C 926,658 962,692 954,744 C 944,804 754,856 668,904 C 636,928 646,968 740,986 C 864,996 984,1010 1006,1068 C 1014,1094 998,1122 962,1144"
              fill="none"
              stroke="url(#v26-flow-glint)"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="animate-liquid-flow"
            />
            <path
              d="M 44,600 C 26,676 30,776 62,844 C 82,880 156,892 268,886 C 392,880 518,868 614,884 C 648,892 652,922 612,962 C 574,1004 574,1064 606,1112 C 632,1144 748,1148 934,1136"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.76"
              className="animate-liquid-flow-slow"
            />

            {/* --- LAYER 9: GLASS WATER PEARLS & ANGLED TEARDROP DROPLETS --- */}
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
            className="pointer-events-none absolute z-30 max-w-[210px] -translate-x-1/2 -translate-y-1/2 rounded-[3px] border border-[#fffef8]/25 bg-[#08263a]/82 px-3 py-1.5 text-center shadow-lg backdrop-blur-xs transition-opacity duration-200"
          >
            <p className="truncate font-display text-xs font-medium text-[#f4fafe] sm:text-sm">
              {hovered.art.title}
            </p>
            <p className="truncate text-[10px] text-[#b4dff2]">
              {hovered.art.medium}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
