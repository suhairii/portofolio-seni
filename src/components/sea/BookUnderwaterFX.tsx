"use client";

import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export interface BubbleBurstEvent {
  id: number;
  variant: "open" | "flip";
  dir?: 1 | -1;
}

/**
 * Subtle underwater coral, kelp, and shell filigree embossed onto
 * closed hardcover books plus gentle caustic light shimmer over the linen cloth.
 */
export function BookCoverCoralAccents({
  variant = "large",
}: {
  variant?: "mini" | "shelf" | "large";
}) {
  if (variant === "mini") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 120 150"
          fill="none"
          className="absolute inset-0 h-full w-full opacity-38"
        >
          <path
            d="M8 142 C10 130, 14 122, 22 116 M14 136 C20 134, 26 132, 32 128"
            stroke="#9ee2d4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M112 142 C110 130, 106 122, 98 116 M106 136 C100 134, 94 132, 88 128"
            stroke="#f2c480"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  const isShelf = variant === "shelf";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Gentle underwater caustic sunlight shimmer gliding over the book linen */}
      <div
        className="animate-caustic-shimmer absolute -inset-6 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 46% 24% at 28% 22%, rgba(198,248,236,0.34) 0%, transparent 70%), radial-gradient(ellipse 42% 22% at 74% 72%, rgba(246,216,154,0.22) 0%, transparent 70%)",
        }}
      />

      {/* Bottom-left delicate branching coral & sea-fern flourish */}
      <svg
        viewBox="0 0 110 110"
        fill="none"
        className={`absolute bottom-2 left-2 opacity-50 ${
          isShelf ? "h-16 w-16 sm:h-20 sm:w-20" : "h-22 w-22 sm:h-26 sm:w-26"
        }`}
      >
        <path
          d="M12 102 C14 78, 22 60, 36 44 M20 82 C16 66, 12 52, 8 40 M28 66 C40 60, 52 54, 62 46 M22 92 C36 88, 48 82, 60 72 M36 44 C38 34, 42 26, 48 20 M36 44 C28 38, 24 30, 22 22"
          stroke="#9ee4d6"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="48" cy="20" r="2.2" fill="#f7cf8a" fillOpacity="0.82" />
        <circle cx="22" cy="22" r="1.8" fill="#d4f7ef" fillOpacity="0.75" />
        <circle cx="62" cy="46" r="2" fill="#f7cf8a" fillOpacity="0.78" />
        <circle cx="60" cy="72" r="1.7" fill="#d4f7ef" fillOpacity="0.7" />
        {/* Tiny scalloped shell nested at corner base */}
        <path
          d="M16 98 C16 90, 22 86, 28 86 C34 86, 40 90, 40 98 Z"
          stroke="#f2c179"
          strokeOpacity="0.78"
          strokeWidth="1.2"
          fill="#f2c179"
          fillOpacity="0.16"
        />
        <path
          d="M28 98 L28 86 M28 98 L22 88 M28 98 L34 88"
          stroke="#f2c179"
          strokeOpacity="0.65"
          strokeWidth="0.9"
        />
      </svg>

      {/* Bottom-right sea fan & gilded kelp curl */}
      <svg
        viewBox="0 0 110 110"
        fill="none"
        className={`absolute right-2 bottom-2 opacity-48 ${
          isShelf ? "h-16 w-16 sm:h-20 sm:w-20" : "h-22 w-22 sm:h-26 sm:w-26"
        }`}
      >
        <path
          d="M98 102 C94 78, 84 60, 68 44 M90 84 C96 68, 100 54, 102 40 M80 66 C68 62, 56 56, 46 50 M86 92 C72 90, 58 86, 46 78 M68 44 C64 34, 62 24, 58 18"
          stroke="#f3c57c"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path
          d="M92 98 C82 80, 88 64, 76 48"
          stroke="#9ee4d6"
          strokeOpacity="0.72"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="58" cy="18" r="2.1" fill="#d9f8f0" fillOpacity="0.78" />
        <circle cx="46" cy="50" r="1.9" fill="#f7cf8a" fillOpacity="0.78" />
        <circle cx="46" cy="78" r="1.6" fill="#d9f8f0" fillOpacity="0.7" />
      </svg>

      {/* Top-left delicate kelp & bubble flourish */}
      <svg
        viewBox="0 0 70 70"
        fill="none"
        className={`absolute top-2.5 left-2.5 opacity-42 ${
          isShelf ? "h-10 w-10 sm:h-12 sm:w-12" : "h-14 w-14"
        }`}
      >
        <path
          d="M10 10 C22 14, 34 12, 46 18 M10 10 C14 24, 12 36, 18 48 M16 18 C24 22, 30 28, 34 36"
          stroke="#a9e7da"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="48" cy="18" r="2" fill="#f7cf8a" fillOpacity="0.72" />
        <circle cx="24" cy="40" r="1.5" fill="#ffffff" fillOpacity="0.6" />
      </svg>
    </div>
  );
}

/**
 * Fine-art coral & shell brass clasps framing the 4 corners of the open hardcover board.
 */
export function BookOpenCornerAccents() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[7px]"
    >
      {/* Top-left coral corner filigree */}
      <svg viewBox="0 0 56 56" fill="none" className="absolute top-1 left-1 h-10 w-10 opacity-60 sm:h-12 sm:w-12">
        <path
          d="M6 26 C8 14, 14 8, 26 6 M10 16 C16 16, 22 14, 28 10 M16 10 C16 16, 14 22, 10 28"
          stroke="#f2c47d"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="11" cy="11" r="2.2" fill="#9ee5d7" fillOpacity="0.82" />
      </svg>
      {/* Top-right coral corner filigree */}
      <svg viewBox="0 0 56 56" fill="none" className="absolute top-1 right-1 h-10 w-10 -scale-x-100 opacity-60 sm:h-12 sm:w-12">
        <path
          d="M6 26 C8 14, 14 8, 26 6 M10 16 C16 16, 22 14, 28 10 M16 10 C16 16, 14 22, 10 28"
          stroke="#f2c47d"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="11" cy="11" r="2.2" fill="#9ee5d7" fillOpacity="0.82" />
      </svg>
      {/* Bottom-left coral corner filigree */}
      <svg viewBox="0 0 56 56" fill="none" className="absolute bottom-1 left-1 h-10 w-10 -scale-y-100 opacity-60 sm:h-12 sm:w-12">
        <path
          d="M6 26 C8 14, 14 8, 26 6 M10 16 C16 16, 22 14, 28 10 M16 10 C16 16, 14 22, 10 28"
          stroke="#9ee5d7"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="11" cy="11" r="2.2" fill="#f2c47d" fillOpacity="0.85" />
      </svg>
      {/* Bottom-right coral corner filigree */}
      <svg viewBox="0 0 56 56" fill="none" className="absolute right-1 bottom-1 h-10 w-10 -scale-x-100 -scale-y-100 opacity-60 sm:h-12 sm:w-12">
        <path
          d="M6 26 C8 14, 14 8, 26 6 M10 16 C16 16, 22 14, 28 10 M16 10 C16 16, 14 22, 10 28"
          stroke="#9ee5d7"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="11" cy="11" r="2.2" fill="#f2c47d" fillOpacity="0.85" />
      </svg>
    </div>
  );
}

/* === TINY WATERCOLOR CRITTERS THAT PERCH ON CLOSED BOOKS & FLEE ON HOVER === */

function MiniCoralFish({
  flip = false,
  hue = "coral",
}: {
  flip?: boolean;
  hue?: "coral" | "aqua" | "gold";
}) {
  const c1 = hue === "coral" ? "#f5a562" : hue === "gold" ? "#f8cc74" : "#8ae4d5";
  const c2 = hue === "coral" ? "#e57644" : hue === "gold" ? "#e29a48" : "#22897a";
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      className={`h-full w-full drop-shadow-[0_3px_6px_rgba(6,34,30,0.35)] ${
        flip ? "-scale-x-100" : ""
      }`}
    >
      <path d="M16 20 L4 9 C7 15, 7 25, 4 31 Z" fill={c1} fillOpacity="0.86" />
      <path d="M22 12 C30 4, 42 5, 48 12 Z" fill={c1} fillOpacity="0.72" />
      <path d="M14 20 C20 8, 38 7, 54 15 C58 17, 60 19, 60 20 C60 21, 58 23, 54 25 C38 33, 20 32, 14 20 Z" fill={c2} fillOpacity="0.92" />
      <path d="M26 11 C24 18, 24 22, 26 29" stroke="#fff8ea" strokeOpacity="0.75" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M38 11 C36 18, 36 22, 38 29" stroke="#fff8ea" strokeOpacity="0.6" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M22 15 C32 10, 44 11, 54 17" stroke="#ffffff" strokeOpacity="0.72" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="49" cy="18.5" r="2.2" fill="#ffffff" />
      <circle cx="49.5" cy="18.5" r="1.2" fill="#082823" />
    </svg>
  );
}

function MiniBabySeahorse({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 44 74"
      fill="none"
      className={`h-full w-full drop-shadow-[0_3px_6px_rgba(6,34,30,0.35)] ${
        flip ? "-scale-x-100" : ""
      }`}
    >
      <path d="M16 30 C8 28, 6 34, 8 39 C10 43, 14 43, 17 40 Z" fill="#f7c879" fillOpacity="0.82" />
      <path
        d="M21 10 C25 7, 29 9, 30 13 C33 14, 38 15, 40 17 C38 19, 33 19, 28 19 C27 24, 31 30, 30 38 C30 46, 23 51, 23 59 C23 64, 28 66, 31 63 C33 61, 32 57, 29 58 C31 56, 36 59, 34 65 C31 70, 22 70, 18 64 C14 58, 16 48, 18 42 C14 35, 14 27, 17 20 C16 16, 17 12, 21 10 Z"
        fill="#f0ad62"
        fillOpacity="0.94"
      />
      <path d="M19 28 C23 29, 26 29, 29 28 M18 36 C22 37, 26 37, 29 36 M19 44 C22 45, 25 44, 27 43" stroke="#fff7e6" strokeOpacity="0.68" strokeWidth="1" strokeLinecap="round" />
      <circle cx="25.5" cy="14.5" r="1.7" fill="#ffffff" />
      <circle cx="25.8" cy="14.5" r="1" fill="#082823" />
    </svg>
  );
}

function MiniMoonJelly() {
  return (
    <svg
      viewBox="0 0 60 76"
      fill="none"
      className="h-full w-full drop-shadow-[0_3px_8px_rgba(8,46,41,0.3)]"
    >
      <path d="M20 32 C18 46, 23 56, 19 68 M30 33 C28 48, 34 58, 29 72 M40 32 C42 46, 37 56, 41 66" stroke="#c3f4e8" strokeOpacity="0.78" strokeWidth="1.3" strokeLinecap="round" />
      <path
        d="M11 31 C11 14, 20 8, 30 8 C40 8, 49 14, 49 31 C43 35, 37 32, 30 34 C23 36, 17 32, 11 31 Z"
        fill="#b8f2e5"
        fillOpacity="0.86"
      />
      <ellipse cx="30" cy="22" rx="11" ry="7" fill="#f7c47a" fillOpacity="0.58" />
      <path d="M16 26 C18 16, 23 12, 30 12 C37 12, 42 16, 44 26" stroke="#ffffff" strokeOpacity="0.82" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

interface CritterSpec {
  id: string;
  kind: "fish-coral" | "fish-aqua" | "fish-gold" | "seahorse" | "jelly";
  posClass: string;
  sizeClass: string;
  flip?: boolean;
  escapeX: number;
  escapeY: number;
  escapeRotate: number;
  returnDelay: number;
  bubbleOrigin: { left: string; top: string };
}

const CRITTER_PRESETS: CritterSpec[][] = [
  [
    {
      id: "c0-a",
      kind: "fish-coral",
      posClass: "top-[10%] -right-4 sm:-right-5",
      sizeClass: "h-7 w-11 sm:h-8 sm:w-13",
      escapeX: 84,
      escapeY: -44,
      escapeRotate: -24,
      returnDelay: 0.45,
      bubbleOrigin: { left: "95%", top: "14%" },
    },
    {
      id: "c0-b",
      kind: "seahorse",
      posClass: "bottom-[14%] -left-3 sm:-left-4",
      sizeClass: "h-10 w-6 sm:h-12 sm:w-7",
      escapeX: -72,
      escapeY: -52,
      escapeRotate: -18,
      returnDelay: 0.62,
      bubbleOrigin: { left: "4%", top: "82%" },
    },
    {
      id: "c0-c",
      kind: "fish-aqua",
      posClass: "bottom-[22%] -right-4",
      sizeClass: "h-6 w-10 sm:h-7 sm:w-11",
      flip: true,
      escapeX: 92,
      escapeY: 28,
      escapeRotate: 18,
      returnDelay: 0.54,
      bubbleOrigin: { left: "94%", top: "74%" },
    },
  ],
  [
    {
      id: "c1-a",
      kind: "jelly",
      posClass: "-top-4 left-[12%]",
      sizeClass: "h-11 w-9 sm:h-13 sm:w-10",
      escapeX: -54,
      escapeY: -86,
      escapeRotate: -14,
      returnDelay: 0.52,
      bubbleOrigin: { left: "16%", top: "2%" },
    },
    {
      id: "c1-b",
      kind: "fish-gold",
      posClass: "top-[36%] -right-5",
      sizeClass: "h-7 w-11 sm:h-8 sm:w-13",
      escapeX: 94,
      escapeY: -26,
      escapeRotate: -16,
      returnDelay: 0.44,
      bubbleOrigin: { left: "96%", top: "38%" },
    },
    {
      id: "c1-c",
      kind: "fish-coral",
      posClass: "bottom-[12%] -left-4",
      sizeClass: "h-6 w-10 sm:h-7 sm:w-11",
      flip: true,
      escapeX: -88,
      escapeY: 24,
      escapeRotate: -20,
      returnDelay: 0.6,
      bubbleOrigin: { left: "4%", top: "84%" },
    },
  ],
  [
    {
      id: "c2-a",
      kind: "fish-aqua",
      posClass: "top-[14%] -left-4 sm:-left-5",
      sizeClass: "h-7 w-11 sm:h-8 sm:w-13",
      flip: true,
      escapeX: -88,
      escapeY: -40,
      escapeRotate: 22,
      returnDelay: 0.46,
      bubbleOrigin: { left: "4%", top: "18%" },
    },
    {
      id: "c2-b",
      kind: "seahorse",
      posClass: "bottom-[16%] -right-3 sm:-right-4",
      sizeClass: "h-10 w-6 sm:h-12 sm:w-7",
      flip: true,
      escapeX: 74,
      escapeY: -48,
      escapeRotate: 16,
      returnDelay: 0.64,
      bubbleOrigin: { left: "94%", top: "78%" },
    },
    {
      id: "c2-c",
      kind: "jelly",
      posClass: "-top-4 right-[14%]",
      sizeClass: "h-10 w-8 sm:h-12 sm:w-10",
      escapeX: 56,
      escapeY: -84,
      escapeRotate: 15,
      returnDelay: 0.55,
      bubbleOrigin: { left: "82%", top: "2%" },
    },
  ],
];

function renderMiniCritter(spec: CritterSpec) {
  switch (spec.kind) {
    case "fish-coral":
      return <MiniCoralFish flip={spec.flip} hue="coral" />;
    case "fish-aqua":
      return <MiniCoralFish flip={spec.flip} hue="aqua" />;
    case "fish-gold":
      return <MiniCoralFish flip={spec.flip} hue="gold" />;
    case "seahorse":
      return <MiniBabySeahorse flip={spec.flip} />;
    case "jelly":
      return <MiniMoonJelly />;
  }
}

/**
 * Interactive Perched Sea Critters on Closed Books:
 * - While untouched, 3 tiny watercolor sea creatures rest gently along the book edges.
 * - On hover / touch (`fleeing = true`), they startle and dart away quickly in curved
 *   arcs leaving tiny scatter bubbles behind.
 * - After pointer leaves, they cautiously swim back to perch on the cover again.
 */
export function BookPerchedCritters({
  variantIndex,
  fleeing,
  fleeCount,
}: {
  variantIndex: number;
  fleeing: boolean;
  fleeCount: number;
}) {
  const reduce = useReducedMotion();
  const critters = CRITTER_PRESETS[variantIndex % CRITTER_PRESETS.length];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
    >
      {critters.map((c, idx) => (
        <motion.div
          key={c.id}
          initial={false}
          animate={
            reduce
              ? { opacity: fleeing ? 0.2 : 1 }
              : fleeing
              ? {
                  x: c.escapeX,
                  y: c.escapeY,
                  rotate: c.escapeRotate,
                  scale: 0.72,
                  opacity: 0,
                }
              : {
                  x: 0,
                  y: 0,
                  rotate: 0,
                  scale: 1,
                  opacity: 0.96,
                }
          }
          transition={
            fleeing
              ? {
                  duration: 0.56 + idx * 0.07,
                  ease: [0.14, 0.86, 0.22, 1],
                }
              : {
                  duration: 1.05 + idx * 0.1,
                  delay: c.returnDelay,
                  ease: [0.22, 0.65, 0.36, 1],
                }
          }
          className={`absolute will-change-transform ${c.posClass} ${c.sizeClass}`}
        >
          <div
            className="animate-critter-perch h-full w-full"
            style={{ animationDelay: `${idx * 0.85}s` }}
          >
            {renderMiniCritter(c)}
          </div>
        </motion.div>
      ))}

      {/* Startled scatter bubbles released at the moment critters dart away */}
      {!reduce && fleeCount > 0 && (
        <AnimatePresence>
          {critters.map((c, idx) => (
            <motion.span
              key={`scb-${fleeCount}-${c.id}`}
              initial={{ opacity: 0.85, scale: 0.4, x: 0, y: 0 }}
              animate={{
                opacity: 0,
                scale: 1.25,
                x: c.escapeX * 0.24,
                y: -44 - idx * 10,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85 + idx * 0.08, ease: "easeOut" }}
              style={{
                left: c.bubbleOrigin.left,
                top: c.bubbleOrigin.top,
              }}
              className="absolute h-2.5 w-2.5 rounded-full border border-white/85 bg-white/45"
            />
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}

/* === GPU BUBBLE BURSTS ON BOOK OPEN & DIRECTIONAL PAGE FLIP === */

const OPEN_BUBBLE_SPECS = [
  { left: 26, top: 72, size: 8, rise: 118, sway: -14, delay: 0.04, dur: 1.25 },
  { left: 34, top: 58, size: 12, rise: 148, sway: 16, delay: 0.08, dur: 1.45 },
  { left: 41, top: 78, size: 7, rise: 108, sway: -10, delay: 0.14, dur: 1.18 },
  { left: 47, top: 48, size: 14, rise: 162, sway: 12, delay: 0.02, dur: 1.55 },
  { left: 50, top: 66, size: 9, rise: 138, sway: -16, delay: 0.1, dur: 1.35 },
  { left: 53, top: 38, size: 6, rise: 96, sway: 11, delay: 0.18, dur: 1.15 },
  { left: 58, top: 74, size: 11, rise: 144, sway: -12, delay: 0.06, dur: 1.42 },
  { left: 64, top: 54, size: 13, rise: 154, sway: 18, delay: 0.12, dur: 1.5 },
  { left: 70, top: 68, size: 7, rise: 112, sway: -9, delay: 0.2, dur: 1.22 },
  { left: 75, top: 46, size: 10, rise: 132, sway: 14, delay: 0.09, dur: 1.38 },
  { left: 31, top: 42, size: 6, rise: 92, sway: -12, delay: 0.16, dur: 1.12 },
  { left: 44, top: 84, size: 10, rise: 128, sway: 15, delay: 0.22, dur: 1.4 },
  { left: 61, top: 34, size: 8, rise: 104, sway: -13, delay: 0.15, dur: 1.24 },
  { left: 50, top: 28, size: 11, rise: 118, sway: 9, delay: 0.05, dur: 1.32 },
];

const FLIP_BUBBLE_SPECS = [
  { baseLeft: 56, top: 68, size: 9, rise: 92, sweep: 54, delay: 0.02, dur: 1.02 },
  { baseLeft: 62, top: 52, size: 12, rise: 112, sweep: 72, delay: 0.06, dur: 1.18 },
  { baseLeft: 50, top: 42, size: 7, rise: 82, sweep: 46, delay: 0.1, dur: 0.96 },
  { baseLeft: 68, top: 60, size: 10, rise: 104, sweep: 84, delay: 0.04, dur: 1.14 },
  { baseLeft: 54, top: 76, size: 6, rise: 78, sweep: 42, delay: 0.14, dur: 0.94 },
  { baseLeft: 60, top: 34, size: 11, rise: 96, sweep: 66, delay: 0.08, dur: 1.08 },
  { baseLeft: 46, top: 58, size: 8, rise: 88, sweep: 52, delay: 0.12, dur: 1.05 },
  { baseLeft: 72, top: 44, size: 7, rise: 84, sweep: 76, delay: 0.07, dur: 1.0 },
  { baseLeft: 52, top: 28, size: 9, rise: 76, sweep: 58, delay: 0.15, dur: 1.06 },
];

function SingleBurstLayer({
  burst,
  onDone,
}: {
  burst: BubbleBurstEvent;
  onDone: (id: number) => void;
}) {
  useEffect(() => {
    const lifetime = burst.variant === "open" ? 1850 : 1450;
    const t = window.setTimeout(() => onDone(burst.id), lifetime);
    return () => window.clearTimeout(t);
  }, [burst.id, burst.variant, onDone]);

  if (burst.variant === "open") {
    return (
      <div className="pointer-events-none absolute inset-0 z-50 overflow-visible">
        {OPEN_BUBBLE_SPECS.map((b, i) => (
          <motion.span
            key={`${burst.id}-o-${i}`}
            initial={{ opacity: 0, scale: 0.35, x: 0, y: 0 }}
            animate={{
              opacity: [0, 0.92, 0.82, 0],
              scale: [0.35, 1.04, 0.94, 0.78],
              x: [0, b.sway, -b.sway * 0.45],
              y: [0, -b.rise * 0.55, -b.rise],
            }}
            transition={{
              duration: b.dur,
              delay: b.delay,
              ease: [0.22, 0.61, 0.36, 1],
            }}
            style={{
              left: `${b.left}%`,
              top: `${b.top}%`,
              width: b.size,
              height: b.size,
            }}
            className="absolute block rounded-full border border-white/85 bg-gradient-to-br from-white/75 via-[#d8f6ee]/40 to-[#5ebdad]/25 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.9),0_2px_6px_rgba(10,58,50,0.18)] will-change-transform"
          />
        ))}
      </div>
    );
  }

  const dir = burst.dir ?? 1; // 1 = forward page turn (right -> left), -1 = backward (left -> right)

  return (
    <div className="pointer-events-none absolute inset-0 z-50 overflow-visible">
      {FLIP_BUBBLE_SPECS.map((b, i) => {
        const startLeft = dir === 1 ? b.baseLeft : 100 - b.baseLeft;
        const travelX = dir === 1 ? -b.sweep : b.sweep;
        return (
          <motion.span
            key={`${burst.id}-f-${i}`}
            initial={{ opacity: 0, scale: 0.35, x: 0, y: 0 }}
            animate={{
              opacity: [0, 0.88, 0.75, 0],
              scale: [0.35, 1, 0.86],
              x: [0, travelX * 0.62, travelX],
              y: [0, -b.rise * 0.48, -b.rise],
            }}
            transition={{
              duration: b.dur,
              delay: b.delay,
              ease: [0.2, 0.65, 0.35, 1],
            }}
            style={{
              left: `${startLeft}%`,
              top: `${b.top}%`,
              width: b.size,
              height: b.size,
            }}
            className="absolute block rounded-full border border-white/85 bg-gradient-to-br from-white/75 via-[#d8f6ee]/38 to-[#5ebdad]/22 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.88)] will-change-transform"
          />
        );
      })}
    </div>
  );
}

/**
 * Self-cleaning GPU bubble burst emitter for PhysicalBookStage.
 * Renders rising glossy ocean bubbles when opening a book or sweeping pages.
 */
export function BookBubbleBurst({
  bursts,
  onDone,
}: {
  bursts: BubbleBurstEvent[];
  onDone: (id: number) => void;
}) {
  const reduce = useReducedMotion();
  if (reduce || bursts.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-50 overflow-visible"
    >
      {bursts.map((burst) => (
        <SingleBurstLayer key={burst.id} burst={burst} onDone={onDone} />
      ))}
    </div>
  );
}
