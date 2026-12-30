"use client";

import { memo, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export interface BubbleBurstEvent {
  id: number;
  variant: "open" | "flip";
  dir?: 1 | -1;
}

/**
 * Refined Awwwards debossed marine filigree on sea-glass hardcover books:
 * Ultra-delicate hairline botanical coral/shell etching calibrated for luminous cerulean covers.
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
      {/* Soft luminous sea-glass internal light scatter */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            "radial-gradient(ellipse 66% 36% at 32% 14%, rgba(214,248,255,0.42) 0%, transparent 72%), radial-gradient(ellipse 52% 30% at 72% 84%, rgba(154,234,248,0.22) 0%, transparent 72%)",
        }}
      />

      {/* Bottom-left ultra-fine gilded coral & shell hairline debossing */}
      <svg
        viewBox="0 0 110 110"
        fill="none"
        className={`absolute bottom-3 left-3 opacity-34 ${
          isShelf ? "h-12 w-12 sm:h-14 sm:w-14" : "h-16 w-16 sm:h-20 sm:w-20"
        }`}
      >
        <path
          d="M14 100 C16 78, 24 62, 36 48 M22 82 C18 68, 14 56, 12 44 M28 68 C40 62, 50 56, 58 48 M24 92 C36 88, 48 82, 58 74"
          stroke="#dff7ff"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M18 98 C18 91, 23 88, 28 88 C33 88, 38 91, 38 98 Z"
          stroke="#f5ddb0"
          strokeOpacity="0.82"
          strokeWidth="0.95"
        />
      </svg>

      {/* Bottom-right matching fine sea-fan hairline debossing */}
      <svg
        viewBox="0 0 110 110"
        fill="none"
        className={`absolute right-3 bottom-3 opacity-32 ${
          isShelf ? "h-12 w-12 sm:h-14 sm:w-14" : "h-16 w-16 sm:h-20 sm:w-20"
        }`}
      >
        <path
          d="M96 100 C92 78, 84 62, 70 48 M88 84 C94 68, 98 56, 100 44 M80 68 C68 64, 58 58, 48 52 M84 92 C72 90, 60 86, 48 78"
          stroke="#f5ddb0"
          strokeWidth="1.0"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/**
 * V36 Animated Underwater Solar Caustics Overlay (Pure GPU 60fps):
 * - Dual counter-drifting organic caustic light-web ribbons (`translate3d + scale`, 0% JS CPU)
 *   creating living sunlit water-ripple interference lines across the submerged sea-glass covers.
 * - Staggered phase per book (`causticIndex`) + animated sunlit top-edge rim gleam.
 */
export const BookWaterCausticsOverlay = memo(function BookWaterCausticsOverlay({
  causticIndex = 0,
  subtle = false,
}: {
  causticIndex?: number;
  subtle?: boolean;
}) {
  const delayA = `${-((causticIndex * 3.7) % 11.5)}s`;
  const delayB = `${-((causticIndex * 5.1 + 2.2) % 15.2)}s`;
  const delayRim = `${-((causticIndex * 2.9) % 9.4)}s`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
    >
      {/* Vertical sunlit falloff mask: brightest solar caustics on upper half & sunlit rims */}
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage:
            "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.84) 38%, rgba(0,0,0,0.34) 74%, rgba(0,0,0,0.14) 100%)",
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.84) 38%, rgba(0,0,0,0.34) 74%, rgba(0,0,0,0.14) 100%)",
        }}
      >
        {/* Caustic Light-Web Layer A: Soft glowing sunlit ocean refraction ribbons drifting down-right */}
        <svg
          viewBox="0 0 320 420"
          fill="none"
          preserveAspectRatio="none"
          style={{ animationDelay: delayA }}
          className={`animate-book-caustic-a absolute -inset-[12%] h-[124%] w-[124%] mix-blend-screen blur-[1.4px] ${
            subtle ? "opacity-45" : "opacity-80"
          }`}
        >
          {/* Wide soft aqua light-ribbon glow halos (eliminates thin wireframe look!) */}
          <g stroke="#9ef2ff" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path
              d="M -10,44 C 36,18 78,64 126,38 C 172,14 214,60 266,32 C 294,18 314,30 334,42"
              strokeWidth="12"
              strokeOpacity="0.22"
            />
            <path
              d="M -8,116 C 44,86 96,132 148,96 C 196,64 240,112 290,86 C 308,76 322,82 334,90"
              strokeWidth="11"
              strokeOpacity="0.18"
            />
            <path
              d="M -12,186 C 48,160 88,200 154,170 C 210,144 250,190 332,160"
              strokeWidth="9"
              strokeOpacity="0.12"
            />
            <path
              d="M 52,-6 C 62,36 34,76 66,118 C 94,154 64,196 88,244"
              strokeWidth="10"
              strokeOpacity="0.15"
            />
            <path
              d="M 144,-8 C 122,38 160,78 136,126 C 116,166 154,204 134,254"
              strokeWidth="11"
              strokeOpacity="0.18"
            />
            <path
              d="M 236,-4 C 256,40 220,84 250,134 C 274,172 240,214 266,264"
              strokeWidth="10"
              strokeOpacity="0.16"
            />
          </g>
          {/* Bright luminous sunlit caustic cores */}
          <g stroke="#eefeff" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path
              d="M -10,44 C 36,18 78,64 126,38 C 172,14 214,60 266,32 C 294,18 314,30 334,42"
              strokeWidth="3.6"
              strokeOpacity="0.46"
            />
            <path
              d="M -8,116 C 44,86 96,132 148,96 C 196,64 240,112 290,86 C 308,76 322,82 334,90"
              strokeWidth="3.0"
              strokeOpacity="0.38"
            />
            <path
              d="M -12,186 C 48,160 88,200 154,170 C 210,144 250,190 332,160"
              strokeWidth="2.4"
              strokeOpacity="0.24"
            />
            <path
              d="M 52,-6 C 62,36 34,76 66,118 C 94,154 64,196 88,244"
              strokeWidth="2.6"
              strokeOpacity="0.32"
            />
            <path
              d="M 144,-8 C 122,38 160,78 136,126 C 116,166 154,204 134,254"
              strokeWidth="3.0"
              strokeOpacity="0.36"
            />
            <path
              d="M 236,-4 C 256,40 220,84 250,134 C 274,172 240,214 266,264"
              strokeWidth="2.6"
              strokeOpacity="0.30"
            />
          </g>
          {/* Soft glowing refracted nodal blooms where sunlight waves intersect */}
          <g fill="#f0feff" fillOpacity="0.48">
            <circle cx="54" cy="40" r="5.5" />
            <circle cx="140" cy="40" r="6.5" />
            <circle cx="244" cy="38" r="5.5" />
            <circle cx="142" cy="102" r="6.0" />
            <circle cx="246" cy="100" r="5.0" />
          </g>
        </svg>

        {/* Caustic Light-Web Layer B: Soft counter-drifting interference ribbons gliding up-left */}
        <svg
          viewBox="0 0 320 420"
          fill="none"
          preserveAspectRatio="none"
          style={{ animationDelay: delayB }}
          className={`animate-book-caustic-b absolute -inset-[12%] h-[124%] w-[124%] mix-blend-screen blur-[1.8px] ${
            subtle ? "opacity-35" : "opacity-68"
          }`}
        >
          <g stroke="#9ef2ff" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path
              d="M -10,74 C 46,102 92,50 154,80 C 208,106 254,56 332,82"
              strokeWidth="10"
              strokeOpacity="0.18"
            />
            <path
              d="M -8,152 C 52,176 106,130 168,160 C 222,186 266,138 330,162"
              strokeWidth="8"
              strokeOpacity="0.13"
            />
            <path
              d="M 90,-6 C 112,44 78,88 106,138 C 130,180 98,222 120,268"
              strokeWidth="9"
              strokeOpacity="0.14"
            />
            <path
              d="M 194,-6 C 172,46 208,92 184,146 C 164,190 200,230 182,276"
              strokeWidth="9"
              strokeOpacity="0.15"
            />
          </g>
          <g stroke="#dffcff" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path
              d="M -10,74 C 46,102 92,50 154,80 C 208,106 254,56 332,82"
              strokeWidth="3.0"
              strokeOpacity="0.38"
            />
            <path
              d="M -8,152 C 52,176 106,130 168,160 C 222,186 266,138 330,162"
              strokeWidth="2.4"
              strokeOpacity="0.26"
            />
            <path
              d="M 90,-6 C 112,44 78,88 106,138 C 130,180 98,222 120,268"
              strokeWidth="2.4"
              strokeOpacity="0.28"
            />
            <path
              d="M 194,-6 C 172,46 208,92 184,146 C 164,190 200,230 182,276"
              strokeWidth="2.6"
              strokeOpacity="0.30"
            />
          </g>
        </svg>
      </div>

      {/* Animated sunlit sea-glass top-edge rim gleam sweeping gently along top border */}
      <div
        style={{ animationDelay: delayRim }}
        className="animate-book-rim-glint absolute -top-px left-[12%] h-[2.5px] w-[76%] rounded-full bg-gradient-to-r from-transparent via-[#e8feff] to-transparent opacity-80"
      />
      {/* Delicate aqua bottom-edge counter-glow */}
      <div className="absolute right-[16%] -bottom-px h-[2px] w-[68%] rounded-full bg-gradient-to-r from-transparent via-[#9eeeff]/75 to-transparent" />
    </div>
  );
});

/**
 * Hairline brass-coral corner clasps framing the 4 corners of the open hardcover board.
 */
export function BookOpenCornerAccents() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 overflow-visible rounded-[7px]"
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
          stroke="#92dcf0"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>
      <svg viewBox="0 0 56 56" fill="none" className="absolute right-1 bottom-1 h-9 w-9 -scale-x-100 -scale-y-100 opacity-40 sm:h-11 sm:w-11">
        <path
          d="M6 24 C8 14, 14 8, 24 6 M10 15 C16 15, 22 13, 26 10"
          stroke="#92dcf0"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </svg>

      {/* V32: Graceful live watercolor fish gliding along the outer corners of the open book */}
      <div
        className="animate-critter-perch absolute -top-6 right-5 h-8 w-16 opacity-95 sm:-top-7 sm:-right-8 sm:h-9 sm:w-[72px]"
        style={{ animationDelay: "0.2s" }}
      >
        <WatercolorBookFish uid="open-corner-tr" palette="coral" />
      </div>
      <div
        className="animate-critter-perch absolute -bottom-5 left-4 h-7 w-14 opacity-90 sm:-bottom-6 sm:-left-7 sm:h-8 sm:w-16"
        style={{ animationDelay: "1.4s" }}
      >
        <WatercolorBookFish uid="open-corner-bl" flip palette="aqua" />
      </div>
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
  const fill = tone === "deep" ? "#b4e2f5" : "#0d3e5e";
  return (
    <svg
      viewBox="0 0 36 16"
      fill="none"
      className={`h-full w-full ${flip ? "-scale-x-100" : ""}`}
    >
      <path
        d="M9 8 L1 3.5 C3 6.5, 3 9.5, 1 12.5 Z"
        fill={fill}
        fillOpacity={tone === "deep" ? "0.30" : "0.26"}
      />
      <path
        d="M8 8 C13 3.2, 23 3.2, 33 8 C23 12.8, 13 12.8, 8 8 Z"
        fill={fill}
        fillOpacity={tone === "deep" ? "0.38" : "0.34"}
      />
    </svg>
  );
}

/**
 * Tiny indistinct drifting sea-wisp / baby jelly silhouette (zero CSS filter overhead).
 */
function MistWispSilhouette({ tone = "light" }: { tone?: "light" | "deep" }) {
  const fill = tone === "deep" ? "#bee9f8" : "#0e4366";
  return (
    <svg viewBox="0 0 26 36" fill="none" className="h-full w-full">
      <path
        d="M5 15 C5 7, 9 4, 13 4 C17 4, 21 7, 21 15 C18 17, 15 16, 13 17 C11 16, 8 17, 5 15 Z"
        fill={fill}
        fillOpacity={tone === "deep" ? "0.34" : "0.28"}
      />
      <path
        d="M9 17 C8 23, 10 28, 9 33 M13 17 C14 24, 12 29, 13 34 M17 17 C18 23, 16 28, 17 32"
        stroke={fill}
        strokeOpacity={tone === "deep" ? "0.24" : "0.20"}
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
  const fill = tone === "deep" ? "#b8e4f5" : "#0d3e5e";
  return (
    <svg
      viewBox="0 0 42 26"
      fill="none"
      className={`h-full w-full ${flip ? "-scale-x-100" : ""}`}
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

function WatercolorBookFish({
  uid,
  flip = false,
  palette = "ocean",
}: {
  uid: string;
  flip?: boolean;
  palette?: "ocean" | "coral" | "aqua";
}) {
  const colors =
    palette === "coral"
      ? {
          bodyA: "#ffe0a8",
          bodyB: "#f29b52",
          bodyC: "#c45638",
          fin: "#ffd28a",
          stripe: "#fff2d6",
        }
      : palette === "aqua"
      ? {
          bodyA: "#d8f8ff",
          bodyB: "#5ecce8",
          bodyC: "#1c78a6",
          fin: "#9ef0e8",
          stripe: "#ffffff",
        }
      : {
          bodyA: "#c7f0ff",
          bodyB: "#42b2dc",
          bodyC: "#105582",
          fin: "#f7c478",
          stripe: "#e8fbff",
        };

  return (
    <svg
      viewBox="0 0 84 44"
      fill="none"
      className="h-full w-full overflow-visible drop-shadow-[0_4px_10px_rgba(3,20,38,0.45)]"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        <linearGradient id={`bf-body-${uid}`} x1="8%" y1="15%" x2="92%" y2="85%">
          <stop offset="0%" stopColor={colors.bodyA} stopOpacity="0.96" />
          <stop offset="52%" stopColor={colors.bodyB} stopOpacity="0.94" />
          <stop offset="100%" stopColor={colors.bodyC} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`bf-fin-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colors.fin} stopOpacity="0.92" />
          <stop offset="100%" stopColor={colors.bodyC} stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Fluttering tail fin */}
      <g
        className="animate-fin-flutter"
        style={{ transformOrigin: "26px 22px" }}
      >
        <path
          d="M27 22 C18 13 8 8 4 11 C9 17 11 22 4 33 C9 36 18 31 27 22 Z"
          fill={`url(#bf-fin-${uid})`}
        />
        <path
          d="M24 22 C17 18 12 15 9 15 M24 22 C17 26 12 29 9 29"
          stroke={colors.stripe}
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.65"
        />
      </g>

      {/* Dorsal & ventral translucent fins */}
      <path
        d="M36 13 C44 5 57 6 62 13 C54 12 45 12 36 13 Z"
        fill={`url(#bf-fin-${uid})`}
        opacity="0.88"
      />
      <path
        d="M42 31 C49 38 58 37 61 31 C54 31 47 31 42 31 Z"
        fill={`url(#bf-fin-${uid})`}
        opacity="0.78"
      />

      {/* Streamlined watercolor body */}
      <path
        d="M24 22 C33 10 58 9 76 21 C78 22 78 23 76 24 C58 35 33 34 24 22 Z"
        fill={`url(#bf-body-${uid})`}
      />

      {/* Specular dorsal sheen & delicate watercolor stripes */}
      <path
        d="M35 17 C46 13 60 14 70 19"
        stroke={colors.stripe}
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.58"
      />
      <path
        d="M46 15 C44 20 44 25 46 29 M55 15 C53 20 53 25 55 29"
        stroke={colors.stripe}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.4"
      />

      {/* Pectoral fin */}
      <path
        d="M52 24 C47 29 44 33 49 33 C54 32 58 28 57 24 Z"
        fill={colors.fin}
        opacity="0.76"
      />

      {/* Crisp dark eye with tiny white catchlight */}
      <circle cx="67.5" cy="20.5" r="2.1" fill="#072138" />
      <circle cx="68.2" cy="19.8" r="0.75" fill="#ffffff" />
    </svg>
  );
}

interface EmergingBookFishSpec {
  id: string;
  startClass: string;
  sizeClass: string;
  flip: boolean;
  palette: "ocean" | "coral" | "aqua";
  swimX: number;
  swimY: number;
  rotate: number;
  delay: number;
}

const TOUCH_BOOK_FISH_PRESETS: EmergingBookFishSpec[][] = [
  [
    {
      id: "tf0-a",
      startClass: "top-[12%] right-[6%]",
      sizeClass: "h-7 w-13 sm:h-8 sm:w-16",
      flip: false,
      palette: "coral",
      swimX: 54,
      swimY: -34,
      rotate: -14,
      delay: 0.02,
    },
    {
      id: "tf0-b",
      startClass: "top-[48%] left-[4%]",
      sizeClass: "h-6 w-12 sm:h-7 sm:w-14",
      flip: true,
      palette: "aqua",
      swimX: -56,
      swimY: -18,
      rotate: 12,
      delay: 0.08,
    },
    {
      id: "tf0-c",
      startClass: "bottom-[14%] right-[12%]",
      sizeClass: "h-5 w-10 sm:h-6 sm:w-12",
      flip: false,
      palette: "ocean",
      swimX: 44,
      swimY: 22,
      rotate: 10,
      delay: 0.14,
    },
  ],
  [
    {
      id: "tf1-a",
      startClass: "top-[14%] left-[8%]",
      sizeClass: "h-7 w-13 sm:h-8 sm:w-16",
      flip: true,
      palette: "coral",
      swimX: -54,
      swimY: -30,
      rotate: 14,
      delay: 0.03,
    },
    {
      id: "tf1-b",
      startClass: "top-[42%] right-[4%]",
      sizeClass: "h-6 w-12 sm:h-7 sm:w-14",
      flip: false,
      palette: "ocean",
      swimX: 58,
      swimY: -16,
      rotate: -11,
      delay: 0.09,
    },
    {
      id: "tf1-c",
      startClass: "bottom-[16%] left-[12%]",
      sizeClass: "h-5 w-10 sm:h-6 sm:w-12",
      flip: true,
      palette: "aqua",
      swimX: -46,
      swimY: 20,
      rotate: -10,
      delay: 0.15,
    },
  ],
  [
    {
      id: "tf2-a",
      startClass: "top-[10%] left-[52%]",
      sizeClass: "h-7 w-13 sm:h-8 sm:w-16",
      flip: false,
      palette: "aqua",
      swimX: 42,
      swimY: -44,
      rotate: -18,
      delay: 0.02,
    },
    {
      id: "tf2-b",
      startClass: "top-[54%] left-[6%]",
      sizeClass: "h-6 w-12 sm:h-7 sm:w-14",
      flip: true,
      palette: "coral",
      swimX: -54,
      swimY: -12,
      rotate: 10,
      delay: 0.08,
    },
    {
      id: "tf2-c",
      startClass: "bottom-[12%] right-[8%]",
      sizeClass: "h-5 w-10 sm:h-6 sm:w-12",
      flip: false,
      palette: "ocean",
      swimX: 50,
      swimY: 18,
      rotate: 8,
      delay: 0.14,
    },
  ],
];

/**
 * V32 Book Sheltering Silhouettes + Interactive Emerging Watercolor Fish:
 * - Behind-book mist silhouettes peek subtly behind the closed book.
 * - On hover or touch (`fleeing`), 3 visible watercolor fish emerge from the
 *   book edges and swim outward with micro-bubbles, then tuck back smoothly.
 */
export const BookPerchedCritters = memo(function BookPerchedCritters({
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
  const emergingFish =
    TOUCH_BOOK_FISH_PRESETS[variantIndex % TOUCH_BOOK_FISH_PRESETS.length];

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
              ? { opacity: fleeing ? 0.18 : 0.72 }
              : fleeing
              ? {
                  x: c.escapeX,
                  y: c.escapeY,
                  rotate: c.escapeRotate,
                  scale: 0.84,
                  opacity: 0.35,
                }
              : {
                  x: 0,
                  y: 0,
                  rotate: 0,
                  scale: 1,
                  opacity: 0.72,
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

      {/* V32: Visible watercolor fish that emerge around the closed book on hover/touch */}
      {!reduce &&
        emergingFish.map((fish, idx) => (
          <motion.div
            key={`${fish.id}-${variantIndex}`}
            initial={false}
            animate={
              fleeing
                ? {
                    x: fish.swimX,
                    y: fish.swimY,
                    rotate: fish.rotate,
                    scale: 1,
                    opacity: 0.96,
                  }
                : {
                    x: 0,
                    y: 0,
                    rotate: 0,
                    scale: 0.52,
                    opacity: 0,
                  }
            }
            transition={
              fleeing
                ? {
                    duration: 0.42 + idx * 0.06,
                    delay: fish.delay,
                    ease: [0.16, 0.84, 0.24, 1],
                  }
                : {
                    duration: 0.46,
                    ease: [0.4, 0, 0.2, 1],
                  }
            }
            className={`absolute will-change-transform ${fish.startClass} ${fish.sizeClass}`}
          >
            <WatercolorBookFish
              uid={`touch-${variantIndex}-${fish.id}`}
              flip={fish.flip}
              palette={fish.palette}
            />
          </motion.div>
        ))}

      {/* Subtle hairline micro-bubbles released when book fish emerge */}
      {!reduce && fleeCount > 0 && (
        <AnimatePresence>
          {critters.map((c, idx) => (
            <motion.span
              key={`scb-${fleeCount}-${c.id}`}
              initial={{ opacity: 0.72, scale: 0.45, x: 0, y: 0 }}
              animate={{
                opacity: 0,
                scale: 1.25,
                x: c.escapeX * 0.34,
                y: -44 - idx * 10,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.95 + idx * 0.1, ease: "easeOut" }}
              style={{
                left: c.bubbleOrigin.left,
                top: c.bubbleOrigin.top,
              }}
              className="absolute h-2 w-2 rounded-full border border-white/80 bg-white/40"
            />
          ))}
        </AnimatePresence>
      )}
    </div>
  );
});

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

const OPEN_BOOK_FISH_SPECS = [
  {
    left: 52,
    top: 18,
    width: 72,
    height: 38,
    flip: false,
    palette: "coral" as const,
    xPath: [0, 96, 210, 290],
    yPath: [0, -48, -82, -104],
    rotate: [-18, -12, -6, -2],
    delay: 0.03,
    dur: 2.35,
  },
  {
    left: 44,
    top: 26,
    width: 64,
    height: 34,
    flip: true,
    palette: "aqua" as const,
    xPath: [0, -104, -220, -300],
    yPath: [0, -42, -74, -96],
    rotate: [16, 10, 4, 0],
    delay: 0.08,
    dur: 2.5,
  },
  {
    left: 62,
    top: 74,
    width: 58,
    height: 31,
    flip: false,
    palette: "ocean" as const,
    xPath: [0, 112, 224, 304],
    yPath: [0, 22, 6, -12],
    rotate: [10, 2, -6, -10],
    delay: 0.14,
    dur: 2.6,
  },
  {
    left: 36,
    top: 78,
    width: 52,
    height: 28,
    flip: true,
    palette: "coral" as const,
    xPath: [0, -96, -206, -278],
    yPath: [0, 20, 4, -14],
    rotate: [-10, -2, 6, 10],
    delay: 0.18,
    dur: 2.45,
  },
];

const FLIP_BOOK_FISH_SPECS = [
  {
    baseLeft: 56,
    top: 24,
    width: 56,
    height: 30,
    palette: "aqua" as const,
    sweep: 150,
    rise: 54,
    delay: 0.02,
    dur: 1.5,
  },
  {
    baseLeft: 50,
    top: 70,
    width: 48,
    height: 26,
    palette: "coral" as const,
    sweep: 128,
    rise: 38,
    delay: 0.09,
    dur: 1.45,
  },
];

function SingleBurstLayer({
  burst,
  onDone,
}: {
  burst: BubbleBurstEvent;
  onDone: (id: number) => void;
}) {
  useEffect(() => {
    const lifetime = burst.variant === "open" ? 3100 : 1850;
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
            className="absolute block rounded-full border border-white/80 bg-gradient-to-br from-white/70 via-[#cceefa]/38 to-[#4ab5cc]/20 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.85)] will-change-transform"
          />
        ))}
        {/* V32: Watercolor fish emerging from the book spine when opened */}
        {OPEN_BOOK_FISH_SPECS.map((f, i) => (
          <motion.div
            key={`${burst.id}-ofish-${i}`}
            initial={{ opacity: 0.25, scale: 0.6, x: 0, y: 0, rotate: f.rotate[0] }}
            animate={{
              opacity: [0.25, 1, 0.94, 0],
              scale: [0.6, 1.06, 0.96, 0.8],
              x: f.xPath,
              y: f.yPath,
              rotate: f.rotate,
            }}
            transition={{
              duration: f.dur,
              delay: f.delay,
              times: [0, 0.14, 0.8, 1],
              ease: [0.22, 0.61, 0.36, 1],
            }}
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              width: f.width,
              height: f.height,
            }}
            className="absolute will-change-transform"
          >
            <WatercolorBookFish
              uid={`open-${burst.id}-${i}`}
              flip={f.flip}
              palette={f.palette}
            />
          </motion.div>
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
            className="absolute block rounded-full border border-white/80 bg-gradient-to-br from-white/70 via-[#cceefa]/38 to-[#4ab5cc]/18 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.82)] will-change-transform"
          />
        );
      })}
      {/* V32: Pair of small watercolor fish gliding with the turned page */}
      {FLIP_BOOK_FISH_SPECS.map((f, i) => {
        const startLeft = dir === 1 ? f.baseLeft : 100 - f.baseLeft;
        const travelX = dir === 1 ? -f.sweep : f.sweep;
        const facingLeft = dir === 1;
        return (
          <motion.div
            key={`${burst.id}-ffish-${i}`}
            initial={{ opacity: 0.25, scale: 0.6, x: 0, y: 0 }}
            animate={{
              opacity: [0.25, 0.96, 0.88, 0],
              scale: [0.6, 1.02, 0.92, 0.8],
              x: [0, travelX * 0.35, travelX * 0.78, travelX],
              y: [0, -f.rise * 0.35, -f.rise * 0.78, -f.rise],
              rotate: facingLeft ? [12, 8, 3, 0] : [-12, -8, -3, 0],
            }}
            transition={{
              duration: f.dur,
              delay: f.delay,
              times: [0, 0.16, 0.8, 1],
              ease: [0.2, 0.65, 0.35, 1],
            }}
            style={{
              left: `${startLeft}%`,
              top: `${f.top}%`,
              width: f.width,
              height: f.height,
            }}
            className="absolute will-change-transform"
          >
            <WatercolorBookFish
              uid={`flip-${burst.id}-${i}`}
              flip={facingLeft}
              palette={f.palette}
            />
          </motion.div>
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
