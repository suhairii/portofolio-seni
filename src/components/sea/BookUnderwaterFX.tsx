"use client";

import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export interface BubbleBurstEvent {
  id: number;
  variant: "open" | "flip";
  dir?: 1 | -1;
}

/**
 * Refined Awwwards debossed marine filigree on closed hardcover books:
 * Ultra-delicate hairline botanical coral/shell etching + whisper caustic shimmer.
 */
export function BookCoverCoralAccents({
  variant = "large",
}: {
  variant?: "mini" | "shelf" | "large";
}) {
  if (variant === "mini") {
    return null;
  }

  const isShelf = variant === "shelf";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Whisper-subtle underwater caustic sunlight shimmer gliding across linen cloth */}
      <div
        className="animate-caustic-shimmer absolute -inset-6 opacity-20"
        style={{
          background:
            "radial-gradient(ellipse 46% 24% at 28% 22%, rgba(206,248,238,0.3) 0%, transparent 70%), radial-gradient(ellipse 42% 22% at 74% 72%, rgba(246,216,154,0.18) 0%, transparent 70%)",
        }}
      />

      {/* Bottom-left ultra-fine gilded coral & shell hairline debossing */}
      <svg
        viewBox="0 0 110 110"
        fill="none"
        className={`absolute bottom-2.5 left-2.5 opacity-28 ${
          isShelf ? "h-14 w-14 sm:h-16 sm:w-16" : "h-18 w-18 sm:h-22 sm:w-22"
        }`}
      >
        <path
          d="M14 100 C16 78, 24 62, 36 48 M22 82 C18 68, 14 56, 12 44 M28 68 C40 62, 50 56, 58 48 M24 92 C36 88, 48 82, 58 74"
          stroke="#d6efe7"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M18 98 C18 91, 23 88, 28 88 C33 88, 38 91, 38 98 Z"
          stroke="#f0c788"
          strokeOpacity="0.8"
          strokeWidth="0.95"
        />
      </svg>

      {/* Bottom-right matching fine sea-fan hairline debossing */}
      <svg
        viewBox="0 0 110 110"
        fill="none"
        className={`absolute right-2.5 bottom-2.5 opacity-26 ${
          isShelf ? "h-14 w-14 sm:h-16 sm:w-16" : "h-18 w-18 sm:h-22 sm:w-22"
        }`}
      >
        <path
          d="M96 100 C92 78, 84 62, 70 48 M88 84 C94 68, 98 56, 100 44 M80 68 C68 64, 58 58, 48 52 M84 92 C72 90, 60 86, 48 78"
          stroke="#f0c788"
          strokeWidth="1.0"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * Hairline brass-coral corner clasps framing the 4 corners of the open hardcover board.
 */
export function BookOpenCornerAccents() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[7px]"
    >
      <svg viewBox="0 0 56 56" fill="none" className="absolute top-1 left-1 h-9 w-9 opacity-40 sm:h-11 sm:w-11">
        <path
          d="M6 24 C8 14, 14 8, 24 6 M10 15 C16 15, 22 13, 26 10"
          stroke="#f2c47d"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
      <svg viewBox="0 0 56 56" fill="none" className="absolute top-1 right-1 h-9 w-9 -scale-x-100 opacity-40 sm:h-11 sm:w-11">
        <path
          d="M6 24 C8 14, 14 8, 24 6 M10 15 C16 15, 22 13, 26 10"
          stroke="#f2c47d"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
      <svg viewBox="0 0 56 56" fill="none" className="absolute bottom-1 left-1 h-9 w-9 -scale-y-100 opacity-40 sm:h-11 sm:w-11">
        <path
          d="M6 24 C8 14, 14 8, 24 6 M10 15 C16 15, 22 13, 26 10"
          stroke="#a9e7da"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
      <svg viewBox="0 0 56 56" fill="none" className="absolute right-1 bottom-1 h-9 w-9 -scale-x-100 -scale-y-100 opacity-40 sm:h-11 sm:w-11">
        <path
          d="M6 24 C8 14, 14 8, 24 6 M10 15 C16 15, 22 13, 26 10"
          stroke="#a9e7da"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/* === TINY ATMOSPHERIC UNDETAILED SEA SILHOUETTES SHELTERING BEHIND BOOKS === */

/**
 * Tiny muted hazy minnow shadow (zero eyes, zero stripes, zero cartoon color).
 * Blends organically into the ocean water like distant underwater reef fry.
 */
function MistMinnowSilhouette({
  flip = false,
  tone = "light",
}: {
  flip?: boolean;
  tone?: "light" | "deep";
}) {
  const fill = tone === "deep" ? "#b7e6da" : "#0e4b42";
  return (
    <svg
      viewBox="0 0 36 16"
      fill="none"
      className={`h-full w-full blur-[0.45px] ${flip ? "-scale-x-100" : ""}`}
    >
      <path
        d="M9 8 L1 3.5 C3 6.5, 3 9.5, 1 12.5 Z"
        fill={fill}
        fillOpacity={tone === "deep" ? "0.34" : "0.30"}
      />
      <path
        d="M8 8 C13 3.2, 23 3.2, 33 8 C23 12.8, 13 12.8, 8 8 Z"
        fill={fill}
        fillOpacity={tone === "deep" ? "0.42" : "0.38"}
      />
    </svg>
  );
}

/**
 * Tiny indistinct drifting sea-wisp / baby jelly silhouette (soft monochrome tint).
 */
function MistWispSilhouette({ tone = "light" }: { tone?: "light" | "deep" }) {
  const fill = tone === "deep" ? "#c2ede2" : "#0f5046";
  return (
    <svg viewBox="0 0 26 36" fill="none" className="h-full w-full blur-[0.5px]">
      <path
        d="M5 15 C5 7, 9 4, 13 4 C17 4, 21 7, 21 15 C18 17, 15 16, 13 17 C11 16, 8 17, 5 15 Z"
        fill={fill}
        fillOpacity={tone === "deep" ? "0.38" : "0.32"}
      />
      <path
        d="M9 17 C8 23, 10 28, 9 33 M13 17 C14 24, 12 29, 13 34 M17 17 C18 23, 16 28, 17 32"
        stroke={fill}
        strokeOpacity={tone === "deep" ? "0.28" : "0.24"}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Tiny double-fry atmospheric shimmer pair peeking out from behind book spine.
 */
function MistFryPairSilhouette({
  flip = false,
  tone = "light",
}: {
  flip?: boolean;
  tone?: "light" | "deep";
}) {
  const fill = tone === "deep" ? "#bce8dd" : "#0e4b42";
  return (
    <svg
      viewBox="0 0 42 26"
      fill="none"
      className={`h-full w-full blur-[0.45px] ${flip ? "-scale-x-100" : ""}`}
    >
      <g transform="translate(8 2) scale(0.75)" opacity="0.88">
        <path d="M6 6 L0 3 L1.5 6 L0 9 Z" fill={fill} fillOpacity="0.34" />
        <path d="M5 6 C10 2.5, 18 2.5, 25 6 C18 9.5, 10 9.5, 5 6 Z" fill={fill} fillOpacity="0.4" />
      </g>
      <g transform="translate(2 14) scale(0.62)" opacity="0.72">
        <path d="M6 6 L0 3 L1.5 6 L0 9 Z" fill={fill} fillOpacity="0.32" />
        <path d="M5 6 C10 2.5, 18 2.5, 25 6 C18 9.5, 10 9.5, 5 6 Z" fill={fill} fillOpacity="0.36" />
      </g>
    </svg>
  );
}

interface BehindCritterSpec {
  id: string;
  kind: "minnow" | "wisp" | "fry-pair";
  posClass: string;
  sizeClass: string;
  flip?: boolean;
  escapeX: number;
  escapeY: number;
  escapeRotate: number;
  returnDelay: number;
  bubbleOrigin: { left: string; top: string };
}

/**
 * Positioned strictly BEHIND the closed book (`z-0`, under `EmbossedBookCover` at `z-10`),
 * peeking subtly out from behind the dark hardcover edges with tiny hazy proportions.
 */
const BEHIND_CRITTER_PRESETS: BehindCritterSpec[][] = [
  [
    {
      id: "b0-a",
      kind: "fry-pair",
      posClass: "top-[14%] -right-5",
      sizeClass: "h-4 w-7",
      escapeX: 58,
      escapeY: -34,
      escapeRotate: -16,
      returnDelay: 0.5,
      bubbleOrigin: { left: "100%", top: "16%" },
    },
    {
      id: "b0-b",
      kind: "minnow",
      posClass: "bottom-[22%] -left-4",
      sizeClass: "h-3 w-6",
      flip: true,
      escapeX: -54,
      escapeY: -22,
      escapeRotate: 14,
      returnDelay: 0.65,
      bubbleOrigin: { left: "0%", top: "76%" },
    },
    {
      id: "b0-c",
      kind: "wisp",
      posClass: "-top-4 left-[20%]",
      sizeClass: "h-6 w-4",
      escapeX: -32,
      escapeY: -56,
      escapeRotate: -10,
      returnDelay: 0.58,
      bubbleOrigin: { left: "22%", top: "0%" },
    },
  ],
  [
    {
      id: "b1-a",
      kind: "wisp",
      posClass: "-top-4 right-[22%]",
      sizeClass: "h-6 w-4",
      escapeX: 34,
      escapeY: -54,
      escapeRotate: 12,
      returnDelay: 0.54,
      bubbleOrigin: { left: "78%", top: "0%" },
    },
    {
      id: "b1-b",
      kind: "minnow",
      posClass: "top-[34%] -right-4",
      sizeClass: "h-3 w-6",
      escapeX: 60,
      escapeY: -18,
      escapeRotate: -12,
      returnDelay: 0.48,
      bubbleOrigin: { left: "100%", top: "36%" },
    },
    {
      id: "b1-c",
      kind: "fry-pair",
      posClass: "bottom-[18%] -left-5",
      sizeClass: "h-4 w-7",
      flip: true,
      escapeX: -56,
      escapeY: 18,
      escapeRotate: -14,
      returnDelay: 0.62,
      bubbleOrigin: { left: "0%", top: "80%" },
    },
  ],
  [
    {
      id: "b2-a",
      kind: "minnow",
      posClass: "top-[18%] -left-4",
      sizeClass: "h-3 w-6",
      flip: true,
      escapeX: -56,
      escapeY: -30,
      escapeRotate: 16,
      returnDelay: 0.5,
      bubbleOrigin: { left: "0%", top: "20%" },
    },
    {
      id: "b2-b",
      kind: "fry-pair",
      posClass: "bottom-[24%] -right-5",
      sizeClass: "h-4 w-7",
      escapeX: 58,
      escapeY: -20,
      escapeRotate: -12,
      returnDelay: 0.6,
      bubbleOrigin: { left: "100%", top: "74%" },
    },
    {
      id: "b2-c",
      kind: "wisp",
      posClass: "-top-4 left-[64%]",
      sizeClass: "h-6 w-4",
      escapeX: 28,
      escapeY: -54,
      escapeRotate: 10,
      returnDelay: 0.56,
      bubbleOrigin: { left: "66%", top: "0%" },
    },
  ],
];

function renderBehindSilhouette(
  spec: BehindCritterSpec,
  tone: "light" | "deep"
) {
  switch (spec.kind) {
    case "minnow":
      return <MistMinnowSilhouette flip={spec.flip} tone={tone} />;
    case "wisp":
      return <MistWispSilhouette tone={tone} />;
    case "fry-pair":
      return <MistFryPairSilhouette flip={spec.flip} tone={tone} />;
  }
}

/**
 * V21 Awwwards Behind-Book Sheltering Sea Silhouettes:
 * - Sits strictly BEHIND the closed book (`z-0` behind `EmbossedBookCover` `z-10`).
 * - Tiny, hazy, undetailed sea-mist silhouettes peeking shyly past the book edges.
 * - On hover / touch (`fleeing`), they dart smoothly outward into open water
 *   releasing whisper-thin micro-bubbles, then drift calmly back behind the book.
 */
export function BookPerchedCritters({
  variantIndex,
  fleeing,
  fleeCount,
  tone = "light",
}: {
  variantIndex: number;
  fleeing: boolean;
  fleeCount: number;
  tone?: "light" | "deep";
}) {
  const reduce = useReducedMotion();
  const critters =
    BEHIND_CRITTER_PRESETS[variantIndex % BEHIND_CRITTER_PRESETS.length];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-visible"
    >
      {critters.map((c, idx) => (
        <motion.div
          key={c.id}
          initial={false}
          animate={
            reduce
              ? { opacity: fleeing ? 0.15 : 0.85 }
              : fleeing
              ? {
                  x: c.escapeX,
                  y: c.escapeY,
                  rotate: c.escapeRotate,
                  scale: 0.78,
                  opacity: 0,
                }
              : {
                  x: 0,
                  y: 0,
                  rotate: 0,
                  scale: 1,
                  opacity: 0.9,
                }
          }
          transition={
            fleeing
              ? {
                  duration: 0.54 + idx * 0.07,
                  ease: [0.16, 0.84, 0.24, 1],
                }
              : {
                  duration: 1.1 + idx * 0.1,
                  delay: c.returnDelay,
                  ease: [0.22, 0.65, 0.36, 1],
                }
          }
          className={`absolute will-change-transform ${c.posClass} ${c.sizeClass}`}
        >
          <div
            className="animate-critter-perch h-full w-full"
            style={{ animationDelay: `${idx * 0.95}s` }}
          >
            {renderBehindSilhouette(c, tone)}
          </div>
        </motion.div>
      ))}

      {/* Subtle hairline micro-bubbles released behind the edge when fry dart away */}
      {!reduce && fleeCount > 0 && (
        <AnimatePresence>
          {critters.map((c, idx) => (
            <motion.span
              key={`scb-${fleeCount}-${c.id}`}
              initial={{ opacity: 0.55, scale: 0.45, x: 0, y: 0 }}
              animate={{
                opacity: 0,
                scale: 1.15,
                x: c.escapeX * 0.28,
                y: -36 - idx * 8,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.82 + idx * 0.08, ease: "easeOut" }}
              style={{
                left: c.bubbleOrigin.left,
                top: c.bubbleOrigin.top,
              }}
              className="absolute h-1.5 w-1.5 rounded-full border border-white/65 bg-white/30"
            />
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}

/* === GPU BUBBLE BURSTS ON BOOK OPEN & DIRECTIONAL PAGE FLIP === */

const OPEN_BUBBLE_SPECS = [
  { left: 26, top: 72, size: 7, rise: 118, sway: -14, delay: 0.04, dur: 1.25 },
  { left: 34, top: 58, size: 10, rise: 144, sway: 16, delay: 0.08, dur: 1.45 },
  { left: 41, top: 78, size: 6, rise: 108, sway: -10, delay: 0.14, dur: 1.18 },
  { left: 47, top: 48, size: 12, rise: 158, sway: 12, delay: 0.02, dur: 1.55 },
  { left: 50, top: 66, size: 8, rise: 136, sway: -16, delay: 0.1, dur: 1.35 },
  { left: 53, top: 38, size: 5, rise: 96, sway: 11, delay: 0.18, dur: 1.15 },
  { left: 58, top: 74, size: 9, rise: 142, sway: -12, delay: 0.06, dur: 1.42 },
  { left: 64, top: 54, size: 11, rise: 150, sway: 18, delay: 0.12, dur: 1.5 },
  { left: 70, top: 68, size: 6, rise: 112, sway: -9, delay: 0.2, dur: 1.22 },
  { left: 75, top: 46, size: 9, rise: 130, sway: 14, delay: 0.09, dur: 1.38 },
  { left: 31, top: 42, size: 5, rise: 92, sway: -12, delay: 0.16, dur: 1.12 },
  { left: 44, top: 84, size: 8, rise: 126, sway: 15, delay: 0.22, dur: 1.4 },
  { left: 61, top: 34, size: 7, rise: 104, sway: -13, delay: 0.15, dur: 1.24 },
  { left: 50, top: 28, size: 9, rise: 116, sway: 9, delay: 0.05, dur: 1.32 },
];

const FLIP_BUBBLE_SPECS = [
  { baseLeft: 56, top: 68, size: 8, rise: 92, sweep: 54, delay: 0.02, dur: 1.02 },
  { baseLeft: 62, top: 52, size: 10, rise: 112, sweep: 72, delay: 0.06, dur: 1.18 },
  { baseLeft: 50, top: 42, size: 6, rise: 82, sweep: 46, delay: 0.1, dur: 0.96 },
  { baseLeft: 68, top: 60, size: 9, rise: 104, sweep: 84, delay: 0.04, dur: 1.14 },
  { baseLeft: 54, top: 76, size: 5, rise: 78, sweep: 42, delay: 0.14, dur: 0.94 },
  { baseLeft: 60, top: 34, size: 9, rise: 96, sweep: 66, delay: 0.08, dur: 1.08 },
  { baseLeft: 46, top: 58, size: 7, rise: 88, sweep: 52, delay: 0.12, dur: 1.05 },
  { baseLeft: 72, top: 44, size: 6, rise: 84, sweep: 76, delay: 0.07, dur: 1.0 },
  { baseLeft: 52, top: 28, size: 8, rise: 76, sweep: 58, delay: 0.15, dur: 1.06 },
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
              opacity: [0, 0.85, 0.72, 0],
              scale: [0.35, 1.02, 0.92, 0.76],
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
            className="absolute block rounded-full border border-white/80 bg-gradient-to-br from-white/70 via-[#d8f6ee]/35 to-[#5ebdad]/20 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.85)] will-change-transform"
          />
        ))}
      </div>
    );
  }

  const dir = burst.dir ?? 1;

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
              opacity: [0, 0.82, 0.68, 0],
              scale: [0.35, 1, 0.84],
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
            className="absolute block rounded-full border border-white/80 bg-gradient-to-br from-white/70 via-[#d8f6ee]/35 to-[#5ebdad]/18 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.82)] will-change-transform"
          />
        );
      })}
    </div>
  );
}

/**
 * Self-cleaning GPU bubble burst emitter for PhysicalBookStage.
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
