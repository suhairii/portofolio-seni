"use client";

import { memo, useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
  type MotionValue,
} from "motion/react";
import {
  CaretLeft,
  CaretRight,
  MagnifyingGlassPlus,
  BookOpen,
  Sparkle,
} from "@phosphor-icons/react";
import {
  isExternalUnoptimizedUrl,
  type Artwork,
  type SlideAnimation,
} from "@/data/artworks";
import { getSlideMotionConfig } from "@/lib/animations";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";
import {
  BookCoverCoralAccents,
  BookOpenCornerAccents,
  BookBubbleBurst,
  BookSolarCausticsCanvas,
  type BubbleBurstEvent,
} from "@/components/sea/BookUnderwaterFX";

/**
 * Shared exact book stage heights so Focused Closed Book, Opening Cover,
 * Open Spread, and Closing Cover match pixel-for-pixel (0px height jump!).
 */
export const BOOK_STAGE_HEIGHT_CLASS = "h-[490px] sm:h-[560px] lg:h-[620px]";
export const BOOK_STAGE_COMPACT_HEIGHT_CLASS = "h-[380px] sm:h-[430px]";

interface PhysicalBookStageProps {
  chapterId: string;
  chapterTitle: string;
  sectionTitle?: string;
  coverImage?: string;
  coverRotation?: number;
  chapterDirection?: 1 | -1;
  /** Controlled smooth GPU 3D hardcover opening / closing transition */
  coverTransition?: "opening" | "closing" | null;
  onCoverTransitionComplete?: (phase: "opening" | "closing") => void;
  items: Artwork[];
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isDesktop: boolean;
  slideAnimation: SlideAnimation;
  swapDirection: 1 | -1;
  compact?: boolean;
  onTurnPage: (targetPage: number, dir: 1 | -1) => void;
  onInspect: (art: Artwork) => void;
}

interface FlipFlight {
  id: number;
  fromPage: number;
  toPage: number;
  direction: 1 | -1;
  isDragging: boolean;
}

interface ChapterSnapshot {
  chapterId: string;
  chapterTitle: string;
  coverImage?: string;
  coverRotation?: number;
  items: Artwork[];
}

interface ChapterSwapInfo {
  token: number;
  oldTitle: string;
  oldCount: number;
  oldCover?: string;
  oldCoverRotation?: number;
  newTitle: string;
  newCount: number;
  newCover?: string;
  newCoverRotation?: number;
  direction: 1 | -1;
}

type SwapPhase = "idle" | "closing" | "swapping" | "opening";

interface PointerDragState {
  id: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  vx: number;
  dragging: boolean;
  lockedScroll: boolean;
  direction: 1 | -1;
  flightId: number;
  fromPage: number;
  toPage: number;
}

/**
 * Supple, feather-light paper & hardcover easing: soft lift initiation,
 * buoyant air-cushioned sweep, and whisper-soft settle onto the stack.
 */
export const SUPPLE_PAPER_EASE: [number, number, number, number] = [
  0.22, 0.06, 0.14, 1,
];

/**
 * Smooth physical book-opening / closing bezier curve (slower, weighty linen hardcover).
 */
export const COVER_SWING_EASE: [number, number, number, number] = [
  0.25, 0.08, 0.18, 1,
];

/**
 * V37 Atmospheric Semi-Translucent Sea-Glass Hardcover Volume:
 * - Depth-adaptive translucent sea-glass (`backdrop-blur-[8px]`) with directional top-down underwater lighting
 *   (no 4-sided neon box glow, blends seamlessly into the ocean background!).
 * - Supports transparent PNG (no-bg) covers via `object-contain` + soft outer vignette fade,
 *   and full-bleed JPG/WebP covers via deeper dreamy radial vignette dissolve (`opacity-86 -> 100%` hover).
 * - Powered by real-time 60fps prismatic chromatic-dispersion `BookSolarCausticsCanvas`.
 */
export const EmbossedBookCover = memo(function EmbossedBookCover({
  sectionTitle,
  chapterTitle,
  coverImage,
  coverRotation,
  pageCount,
  variant = "large",
  hintText,
  compact = false,
  causticIndex = 0,
  tone = "light",
}: {
  sectionTitle?: string;
  chapterTitle: string;
  coverImage?: string;
  coverRotation?: number;
  pageCount: number;
  variant?: "mini" | "shelf" | "large";
  hintText?: string;
  compact?: boolean;
  causticIndex?: number;
  tone?: "light" | "deep";
}) {
  const deg = normalizeRotationDeg(coverRotation);
  const isRotated = deg !== 0;
  const isDeepTone = tone === "deep";
  const isPngCover = Boolean(coverImage && /\.png(\?|$)/i.test(coverImage));

  // V40: Even, luminous light sea-glass ocean-blue cover (no steep dark navy bottom gradient!)
  const coverBgClass = isDeepTone
    ? "bg-gradient-to-br from-[#5d95ae] via-[#5189a3] to-[#477e99]"
    : "bg-gradient-to-br from-[#679fb6] via-[#5a92ab] to-[#5087a1]";
  const spineBgClass = isDeepTone
    ? "bg-gradient-to-r from-[#4b819b] via-[#659cb5] to-[#487d97]"
    : "bg-gradient-to-r from-[#538aa4] via-[#71a7bf] to-[#4e849e]";

  if (variant === "mini") {
    return (
      <div
        className={`transform-gpu [contain:layout_style] relative flex h-full w-full overflow-hidden rounded-[6px] border border-[#c6f2ff]/42 text-[#f7fbfe] shadow-[0_0_16px_-4px_rgba(128,234,252,0.24),0_12px_24px_-12px_rgba(3,16,30,0.44),inset_0_1px_0_rgba(232,252,255,0.58)] ${coverBgClass}`}
      >
        <div
          aria-hidden="true"
          className={`w-2 shrink-0 border-r border-[#d4f6ff]/24 ${spineBgClass}`}
        />

        <div className="relative flex flex-1 flex-col items-center justify-between gap-1 px-2 py-2.5 text-center">
          <BookCoverCoralAccents variant="mini" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 rounded-[2px] border border-[#f2deb0]/38"
          />
          <span
            aria-hidden="true"
            className="book-ribbon-notch pointer-events-none absolute right-2.5 top-0 h-3 w-1.5 bg-gradient-to-b from-[#f59c42] to-[#df7c2b]"
          />

          <p className="relative z-10 line-clamp-2 pt-0.5 font-display text-[11px] font-medium leading-tight text-[#ffffff] drop-shadow-[0_1px_6px_rgba(8,40,62,0.34)] sm:text-xs">
            {chapterTitle}
          </p>

          <div className="relative flex min-h-0 w-full max-w-[82px] flex-1 items-center justify-center overflow-hidden">
            {coverImage ? (
              <div
                className={`${
                  isPngCover ? "book-cover-art-fade-png" : "book-cover-art-fade-mini"
                } relative ${
                  isRotated ? "aspect-square max-h-full w-full" : "h-full w-full"
                }`}
                style={isRotated ? getArtworkRotationStyle(deg) : undefined}
              >
                <Image
                  src={coverImage}
                  alt={chapterTitle}
                  fill
                  sizes="90px"
                  unoptimized={isExternalUnoptimizedUrl(coverImage)}
                  className={`pointer-events-none select-none opacity-92 ${
                    isPngCover ? "object-contain" : "object-cover object-[50%_40%]"
                  }`}
                />
              </div>
            ) : (
              <Sparkle size={14} weight="light" className="text-[#dff7ff]/75" />
            )}
          </div>

          <span className="relative z-10 font-mono text-[8px] uppercase tracking-[0.16em] text-[#e6f8ff]/90">
            {pageCount} {pageCount === 1 ? "PG" : "PGS"}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="book-stack-sea w-1 shrink-0 border-l border-[#2a5c76]/35"
        />
      </div>
    );
  }

  const isShelf = variant === "shelf";

  return (
    <div
      className={`group transform-gpu [contain:layout_style] relative flex h-full w-full overflow-hidden rounded-[9px] border border-[#cef4ff]/46 text-[#f7fbfe] shadow-[0_-4px_20px_-6px_rgba(168,242,255,0.28),0_22px_44px_-18px_rgba(4,22,38,0.46),inset_0_1px_0_rgba(244,253,255,0.74),inset_0_-1px_0_rgba(156,236,252,0.18)] ${coverBgClass}`}
    >
      {/* Sculpted light sea-glass linen spine ridge with pressed hinge groove */}
      <div
        aria-hidden="true"
        className={`relative shrink-0 border-r border-[#d4f6ff]/26 ${spineBgClass} ${
          isShelf ? "w-3.5 sm:w-4.5" : "w-4 sm:w-6"
        }`}
      >
        <span className="absolute inset-y-0 right-1 w-px bg-[#285a74]/35" />
      </div>

      {/* Even Luminous Light Sea-Glass Ocean-Blue Cover Face */}
      <div
        className={`relative flex min-h-0 flex-1 flex-col items-center justify-between text-center ${
          isShelf
            ? "gap-1.5 px-4 py-4 sm:px-5 sm:py-5"
            : compact
            ? "gap-1.5 px-5 py-4 sm:px-6 sm:py-5"
            : "gap-2 px-6 py-5 sm:px-8 sm:py-6"
        }`}
      >
        <BookCoverCoralAccents variant={variant} />
        <BookSolarCausticsCanvas causticIndex={causticIndex} />

        {/* Warm champagne-gold double filigree frame */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 rounded-[3px] border border-[#f2deb0]/44 ${
            isShelf ? "inset-2.5 sm:inset-3.5" : "inset-3.5 sm:inset-5"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 rounded-[2px] border border-[#eefaff]/20 ${
            isShelf ? "inset-3.5 sm:inset-4.5" : "inset-5 sm:inset-7"
          }`}
        />

        {/* Notched V-tail amber-orange silk bookmark ribbon */}
        <span
          aria-hidden="true"
          className={`book-ribbon-notch pointer-events-none absolute top-0 z-30 bg-gradient-to-b from-[#f59c42] to-[#df7c2b] shadow-sm ${
            isShelf
              ? "right-5 h-6 w-3 sm:right-6 sm:h-7 sm:w-3.5"
              : "right-6 h-7 w-3.5 sm:right-9 sm:h-8 sm:w-4"
          }`}
        />

        {/* Top: Section Eyebrow -> Book Chapter Title */}
        <div className="relative z-30 w-full shrink-0 px-2 pt-1">
          <span className="block font-mono text-[9px] uppercase tracking-[0.26em] text-[#effbff] drop-shadow-[0_1px_5px_rgba(9,42,64,0.52)] sm:text-[10px]">
            {sectionTitle || "Exhibition Folio"}
          </span>
          <p
            className={`mt-1.5 font-display font-medium tracking-tight text-[#ffffff] drop-shadow-[0_1px_10px_rgba(9,42,64,0.42)] ${
              isShelf
                ? "typo-book-cover-shelf"
                : compact
                ? "text-2xl sm:text-3xl"
                : "typo-book-title"
            }`}
          >
            {chapterTitle}
          </p>
          <div className="mx-auto mt-2 h-px w-10 bg-[#f5ddb0]/58" />
        </div>

        {/* Center: Tall Rectangular Soft-Faded Cover Artwork (Expands full height between title divider and page count) */}
        <div
          className={`relative z-10 flex min-h-0 w-full flex-1 items-center justify-center ${
            isShelf ? "px-1 py-0" : "px-1.5 py-0"
          }`}
        >
          {/* Subtle rectangular ambient mist behind artwork (matches rectangular fade, zero oval spotlight!) */}
          <div
            aria-hidden="true"
            className="book-cover-art-fade pointer-events-none absolute inset-x-3 inset-y-1 bg-[#e2f9ff]/12"
          />
          <div
            className={`relative flex h-full w-full items-center justify-center ${
              isShelf
                ? "max-w-[260px]"
                : compact
                ? "max-w-[245px]"
                : "max-w-[360px]"
            }`}
          >
            {coverImage ? (
              <div
                className={`${
                  isPngCover ? "book-cover-art-fade-png" : "book-cover-art-fade"
                } relative flex h-full w-full items-center justify-center overflow-hidden`}
              >
                <div
                  className={
                    isRotated
                      ? "relative aspect-square max-h-full w-full"
                      : "relative h-full w-full"
                  }
                  style={isRotated ? getArtworkRotationStyle(deg) : undefined}
                >
                  <Image
                    src={coverImage}
                    alt={chapterTitle}
                    fill
                    draggable={false}
                    sizes={
                      isShelf
                        ? "(max-width: 640px) 70vw, 280px"
                        : "(max-width: 640px) 84vw, 380px"
                    }
                    unoptimized={isExternalUnoptimizedUrl(coverImage)}
                    className={`pointer-events-none select-none transition-all duration-500 ease-out group-hover:scale-[1.04] group-hover:opacity-100 will-change-transform ${
                      isPngCover
                        ? "object-contain opacity-[0.95]"
                        : "object-cover object-[50%_40%] opacity-[0.90]"
                    }`}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 text-[#e2f7ff]/70">
                <BookOpen size={24} weight="light" />
                <span className="font-mono text-[9px] uppercase tracking-widest">
                  Folio
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom: Page Count & Translucent Frosted Aqua CTA Pill */}
        <div
          className={`relative z-30 flex shrink-0 flex-col items-center justify-start gap-2 pb-0.5 ${
            !isShelf && !compact ? "min-h-[54px]" : ""
          }`}
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#e6f8ff]/92 sm:text-[10px]">
            {pageCount} {pageCount === 1 ? "PAGE" : "PAGES"}
          </span>
          {hintText && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6f7ff]/62 bg-[#2c6984]/48 px-4 py-1 text-[11px] font-medium tracking-wide text-[#ffffff] shadow-[0_4px_14px_-4px_rgba(7,38,58,0.36),inset_0_1px_0_rgba(255,255,255,0.48)] backdrop-blur-xs transition-all duration-300 group-hover:border-white/90 group-hover:bg-[#3a84a3]/78">
              <BookOpen size={13} weight="light" />
              <span>{hintText}</span>
            </span>
          )}
        </div>
      </div>

      {/* Light ocean mist-ivory page-block edge */}
      <div
        aria-hidden="true"
        className={`book-stack-sea shrink-0 border-l border-[#2a5c76]/35 ${
          isShelf ? "w-1.5 sm:w-2" : "w-2 sm:w-2.5"
        }`}
      />
    </div>
  );
});

/**
 * Pure blank archival cotton facing page (zero text or clutter).
 */
export function BlankCottonPage({
  side = "right",
  isTurningLeaf = false,
}: {
  side?: "left" | "right";
  isTurningLeaf?: boolean;
}) {
  return (
    <div className="book-paper-surface isolate relative h-full w-full overflow-hidden bg-[#f9f7f2]">
      {side === "right" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-11"
          style={{
            background:
              "linear-gradient(90deg, rgba(12,38,34,0.20) 0%, rgba(255,255,255,0.24) 18%, rgba(12,38,34,0.04) 44%, transparent 100%)",
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12"
          style={{
            background:
              "linear-gradient(270deg, rgba(12,38,34,0.22) 0%, rgba(12,38,34,0.07) 36%, transparent 100%)",
          }}
        />
      )}
      {!isTurningLeaf && (
        <div
          aria-hidden="true"
          className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.045] mix-blend-multiply"
        />
      )}
    </div>
  );
}

/**
 * Chained Flexible 3D Cotton Paper Leaf (Anti-Glitter GPU Edition):
 * - Desktop (`segments = 3`): 3 nested GPU-hinged strips bending smoothly.
 * - Mobile (`segments = 2`): exact 50% + 50% (`w-[200%]`) supple curl.
 */
export function FlexiblePaperLeaf({
  flipAngle,
  flipDir,
  maxAngle,
  anchorLeft,
  totalWidthClass,
  segments = 3,
  flexIntensity = 1,
  frontFace,
  backFace,
}: {
  flipAngle: MotionValue<number>;
  flipDir: MotionValue<number>;
  maxAngle: number;
  anchorLeft: string;
  totalWidthClass: string;
  segments?: 2 | 3;
  flexIntensity?: number;
  frontFace: ReactNode;
  backFace: ReactNode;
}) {
  const seg2Curl = useTransform([flipAngle, flipDir], (vals) => {
    const angle = Number(vals[0]);
    const dir = Number(vals[1]);
    const p = Math.max(0, Math.min(1, Math.abs(angle / maxAngle)));
    const bell = Math.pow(Math.sin(p * Math.PI), 0.85);
    const amp = segments === 2 ? 22 : 19;
    return dir * amp * flexIntensity * bell;
  });

  const seg3Curl = useTransform([flipAngle, flipDir], (vals) => {
    const angle = Number(vals[0]);
    const dir = Number(vals[1]);
    const p = Math.max(0, Math.min(1, Math.abs(angle / maxAngle)));
    const bell = Math.pow(Math.sin(p * Math.PI), 0.82);
    return dir * 17 * flexIntensity * bell;
  });

  const frontCrestOpacity = useTransform(
    flipAngle,
    [-92, -55, -18, 0],
    [0.38, 0.22, 0.07, 0]
  );
  const backCrestOpacity = useTransform(
    flipAngle,
    [maxAngle, maxAngle + 18, maxAngle + 55, -90],
    [0, 0.07, 0.22, 0.38]
  );

  if (segments === 2) {
    return (
      <motion.div
        style={{
          left: anchorLeft,
          rotateY: flipAngle,
          transformOrigin: "0% 50%",
          transformStyle: "preserve-3d",
        }}
        className={`pointer-events-none absolute inset-y-0 z-30 will-change-transform ${totalWidthClass}`}
      >
        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "translateZ(2px)",
          }}
          className="isolate absolute inset-0 overflow-hidden bg-[#f9f7f2] shadow-[0_8px_24px_rgba(8,32,28,0.18)]"
        >
          <div className="absolute inset-y-0 left-0 w-[200%]">{frontFace}</div>
          <motion.div
            aria-hidden="true"
            style={{
              opacity: frontCrestOpacity,
              background:
                "linear-gradient(90deg, rgba(10,30,48,0.28) 0%, rgba(10,30,48,0.06) 65%, rgba(255,253,246,0.16) 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>

        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg) translateZ(2px)",
          }}
          className="isolate absolute inset-0 overflow-hidden bg-[#f9f7f2] shadow-[0_8px_24px_rgba(8,32,28,0.18)]"
        >
          <div className="absolute inset-y-0 -left-[100%] w-[200%]">
            {backFace}
          </div>
          <motion.div
            aria-hidden="true"
            style={{
              opacity: backCrestOpacity,
              background:
                "linear-gradient(270deg, rgba(10,30,48,0.28) 0%, rgba(10,30,48,0.06) 65%, rgba(255,253,246,0.16) 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>

        <motion.div
          style={{
            left: "calc(100% - 1px)",
            rotateY: seg2Curl,
            transformOrigin: "0% 50%",
            transformStyle: "preserve-3d",
          }}
          className="absolute inset-y-0 w-full will-change-transform"
        >
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(2px)",
            }}
            className="isolate absolute inset-0 overflow-hidden border-r border-[#dfd8c9] bg-[#f9f7f2] shadow-[10px_6px_26px_rgba(8,32,28,0.22)]"
          >
            <div className="absolute inset-y-0 -left-[100%] w-[200%]">
              {frontFace}
            </div>
            <motion.div
              aria-hidden="true"
              style={{
                opacity: frontCrestOpacity,
                background:
                  "linear-gradient(90deg, rgba(255,253,246,0.20) 0%, rgba(10,30,48,0.22) 82%, rgba(255,253,246,0.18) 100%)",
              }}
              className="pointer-events-none absolute inset-0 z-30"
            />
          </div>

          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(2px)",
            }}
            className="isolate absolute inset-0 overflow-hidden border-l border-[#dfd8c9] bg-[#f9f7f2] shadow-[-10px_6px_26px_rgba(8,32,28,0.22)]"
          >
            <div className="absolute inset-y-0 left-0 w-[200%]">{backFace}</div>
            <motion.div
              aria-hidden="true"
              style={{
                opacity: backCrestOpacity,
                background:
                  "linear-gradient(270deg, rgba(255,253,246,0.20) 0%, rgba(10,30,48,0.22) 82%, rgba(255,253,246,0.18) 100%)",
              }}
              className="pointer-events-none absolute inset-0 z-30"
            />
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      style={{
        left: anchorLeft,
        rotateY: flipAngle,
        transformOrigin: "0% 50%",
        transformStyle: "preserve-3d",
      }}
      className={`pointer-events-none absolute inset-y-0 z-30 will-change-transform ${totalWidthClass}`}
    >
      <div
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          transform: "translateZ(2px)",
        }}
        className="isolate absolute inset-0 overflow-hidden bg-[#f9f7f2] shadow-[0_8px_28px_rgba(8,32,28,0.18)]"
      >
        <div className="absolute inset-y-0 left-0 w-[300%]">{frontFace}</div>
        <motion.div
          aria-hidden="true"
          style={{
            opacity: frontCrestOpacity,
            background:
              "linear-gradient(90deg, rgba(10,30,48,0.32) 0%, rgba(10,30,48,0.08) 70%, rgba(255,253,246,0.16) 100%)",
          }}
          className="pointer-events-none absolute inset-0 z-30"
        />
      </div>

      <div
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          transform: "rotateY(180deg) translateZ(2px)",
        }}
        className="isolate absolute inset-0 overflow-hidden bg-[#f9f7f2] shadow-[0_8px_28px_rgba(8,32,28,0.18)]"
      >
        <div className="absolute inset-y-0 -left-[200%] w-[300%]">{backFace}</div>
        <motion.div
          aria-hidden="true"
          style={{
            opacity: backCrestOpacity,
            background:
              "linear-gradient(270deg, rgba(10,30,48,0.32) 0%, rgba(10,30,48,0.08) 70%, rgba(255,253,246,0.16) 100%)",
          }}
          className="pointer-events-none absolute inset-0 z-30"
        />
      </div>

      <motion.div
        style={{
          left: "calc(100% - 1px)",
          rotateY: seg2Curl,
          transformOrigin: "0% 50%",
          transformStyle: "preserve-3d",
        }}
        className="absolute inset-y-0 w-full will-change-transform"
      >
        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "translateZ(2px)",
          }}
          className="isolate absolute inset-0 overflow-hidden bg-[#f9f7f2]"
        >
          <div className="absolute inset-y-0 -left-[100%] w-[300%]">
            {frontFace}
          </div>
          <motion.div
            aria-hidden="true"
            style={{
              opacity: frontCrestOpacity,
              background:
                "linear-gradient(90deg, rgba(255,253,246,0.26) 0%, rgba(255,253,246,0.16) 45%, rgba(10,30,48,0.14) 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>

        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg) translateZ(2px)",
          }}
          className="isolate absolute inset-0 overflow-hidden bg-[#f9f7f2]"
        >
          <div className="absolute inset-y-0 -left-[100%] w-[300%]">
            {backFace}
          </div>
          <motion.div
            aria-hidden="true"
            style={{
              opacity: backCrestOpacity,
              background:
                "linear-gradient(270deg, rgba(255,253,246,0.24) 0%, rgba(255,253,246,0.14) 45%, rgba(10,30,48,0.14) 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>

        <motion.div
          style={{
            left: "calc(100% - 1px)",
            rotateY: seg3Curl,
            transformOrigin: "0% 50%",
            transformStyle: "preserve-3d",
          }}
          className="absolute inset-y-0 w-full will-change-transform"
        >
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "translateZ(2px)",
            }}
            className="isolate absolute inset-0 overflow-hidden border-r border-[#dfd8c9] bg-[#f9f7f2] shadow-[8px_6px_26px_rgba(8,32,28,0.22)]"
          >
            <div className="absolute inset-y-0 -left-[200%] w-[300%]">
              {frontFace}
            </div>
            <motion.div
              aria-hidden="true"
              style={{
                opacity: frontCrestOpacity,
                background:
                  "linear-gradient(90deg, rgba(10,30,48,0.14) 0%, rgba(10,30,48,0.22) 78%, rgba(255,253,246,0.20) 100%)",
              }}
              className="pointer-events-none absolute inset-0 z-30"
            />
          </div>

          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(2px)",
            }}
            className="isolate absolute inset-0 overflow-hidden border-l border-[#dfd8c9] bg-[#f9f7f2] shadow-[-8px_6px_26px_rgba(8,32,28,0.22)]"
          >
            <div className="absolute inset-y-0 left-0 w-[300%]">
              {backFace}
            </div>
            <motion.div
              aria-hidden="true"
              style={{
                opacity: backCrestOpacity,
                background:
                  "linear-gradient(270deg, rgba(10,30,48,0.14) 0%, rgba(10,30,48,0.22) 78%, rgba(255,253,246,0.20) 100%)",
              }}
              className="pointer-events-none absolute inset-0 z-30"
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Single physical cotton-paper book page sized via `h-full` + `min-h-0 flex-1`
 * so EVERY page & spread has identical pixel height (0px jump during cover open/close).
 */
function PrintedPaperPage({
  art,
  pageNumber,
  side,
  compact = false,
  interactive = true,
  isTurningLeaf = false,
  onInspect,
}: {
  art?: Artwork;
  pageNumber: number;
  side: "left" | "right" | "single";
  compact?: boolean;
  interactive?: boolean;
  isTurningLeaf?: boolean;
  onInspect: (art: Artwork) => void;
}) {
  if (!art) {
    return (
      <BlankCottonPage
        side={side === "left" ? "left" : "right"}
        isTurningLeaf={isTurningLeaf}
      />
    );
  }

  const rotationDeg = normalizeRotationDeg(art.rotation);
  const rotationStyle = getArtworkRotationStyle(rotationDeg);
  const isRotated = rotationDeg !== 0;

  return (
    <div
      className={`book-paper-surface isolate relative flex h-full w-full flex-col justify-between bg-[#f9f7f2] ${
        compact
          ? "px-4 py-3.5 sm:px-5 sm:py-4"
          : "px-5 py-5 sm:px-7 sm:py-6 lg:px-10 lg:py-7"
      } ${
        side === "left"
          ? compact
            ? "md:pr-6"
            : "md:pr-9 lg:pr-11"
          : side === "right"
          ? compact
            ? "md:pl-6"
            : "md:pl-9 lg:pl-11"
          : "pl-6 pr-5"
      }`}
    >
      {side === "left" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-12"
          style={{
            background:
              "linear-gradient(270deg, rgba(12,38,34,0.22) 0%, rgba(12,38,34,0.07) 36%, transparent 100%)",
          }}
        />
      )}
      {(side === "right" || side === "single") && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-11"
          style={{
            background:
              "linear-gradient(90deg, rgba(12,38,34,0.20) 0%, rgba(255,255,255,0.24) 16%, rgba(12,38,34,0.04) 44%, transparent 100%)",
          }}
        />
      )}

      <div
        className={`relative z-10 flex shrink-0 items-center text-[11px] font-mono tracking-[0.18em] text-[#5c7872] ${
          side === "right" ? "justify-end" : "justify-start"
        }`}
      >
        <span>PAGE {String(pageNumber).padStart(2, "0")}</span>
      </div>

      {/* Exact-height flex artwork frame (never overflows or shifts book height!) */}
      <div
        className={`relative flex min-h-0 flex-1 items-center justify-center ${
          compact ? "my-2.5" : "my-3.5 sm:my-4"
        }`}
      >
        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onInspect(art)}
          aria-label={`Inspect ${art.title} in full Lightbox`}
          className="group relative flex h-full w-full items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6e85]"
        >
          <div
            className={`relative ${
              isRotated ? "aspect-square max-h-full w-full" : "h-full w-full"
            }`}
            style={isRotated ? rotationStyle : undefined}
          >
            <Image
              src={art.image}
              alt={art.title}
              fill
              draggable={false}
              sizes="(max-width: 768px) 86vw, 40vw"
              unoptimized={isExternalUnoptimizedUrl(art.image)}
              className="pointer-events-none select-none object-contain mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.018]"
            />
          </div>
          {interactive && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 right-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#143c35]/72 text-[#f9f7f2] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            >
              <MagnifyingGlassPlus size={14} weight="light" />
            </span>
          )}
        </button>
      </div>

      <div className="relative z-10 flex shrink-0 items-end justify-between gap-3 border-t border-[#15312c]/10 pt-2.5">
        <div className="min-w-0">
          {interactive ? (
            <button
              type="button"
              data-book-control="true"
              onClick={() => onInspect(art)}
              className={`block max-w-full cursor-pointer truncate text-left font-display font-medium text-[#15312c] transition-colors hover:text-[#0e6e85] ${
                compact ? "text-base sm:text-lg" : "typo-art-title"
              }`}
            >
              {art.title}
            </button>
          ) : (
            <p
              className={`truncate font-display font-medium text-[#15312c] ${
                compact ? "text-base sm:text-lg" : "typo-art-title"
              }`}
            >
              {art.title}
            </p>
          )}
          <p
            className={`mt-0.5 truncate text-[#4b6e66] ${
              compact ? "text-[11px]" : "typo-art-meta"
            }`}
          >
            {art.medium}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pb-0.5">
          {art.palette.map((hex, i) => (
            <span
              key={`${hex}-${i}`}
              className="h-2.5 w-2.5 rounded-full border border-[#15312c]/15"
              style={{ backgroundColor: hex }}
              title={hex}
            />
          ))}
        </div>
      </div>

      {!isTurningLeaf && (
        <div
          aria-hidden="true"
          className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.045] mix-blend-multiply"
        />
      )}
    </div>
  );
}

function CottonPaperReverse() {
  return (
    <div className="book-paper-surface isolate relative h-full w-full overflow-hidden bg-[#f9f7f2]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(270deg, rgba(16,44,39,0.22) 0%, rgba(235,230,219,0.52) 38%, rgba(249,247,242,0.96) 100%)",
        }}
      />
    </div>
  );
}

/**
 * Physical 3D Exhibition Book Engine (V19 - Zero-Jump Continuous GPU Motion):
 * - Opening & closing hardcovers are driven by an exact GPU `MotionValue`
 *   (`coverProgress`: 0 = closed centered volume, 1 = open full 2-page spread)
 *   firing `onComplete` on the EXACT rendered frame (ZERO `setTimeout` snap!).
 * - Pixel-exact shared height (`BOOK_STAGE_HEIGHT_CLASS`) matches the closed
 *   focused volume 1:1 so there is zero width/height/position jump on handoff.
 */
export function PhysicalBookStage({
  chapterId,
  chapterTitle,
  sectionTitle,
  coverImage,
  coverRotation,
  chapterDirection = 1,
  coverTransition = null,
  onCoverTransitionComplete,
  items,
  currentPage,
  totalPages,
  pageSize,
  isDesktop,
  slideAnimation,
  swapDirection,
  compact = false,
  onTurnPage,
  onInspect,
}: PhysicalBookStageProps) {
  const reduce = useReducedMotion();

  const [displayedChapter, setDisplayedChapter] = useState<ChapterSnapshot>({
    chapterId,
    chapterTitle,
    coverImage,
    coverRotation,
    items,
  });
  const [swapPhase, setSwapPhase] = useState<SwapPhase>("idle");
  const [swapInfo, setSwapInfo] = useState<ChapterSwapInfo | null>(null);

  const [committedPage, setCommittedPage] = useState(currentPage);
  const [flipFlight, setFlipFlight] = useState<FlipFlight | null>(null);
  const [bubbleBursts, setBubbleBursts] = useState<BubbleBurstEvent[]>([]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const bubbleCounterRef = useRef(0);
  const flightCounterRef = useRef(0);

  const emitBubbleBurst = useCallback(
    (variant: "open" | "flip", dir?: 1 | -1) => {
      if (reduce) return;
      bubbleCounterRef.current += 1;
      const id = bubbleCounterRef.current;
      setBubbleBursts((prev) => [...prev.slice(-3), { id, variant, dir }]);
    },
    [reduce]
  );

  const removeBubbleBurst = useCallback((id: number) => {
    setBubbleBursts((prev) => prev.filter((b) => b.id !== id));
  }, []);
  const activeFlightIdRef = useRef(0);
  const coverRunIdRef = useRef(0);
  const swapTokenRef = useRef(0);
  const swapTimersRef = useRef<number[]>([]);
  const liveCommittedRef = useRef(currentPage);
  const flipFlightRef = useRef<FlipFlight | null>(null);
  const animControlRef = useRef<ReturnType<typeof animate> | null>(null);
  const coverAnimRef = useRef<ReturnType<typeof animate> | null>(null);
  const pointerDragRef = useRef<PointerDragState | null>(null);
  const suppressClickUntilRef = useRef(0);
  const prevPageSizeRef = useRef(pageSize);
  const displayedChapterRef = useRef<ChapterSnapshot>(displayedChapter);
  const onCoverDoneRef = useRef(onCoverTransitionComplete);

  const heightClass = compact
    ? BOOK_STAGE_COMPACT_HEIGHT_CLASS
    : BOOK_STAGE_HEIGHT_CLASS;
  const maxAngle = isDesktop ? -180 : -168;
  const isSheetSlide = slideAnimation === "book-sheet";
  const usesHingedPaper =
    !reduce &&
    (slideAnimation === "book-turn" || slideAnimation === "book-fold");
  const usesTruePaperFlip = !reduce && (usesHingedPaper || isSheetSlide);
  const flexIntensity = slideAnimation === "book-fold" ? 1.22 : 1.0;

  // === GPU MOTION VALUES FOR CONTINUOUS HARDCOVER OPEN / CLOSE (0 = closed, 1 = open) ===
  const coverProgress = useMotionValue(coverTransition === "opening" ? 0 : 1);
  const desktopShiftX = useTransform(coverProgress, [0, 1], ["-25%", "0%"]);
  const desktopCoverRotateY = useTransform(coverProgress, [0, 1], [180, 0]);
  const desktopRightShadow = useTransform(
    coverProgress,
    [0, 0.45, 1],
    [0.54, 0.28, 0]
  );
  const desktopRibbonOpacity = useTransform(coverProgress, [0.55, 1], [0, 1]);
  const mobileCoverRotateY = useTransform(coverProgress, [0, 1], [0, -165]);
  const mobileCoverOpacity = useTransform(
    coverProgress,
    [0, 0.82, 1],
    [1, 1, 0]
  );
  const mobileUnderShadow = useTransform(
    coverProgress,
    [0, 0.55, 1],
    [0.48, 0.22, 0]
  );

  // === GPU MOTION VALUES FOR INTRA-BOOK PAGE TURNS ===
  const flipAngle = useMotionValue(0);
  const flipDirVal = useMotionValue(1);
  const sheetProgress = useMotionValue(0);

  const leftUnderlayShadowOpacity = useTransform(
    flipAngle,
    [-180, -135, -90, 0],
    [0.5, 0.32, 0, 0]
  );
  const rightUnderlayShadowOpacity = useTransform(
    flipAngle,
    [-180, -90, -45, 0],
    [0, 0, 0.32, 0.5]
  );
  const mobileUnderlayShadowOpacity = useTransform(
    flipAngle,
    [-168, -95, -35, 0],
    [0, 0.12, 0.34, 0.48]
  );

  const sheetX = useTransform(sheetProgress, [0, 1], ["0%", "-105%"]);
  const sheetY = useTransform(sheetProgress, [0, 1], [0, -14]);
  const sheetRotateZ = useTransform(sheetProgress, [0, 1], [0, -2.2]);
  const sheetUnderlayShadow = useTransform(
    sheetProgress,
    [0, 0.65, 1],
    [0.42, 0.18, 0]
  );

  useEffect(() => {
    flipFlightRef.current = flipFlight;
  }, [flipFlight]);

  useEffect(() => {
    displayedChapterRef.current = displayedChapter;
  }, [displayedChapter]);

  useEffect(() => {
    onCoverDoneRef.current = onCoverTransitionComplete;
  }, [onCoverTransitionComplete]);

  const clearSwapTimers = () => {
    swapTimersRef.current.forEach((t) => window.clearTimeout(t));
    swapTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      animControlRef.current?.stop();
      coverAnimRef.current?.stop();
      clearSwapTimers();
    };
  }, []);

  // Controlled GPU-exact 3D cover opening / closing driven by Shelf controller
  useEffect(() => {
    coverAnimRef.current?.stop();

    if (!coverTransition) {
      coverProgress.set(1);
      return;
    }

    animControlRef.current?.stop();
    activeFlightIdRef.current += 1;
    setFlipFlight(null);
    clearSwapTimers();
    setSwapPhase("idle");
    setSwapInfo(null);

    if (coverTransition === "opening") {
      liveCommittedRef.current = currentPage;
      setCommittedPage(currentPage);
      setDisplayedChapter({
        chapterId,
        chapterTitle,
        coverImage,
        coverRotation,
        items,
      });
      emitBubbleBurst("open");
    }

    coverRunIdRef.current += 1;
    const runId = coverRunIdRef.current;

    if (reduce) {
      coverProgress.set(coverTransition === "opening" ? 1 : 0);
      const raf = window.requestAnimationFrame(() => {
        if (coverRunIdRef.current === runId) {
          onCoverDoneRef.current?.(coverTransition);
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const startVal = coverTransition === "opening" ? 0 : 1;
    const endVal = coverTransition === "opening" ? 1 : 0;
    const duration = coverTransition === "opening" ? 0.78 : 0.66;

    coverProgress.set(startVal);
    coverAnimRef.current = animate(coverProgress, endVal, {
      duration,
      ease: COVER_SWING_EASE,
      onComplete: () => {
        if (coverRunIdRef.current !== runId) return;
        onCoverDoneRef.current?.(coverTransition);
      },
    });

    return () => {
      coverAnimRef.current?.stop();
    };
  }, [
    coverTransition,
    reduce,
    chapterId,
    chapterTitle,
    coverImage,
    coverRotation,
    items,
    currentPage,
    coverProgress,
    emitBubbleBurst,
  ]);

  // Automatic 3-Phase Close -> Slide -> Open when used standalone (Studio preview)
  useEffect(() => {
    const prevSnap = displayedChapterRef.current;

    if (prevSnap.chapterId === chapterId) {
      setDisplayedChapter({
        chapterId,
        chapterTitle,
        coverImage,
        coverRotation,
        items,
      });
      return;
    }

    if (coverTransition) {
      setDisplayedChapter({
        chapterId,
        chapterTitle,
        coverImage,
        coverRotation,
        items,
      });
      return;
    }

    animControlRef.current?.stop();
    coverAnimRef.current?.stop();
    activeFlightIdRef.current += 1;
    setFlipFlight(null);
    clearSwapTimers();

    if (reduce) {
      liveCommittedRef.current = currentPage;
      setCommittedPage(currentPage);
      setDisplayedChapter({
        chapterId,
        chapterTitle,
        coverImage,
        coverRotation,
        items,
      });
      setSwapPhase("idle");
      setSwapInfo(null);
      return;
    }

    swapTokenRef.current += 1;
    const token = swapTokenRef.current;

    setSwapInfo({
      token,
      oldTitle: prevSnap.chapterTitle,
      oldCount: prevSnap.items.length,
      oldCover: prevSnap.coverImage || prevSnap.items[0]?.image,
      oldCoverRotation: prevSnap.coverRotation ?? prevSnap.items[0]?.rotation,
      newTitle: chapterTitle,
      newCount: items.length,
      newCover: coverImage || items[0]?.image,
      newCoverRotation: coverRotation ?? items[0]?.rotation,
      direction: chapterDirection,
    });
    setSwapPhase("closing");
    coverProgress.set(1);

    coverAnimRef.current = animate(coverProgress, 0, {
      duration: 0.56,
      ease: COVER_SWING_EASE,
      onComplete: () => {
        if (swapTokenRef.current !== token) return;
        liveCommittedRef.current = 0;
        setCommittedPage(0);
        setDisplayedChapter({
          chapterId,
          chapterTitle,
          coverImage,
          coverRotation,
          items,
        });
        setSwapPhase("swapping");

        const tOpen = window.setTimeout(() => {
          if (swapTokenRef.current !== token) return;
          setSwapPhase("opening");
          coverProgress.set(0);
          coverAnimRef.current = animate(coverProgress, 1, {
            duration: 0.66,
            ease: COVER_SWING_EASE,
            onComplete: () => {
              if (swapTokenRef.current !== token) return;
              setSwapPhase("idle");
              setSwapInfo(null);
            },
          });
        }, 480);

        swapTimersRef.current = [tOpen];
      },
    });
  }, [
    chapterId,
    chapterTitle,
    coverImage,
    coverRotation,
    items,
    chapterDirection,
    coverTransition,
    reduce,
    currentPage,
    coverProgress,
  ]);

  const safeInspect = (art: Artwork) => {
    if (performance.now() < suppressClickUntilRef.current) return;
    onInspect(art);
  };

  // Trigger programmatic supple 3D page turn within the active chapter
  useEffect(() => {
    if (prevPageSizeRef.current !== pageSize) {
      prevPageSizeRef.current = pageSize;
      animControlRef.current?.stop();
      activeFlightIdRef.current += 1;
      liveCommittedRef.current = currentPage;
      setCommittedPage(currentPage);
      setFlipFlight(null);
      flipAngle.set(0);
      sheetProgress.set(0);
      return;
    }

    if (
      coverTransition ||
      swapPhase !== "idle" ||
      displayedChapterRef.current.chapterId !== chapterId
    ) {
      return;
    }

    if (currentPage === liveCommittedRef.current) return;

    if (!usesTruePaperFlip) {
      liveCommittedRef.current = currentPage;
      setCommittedPage(currentPage);
      setFlipFlight(null);
      emitBubbleBurst("flip", swapDirection);
      return;
    }

    animControlRef.current?.stop();
    const existing = flipFlightRef.current;
    const fromPage =
      existing && existing.toPage !== currentPage
        ? existing.toPage
        : liveCommittedRef.current;

    if (fromPage === currentPage) {
      liveCommittedRef.current = currentPage;
      setCommittedPage(currentPage);
      setFlipFlight(null);
      return;
    }

    const dir: 1 | -1 = swapDirection;
    flightCounterRef.current += 1;
    const id = flightCounterRef.current;
    activeFlightIdRef.current = id;
    flipDirVal.set(dir);
    emitBubbleBurst("flip", dir);

    setFlipFlight({
      id,
      fromPage,
      toPage: currentPage,
      direction: dir,
      isDragging: false,
    });

    if (isSheetSlide) {
      sheetProgress.set(dir === 1 ? 0 : 1);
      animControlRef.current = animate(sheetProgress, dir === 1 ? 1 : 0, {
        duration: 0.72,
        ease: SUPPLE_PAPER_EASE,
        onComplete: () => {
          if (activeFlightIdRef.current !== id) return;
          liveCommittedRef.current = currentPage;
          setCommittedPage(currentPage);
          setFlipFlight(null);
        },
      });
    } else {
      const startAngle = dir === 1 ? 0 : maxAngle;
      const targetAngle = dir === 1 ? maxAngle : 0;
      const duration = slideAnimation === "book-fold" ? 0.86 : 0.96;
      flipAngle.set(startAngle);
      animControlRef.current = animate(flipAngle, targetAngle, {
        duration,
        ease: SUPPLE_PAPER_EASE,
        onComplete: () => {
          if (activeFlightIdRef.current !== id) return;
          liveCommittedRef.current = currentPage;
          setCommittedPage(currentPage);
          setFlipFlight(null);
        },
      });
    }
  }, [
    chapterId,
    pageSize,
    currentPage,
    swapDirection,
    swapPhase,
    coverTransition,
    usesTruePaperFlip,
    isSheetSlide,
    maxAngle,
    slideAnimation,
    flipAngle,
    flipDirVal,
    sheetProgress,
    emitBubbleBurst,
  ]);

  // Interactive Real-Time Pointer Drag
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (totalPages <= 1 || swapPhase !== "idle" || coverTransition) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-book-control="true"]')) return;

    pointerDragRef.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
      dragging: false,
      lockedScroll: false,
      direction: 1,
      flightId: 0,
      fromPage: liveCommittedRef.current,
      toPage: liveCommittedRef.current,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerDragRef.current;
    if (!state || state.id !== e.pointerId || state.lockedScroll) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    const now = performance.now();
    const dt = Math.max(1, now - state.lastTime);

    if (!state.dragging) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx) * 1.15) {
        state.lockedScroll = true;
        return;
      }
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.1) {
        state.dragging = true;
        const dir: 1 | -1 = dx < 0 ? 1 : -1;
        state.direction = dir;
        flipDirVal.set(dir);

        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture unavailability
        }

        if (usesTruePaperFlip) {
          animControlRef.current?.stop();
          const fromPage = liveCommittedRef.current;
          const toPage = (fromPage + dir + totalPages) % totalPages;
          flightCounterRef.current += 1;
          const id = flightCounterRef.current;
          activeFlightIdRef.current = id;
          state.flightId = id;
          state.fromPage = fromPage;
          state.toPage = toPage;

          setFlipFlight({
            id,
            fromPage,
            toPage,
            direction: dir,
            isDragging: true,
          });
        }
      } else {
        return;
      }
    }

    state.vx = (e.clientX - state.lastX) / dt;
    state.lastX = e.clientX;
    state.lastTime = now;

    if (!usesTruePaperFlip) return;

    const stageW = stageRef.current?.clientWidth || 360;
    const dragSpan = isDesktop ? stageW * 0.58 : stageW * 0.72;
    const rawRatio = state.direction === 1 ? -dx / dragSpan : dx / dragSpan;
    const clamped = Math.max(0, Math.min(1, rawRatio));

    if (isSheetSlide) {
      sheetProgress.set(state.direction === 1 ? clamped : 1 - clamped);
    } else {
      flipAngle.set(
        state.direction === 1 ? clamped * maxAngle : maxAngle * (1 - clamped)
      );
    }
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerDragRef.current;
    if (!state || state.id !== e.pointerId) return;
    pointerDragRef.current = null;

    if (!state.dragging) return;

    suppressClickUntilRef.current = performance.now() + 280;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const dx = e.clientX - state.startX;

    if (!usesTruePaperFlip) {
      if (Math.abs(dx) > 40) {
        if (dx < 0) {
          onTurnPage(currentPage + 1, 1);
        } else {
          onTurnPage(currentPage - 1, -1);
        }
      }
      return;
    }

    const dir = state.direction;
    const id = state.flightId;
    const targetPage = state.toPage;

    if (isSheetSlide) {
      const progress =
        dir === 1 ? sheetProgress.get() : 1 - sheetProgress.get();
      const flicked = dir === 1 ? state.vx < -0.3 : state.vx > 0.3;
      const shouldCommit = progress > 0.22 || flicked;
      const dest = shouldCommit
        ? dir === 1
          ? 1
          : 0
        : dir === 1
        ? 0
        : 1;
      const remaining = Math.abs(dest - sheetProgress.get());
      const duration = Math.max(0.28, Math.min(0.66, remaining * 0.72));

      if (shouldCommit) {
        emitBubbleBurst("flip", dir);
      }

      animControlRef.current = animate(sheetProgress, dest, {
        duration,
        ease: SUPPLE_PAPER_EASE,
        onComplete: () => {
          if (activeFlightIdRef.current !== id) return;
          if (shouldCommit) {
            liveCommittedRef.current = targetPage;
            setCommittedPage(targetPage);
            setFlipFlight(null);
            onTurnPage(targetPage, dir);
          } else {
            setFlipFlight(null);
          }
        },
      });
      return;
    }

    const currentDeg = flipAngle.get();
    const progress =
      dir === 1 ? currentDeg / maxAngle : 1 - currentDeg / maxAngle;
    const flicked = dir === 1 ? state.vx < -0.3 : state.vx > 0.3;
    const shouldCommit = progress > 0.22 || flicked;

    const destDeg = shouldCommit
      ? dir === 1
        ? maxAngle
        : 0
      : dir === 1
      ? 0
      : maxAngle;
    const remainingRatio = Math.abs(destDeg - currentDeg) / Math.abs(maxAngle);
    const duration = Math.max(0.32, Math.min(0.84, remainingRatio * 0.9));

    if (!shouldCommit) {
      flipDirVal.set(-dir);
    } else {
      emitBubbleBurst("flip", dir);
    }

    animControlRef.current = animate(flipAngle, destDeg, {
      duration,
      ease: SUPPLE_PAPER_EASE,
      onComplete: () => {
        if (activeFlightIdRef.current !== id) return;
        if (shouldCommit) {
          liveCommittedRef.current = targetPage;
          setCommittedPage(targetPage);
          setFlipFlight(null);
          onTurnPage(targetPage, dir);
        } else {
          setFlipFlight(null);
        }
      },
    });
  };

  const activeItems = displayedChapter.items;

  const getSpreadPair = (pageIdx: number) => {
    const start = pageIdx * pageSize;
    return {
      start,
      first: activeItems[start],
      second: pageSize >= 2 ? activeItems[start + 1] : undefined,
    };
  };

  const renderDesktopSpread = (
    pageIdx: number,
    interactive = true,
    isTurningLeaf = false
  ) => {
    const { start, first, second } = getSpreadPair(pageIdx);
    return (
      <div className="grid h-full w-full grid-cols-2">
        <PrintedPaperPage
          art={first}
          pageNumber={start + 1}
          side="left"
          compact={compact}
          interactive={interactive}
          isTurningLeaf={isTurningLeaf}
          onInspect={safeInspect}
        />
        {second ? (
          <PrintedPaperPage
            art={second}
            pageNumber={start + 2}
            side="right"
            compact={compact}
            interactive={interactive}
            isTurningLeaf={isTurningLeaf}
            onInspect={safeInspect}
          />
        ) : (
          <BlankCottonPage side="right" isTurningLeaf={isTurningLeaf} />
        )}
      </div>
    );
  };

  const renderMobilePage = (
    pageIdx: number,
    interactive = true,
    isTurningLeaf = false
  ) => {
    const { start, first } = getSpreadPair(pageIdx);
    return (
      <PrintedPaperPage
        art={first}
        pageNumber={start + 1}
        side="single"
        compact={compact}
        interactive={interactive}
        isTurningLeaf={isTurningLeaf}
        onInspect={safeInspect}
      />
    );
  };

  const fallbackMotion = getSlideMotionConfig(
    slideAnimation,
    swapDirection,
    Boolean(reduce)
  );

  const activeFrom = flipFlight ? getSpreadPair(flipFlight.fromPage) : null;
  const activeTo = flipFlight ? getSpreadPair(flipFlight.toPage) : null;
  const isForward = flipFlight?.direction === 1;

  // =========================================================================
  // CONTINUOUS GPU 3D HARDCOVER OPENING / CLOSING / STANDALONE SWAP
  // Uses exact heightClass (`490/560/620px`) & exact `w-1/2` Desktop closed box
  // so handoff to/from Focused Closed Book has 0px jump!
  // =========================================================================
  const activeCoverPhase: SwapPhase = coverTransition
    ? coverTransition
    : swapPhase;

  if (activeCoverPhase !== "idle") {
    const isClosing = activeCoverPhase === "closing";
    const isSwapping = activeCoverPhase === "swapping" && Boolean(swapInfo);
    const currentPair = getSpreadPair(isClosing ? committedPage : currentPage);
    const slideDir = swapInfo?.direction ?? chapterDirection;

    const coverTitleToShow =
      swapInfo && !coverTransition
        ? isClosing
          ? swapInfo.oldTitle
          : swapInfo.newTitle
        : displayedChapter.chapterTitle;
    const coverCountToShow =
      swapInfo && !coverTransition
        ? isClosing
          ? swapInfo.oldCount
          : swapInfo.newCount
        : displayedChapter.items.length;
    const coverImgToShow =
      swapInfo && !coverTransition
        ? isClosing
          ? swapInfo.oldCover
          : swapInfo.newCover
        : displayedChapter.coverImage || displayedChapter.items[0]?.image;
    const coverRotToShow =
      swapInfo && !coverTransition
        ? isClosing
          ? swapInfo.oldCoverRotation
          : swapInfo.newCoverRotation
        : displayedChapter.coverRotation ?? displayedChapter.items[0]?.rotation;

    return (
      <div
        className={`relative mx-auto select-none ${heightClass} ${
          compact ? "max-w-3xl" : "max-w-5xl"
        }`}
        style={{ perspective: isDesktop ? "2400px" : "1600px" }}
      >
        <BookBubbleBurst bursts={bubbleBursts} onDone={removeBubbleBurst} />
        {isSwapping && swapInfo ? (
          <div className="relative h-full w-full overflow-hidden">
            <motion.div
              key={`old-vol-${swapInfo.token}`}
              initial={{ x: "0%", opacity: 1, rotateZ: 0 }}
              animate={{
                x: slideDir > 0 ? "-120%" : "120%",
                opacity: 0,
                rotateZ: slideDir > 0 ? -1.6 : 1.6,
              }}
              transition={{ duration: 0.46, ease: COVER_SWING_EASE }}
              className={`absolute inset-y-0 ${
                isDesktop ? "left-1/4 w-1/2" : "left-0 w-full"
              }`}
            >
              <EmbossedBookCover
                sectionTitle={sectionTitle}
                chapterTitle={swapInfo.oldTitle}
                coverImage={swapInfo.oldCover}
                coverRotation={swapInfo.oldCoverRotation}
                pageCount={swapInfo.oldCount}
                variant="large"
                compact={compact}
              />
            </motion.div>

            <motion.div
              key={`new-vol-${swapInfo.token}`}
              initial={{
                x: slideDir > 0 ? "120%" : "-120%",
                opacity: 0,
                rotateZ: slideDir > 0 ? 1.6 : -1.6,
              }}
              animate={{ x: "0%", opacity: 1, rotateZ: 0 }}
              transition={{ duration: 0.46, ease: COVER_SWING_EASE }}
              className={`absolute inset-y-0 ${
                isDesktop ? "left-1/4 w-1/2" : "left-0 w-full"
              }`}
            >
              <EmbossedBookCover
                sectionTitle={sectionTitle}
                chapterTitle={swapInfo.newTitle}
                coverImage={swapInfo.newCover}
                coverRotation={swapInfo.newCoverRotation}
                pageCount={swapInfo.newCount}
                variant="large"
                compact={compact}
              />
            </motion.div>
          </div>
        ) : isDesktop ? (
          /* DESKTOP PIXEL-EXACT CONTINUOUS GPU COVER SWING */
          <motion.div
            style={{
              x: desktopShiftX,
              transformStyle: "preserve-3d",
            }}
            className="relative h-full w-full will-change-transform"
          >
            {/* Static Right Half (Matches V40 even light sea-glass open right board + page!) */}
            <div className="absolute inset-y-0 left-1/2 w-1/2 rounded-r-[9px] border-y border-r border-[#c6f3ff]/42 bg-gradient-to-br from-[#649bb3] via-[#568ea7] to-[#4c839d] py-2 pr-2 shadow-[0_0_24px_-6px_rgba(128,234,252,0.24),0_26px_54px_-22px_rgba(4,18,32,0.44)] sm:py-3.5 sm:pr-3.5">
              {/* Top-right notched silk bookmark ribbon gently appearing as cover opens */}
              <motion.span
                aria-hidden="true"
                style={{ opacity: desktopRibbonOpacity }}
                className="book-ribbon-notch pointer-events-none absolute -top-0.5 right-9 z-40 h-6 w-3.5 bg-gradient-to-b from-[#f59c42] to-[#df7c2b] shadow-sm sm:right-14 sm:h-7 sm:w-4"
              />
              <div className="flex h-full w-full items-stretch">
                <div className="book-paper-surface isolate relative flex-1 overflow-hidden rounded-r-[2px] border-y border-r border-[#08263a]/18">
                  {currentPair.second ? (
                    <PrintedPaperPage
                      art={currentPair.second}
                      pageNumber={currentPair.start + 2}
                      side="right"
                      compact={compact}
                      interactive={false}
                      isTurningLeaf
                      onInspect={safeInspect}
                    />
                  ) : (
                    <BlankCottonPage side="right" isTurningLeaf />
                  )}
                  <motion.div
                    aria-hidden="true"
                    style={{
                      opacity: desktopRightShadow,
                      background:
                        "linear-gradient(90deg, rgba(10,30,48,0.56) 0%, rgba(10,30,48,0.22) 58%, transparent 100%)",
                    }}
                    className="pointer-events-none absolute inset-0 z-20"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="book-stack-right hidden w-2.5 shrink-0 rounded-r-[2px] border-y border-r border-[#08263a]/20 sm:block"
                />
              </div>
            </div>

            {/* Hinged Left Cover / Page Flap driven smoothly 180deg <-> 0deg */}
            <motion.div
              style={{
                rotateY: desktopCoverRotateY,
                transformOrigin: "100% 50%",
                transformStyle: "preserve-3d",
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/2 will-change-transform"
            >
              {/* INSIDE FACE (Left Open Even Light Sea-Glass Board + Left Page) */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(2px)",
                }}
                className="isolate absolute inset-0 rounded-l-[9px] border-y border-l border-[#c6f3ff]/42 bg-gradient-to-br from-[#649bb3] via-[#568ea7] to-[#4c839d] py-2 pl-2 shadow-[0_0_24px_-6px_rgba(128,234,252,0.24),0_26px_54px_-22px_rgba(4,18,32,0.42)] sm:py-3.5 sm:pl-3.5"
              >
                <div className="flex h-full w-full items-stretch">
                  <div
                    aria-hidden="true"
                    className="book-stack-left hidden w-2.5 shrink-0 rounded-l-[2px] border-y border-l border-[#08263a]/20 sm:block"
                  />
                  <div className="book-paper-surface isolate relative flex-1 overflow-hidden rounded-l-[2px] border-y border-l border-[#08263a]/18">
                    <PrintedPaperPage
                      art={currentPair.first}
                      pageNumber={currentPair.start + 1}
                      side="left"
                      compact={compact}
                      interactive={false}
                      isTurningLeaf
                      onInspect={safeInspect}
                    />
                  </div>
                </div>
              </div>

              {/* OUTSIDE FACE (Embossed Linen Front Cover matching focused book 1:1) */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg) translateZ(2px)",
                }}
                className="isolate absolute inset-0 overflow-hidden rounded-[7px]"
              >
                <EmbossedBookCover
                  sectionTitle={sectionTitle}
                  chapterTitle={coverTitleToShow}
                  coverImage={coverImgToShow}
                  coverRotation={coverRotToShow}
                  pageCount={coverCountToShow}
                  variant="large"
                  compact={compact}
                />
              </div>
            </motion.div>
          </motion.div>
        ) : (
          /* MOBILE PIXEL-EXACT CONTINUOUS GPU COVER SWING */
          <div className="relative h-full w-full overflow-hidden rounded-[9px] border border-[#c6f3ff]/42 bg-gradient-to-br from-[#649bb3] via-[#568ea7] to-[#4c839d] p-2 shadow-[0_0_22px_-6px_rgba(128,234,252,0.24),0_26px_54px_-22px_rgba(4,18,32,0.44)]">
            <div className="book-paper-surface isolate relative h-full w-full overflow-hidden rounded-[2px] border border-[#08263a]/18">
              {renderMobilePage(
                isClosing ? committedPage : currentPage,
                false,
                true
              )}
              <motion.div
                aria-hidden="true"
                style={{ opacity: mobileUnderShadow }}
                className="pointer-events-none absolute inset-0 z-20 bg-[#072036]"
              />
            </div>

            <motion.div
              style={{
                rotateY: mobileCoverRotateY,
                opacity: mobileCoverOpacity,
                transformOrigin: "0% 50%",
                transformStyle: "preserve-3d",
              }}
              className="pointer-events-none absolute inset-0 z-30 will-change-transform"
            >
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "translateZ(2px)",
                }}
                className="isolate absolute inset-0"
              >
                <EmbossedBookCover
                  sectionTitle={sectionTitle}
                  chapterTitle={coverTitleToShow}
                  coverImage={coverImgToShow}
                  coverRotation={coverRotToShow}
                  pageCount={coverCountToShow}
                  variant="large"
                  compact={compact}
                />
              </div>
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg) translateZ(2px)",
                }}
                className="isolate absolute inset-0 rounded-[6px] bg-[#0d3b5c]"
              />
            </motion.div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // NORMAL OPEN INTERACTIVE COTTON-PAPER EXHIBITION BOOK (EXACT SAME HEIGHT!)
  // =========================================================================
  return (
    <div
      className={`relative mx-auto select-none ${heightClass} ${
        compact ? "max-w-3xl" : "max-w-5xl"
      }`}
    >
      <BookBubbleBurst bursts={bubbleBursts} onDone={removeBubbleBurst} />
      <div className="relative h-full w-full rounded-[9px] border border-[#c6f3ff]/42 bg-gradient-to-br from-[#649bb3] via-[#568ea7] to-[#4c839d] p-2 shadow-[0_0_28px_-6px_rgba(128,234,252,0.26),0_28px_58px_-22px_rgba(4,18,32,0.44),inset_0_1px_0_rgba(232,252,255,0.58)] sm:p-3.5">
        <BookOpenCornerAccents />
        <span
          aria-hidden="true"
          className="book-ribbon-notch pointer-events-none absolute -top-0.5 right-9 z-40 h-6 w-3.5 bg-gradient-to-b from-[#f59c42] to-[#df7c2b] shadow-sm sm:right-14 sm:h-7 sm:w-4"
        />

        {totalPages > 1 && (
          <>
            <button
              type="button"
              data-book-control="true"
              onClick={() => onTurnPage(currentPage - 1, -1)}
              aria-label={`Turn to previous page in ${displayedChapter.chapterTitle}`}
              className="hidden lg:inline-flex absolute -left-5 top-1/2 z-40 h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#08263a]/18 bg-[#f9f7f2]/95 text-[#08263a] shadow-lg backdrop-blur-xs transition-all hover:scale-105 hover:border-[#0e6e85] hover:text-[#0e6e85] active:scale-95"
            >
              <CaretLeft size={18} weight="bold" />
            </button>
            <button
              type="button"
              data-book-control="true"
              onClick={() => onTurnPage(currentPage + 1, 1)}
              aria-label={`Turn to next page in ${displayedChapter.chapterTitle}`}
              className="hidden lg:inline-flex absolute -right-5 top-1/2 z-40 h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#08263a]/18 bg-[#f9f7f2]/95 text-[#08263a] shadow-lg backdrop-blur-xs transition-all hover:scale-105 hover:border-[#0e6e85] hover:text-[#0e6e85] active:scale-95"
            >
              <CaretRight size={18} weight="bold" />
            </button>
          </>
        )}

        <div className="relative flex h-full w-full items-stretch rounded-[3px] shadow-inner">
          <div
            aria-hidden="true"
            className="book-stack-left hidden w-2.5 shrink-0 rounded-l-[2px] border-y border-l border-[#08263a]/20 sm:block"
          />

          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            className={`book-paper-surface isolate relative h-full flex-1 touch-pan-y rounded-[2px] border border-[#08263a]/18 bg-[#f9f7f2] ${
              isSheetSlide || !isDesktop
                ? "overflow-hidden"
                : "overflow-hidden md:overflow-visible"
            } ${
              totalPages > 1 ? "cursor-grab active:cursor-grabbing" : ""
            }`}
            style={{ perspective: isDesktop ? "2200px" : "1700px" }}
          >
            {isDesktop && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px -translate-x-1/2 bg-[#0c2a40]/20"
              />
            )}

            {totalPages > 1 && !flipFlight && (
              <button
                type="button"
                data-book-control="true"
                onClick={() => onTurnPage(currentPage + 1, 1)}
                aria-label="Turn next page from corner"
                className="group absolute bottom-0 right-0 z-30 h-12 w-12 cursor-pointer overflow-hidden focus:outline-none"
              >
                <span
                  aria-hidden="true"
                  className="block h-full w-full origin-bottom-right transition-transform duration-300 ease-out group-hover:scale-125"
                  style={{
                    background:
                      "linear-gradient(315deg, rgba(16,46,68,0.24) 0%, rgba(235,230,218,0.94) 34%, rgba(255,255,255,0.96) 48%, transparent 50%)",
                  }}
                />
              </button>
            )}

            {usesTruePaperFlip ? (
              <div className="relative h-full w-full">
                <div className="relative h-full w-full overflow-hidden rounded-[2px]">
                  {!flipFlight ? (
                    isDesktop ? (
                      renderDesktopSpread(committedPage, true, false)
                    ) : (
                      renderMobilePage(committedPage, true, false)
                    )
                  ) : isSheetSlide ? (
                    <div className="relative h-full w-full">
                      {isDesktop
                        ? renderDesktopSpread(
                            isForward ? flipFlight.toPage : flipFlight.fromPage,
                            false,
                            true
                          )
                        : renderMobilePage(
                            isForward ? flipFlight.toPage : flipFlight.fromPage,
                            false,
                            true
                          )}
                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: sheetUnderlayShadow }}
                        className="pointer-events-none absolute inset-0 z-20 bg-[#072036]"
                      />
                    </div>
                  ) : isDesktop && activeFrom && activeTo ? (
                    <div className="grid h-full w-full grid-cols-2">
                      <div className="relative h-full">
                        <PrintedPaperPage
                          art={isForward ? activeFrom.first : activeTo.first}
                          pageNumber={
                            (isForward ? activeFrom.start : activeTo.start) + 1
                          }
                          side="left"
                          compact={compact}
                          interactive={false}
                          isTurningLeaf
                          onInspect={safeInspect}
                        />
                        <motion.div
                          aria-hidden="true"
                          style={{
                            opacity: leftUnderlayShadowOpacity,
                            background:
                              "linear-gradient(270deg, rgba(10,30,48,0.50) 0%, rgba(10,30,48,0.16) 52%, rgba(10,30,48,0.03) 100%)",
                          }}
                          className="pointer-events-none absolute inset-0 z-20"
                        />
                      </div>

                      <div className="relative h-full">
                        {(() => {
                          const target = isForward ? activeTo : activeFrom;
                          return target.second ? (
                            <PrintedPaperPage
                              art={target.second}
                              pageNumber={target.start + 2}
                              side="right"
                              compact={compact}
                              interactive={false}
                              isTurningLeaf
                              onInspect={safeInspect}
                            />
                          ) : (
                            <BlankCottonPage side="right" isTurningLeaf />
                          );
                        })()}
                        <motion.div
                          aria-hidden="true"
                          style={{
                            opacity: rightUnderlayShadowOpacity,
                            background:
                              "linear-gradient(90deg, rgba(10,30,48,0.50) 0%, rgba(10,30,48,0.16) 52%, rgba(10,30,48,0.03) 100%)",
                          }}
                          className="pointer-events-none absolute inset-0 z-20"
                        />
                      </div>
                    </div>
                  ) : !isDesktop && activeFrom && activeTo ? (
                    <div className="relative h-full w-full">
                      {renderMobilePage(
                        isForward ? flipFlight.toPage : flipFlight.fromPage,
                        false,
                        true
                      )}
                      <motion.div
                        aria-hidden="true"
                        style={{
                          opacity: mobileUnderlayShadowOpacity,
                          background:
                            "linear-gradient(90deg, rgba(10,30,48,0.48) 0%, rgba(10,30,48,0.15) 56%, transparent 100%)",
                        }}
                        className="pointer-events-none absolute inset-0 z-20"
                      />
                    </div>
                  ) : null}
                </div>

                {flipFlight &&
                  activeFrom &&
                  activeTo &&
                  (isSheetSlide ? (
                    <motion.div
                      key={`sheet-${flipFlight.id}`}
                      style={{
                        x: sheetX,
                        y: sheetY,
                        rotateZ: sheetRotateZ,
                      }}
                      className="isolate pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[2px] border-r border-[#dfd8c9] bg-[#f9f7f2] shadow-[22px_0_46px_-10px_rgba(8,32,28,0.42)] will-change-transform"
                    >
                      {isDesktop
                        ? renderDesktopSpread(
                            isForward ? flipFlight.fromPage : flipFlight.toPage,
                            false,
                            true
                          )
                        : renderMobilePage(
                            isForward ? flipFlight.fromPage : flipFlight.toPage,
                            false,
                            true
                          )}
                    </motion.div>
                  ) : isDesktop ? (
                    <FlexiblePaperLeaf
                      key={`flex-desk-${flipFlight.id}`}
                      flipAngle={flipAngle}
                      flipDir={flipDirVal}
                      maxAngle={maxAngle}
                      anchorLeft="50%"
                      totalWidthClass="w-[16.6667%]"
                      segments={3}
                      flexIntensity={flexIntensity}
                      frontFace={(() => {
                        const faceSource = isForward ? activeFrom : activeTo;
                        return faceSource.second ? (
                          <PrintedPaperPage
                            art={faceSource.second}
                            pageNumber={faceSource.start + 2}
                            side="right"
                            compact={compact}
                            interactive={false}
                            isTurningLeaf
                            onInspect={safeInspect}
                          />
                        ) : (
                          <BlankCottonPage side="right" isTurningLeaf />
                        );
                      })()}
                      backFace={
                        <PrintedPaperPage
                          art={isForward ? activeTo.first : activeFrom.first}
                          pageNumber={
                            (isForward ? activeTo.start : activeFrom.start) + 1
                          }
                          side="left"
                          compact={compact}
                          interactive={false}
                          isTurningLeaf
                          onInspect={safeInspect}
                        />
                      }
                    />
                  ) : (
                    <FlexiblePaperLeaf
                      key={`flex-mob-${flipFlight.id}`}
                      flipAngle={flipAngle}
                      flipDir={flipDirVal}
                      maxAngle={maxAngle}
                      anchorLeft="0%"
                      totalWidthClass="w-[50%]"
                      segments={2}
                      flexIntensity={flexIntensity}
                      frontFace={renderMobilePage(
                        isForward ? flipFlight.fromPage : flipFlight.toPage,
                        false,
                        true
                      )}
                      backFace={<CottonPaperReverse />}
                    />
                  ))}
              </div>
            ) : (
              <div className="h-full overflow-hidden rounded-[2px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${displayedChapter.chapterId}-p-${currentPage}`}
                    style={{ transformOrigin: fallbackMotion.transformOrigin }}
                    initial={fallbackMotion.initial}
                    animate={fallbackMotion.animate}
                    exit={fallbackMotion.exit}
                    transition={fallbackMotion.transition}
                    className="h-full w-full"
                  >
                    {isDesktop
                      ? renderDesktopSpread(currentPage, true, false)
                      : renderMobilePage(currentPage, true, false)}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>

          <div
            aria-hidden="true"
            className="book-stack-right hidden w-2.5 shrink-0 rounded-r-[2px] border-y border-r border-[#08263a]/20 sm:block"
          />
        </div>
      </div>
    </div>
  );
}
