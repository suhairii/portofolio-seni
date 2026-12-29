"use client";

import { useState, useEffect, useRef, type ReactNode } from "react";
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

interface PhysicalBookStageProps {
  chapterId: string;
  chapterTitle: string;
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
 * Supple, feather-light paper turn easing: soft lift initiation,
 * buoyant air-cushioned sweep, and whisper-soft settle onto the stack.
 */
export const SUPPLE_PAPER_EASE: [number, number, number, number] = [
  0.22, 0.06, 0.14, 1,
];

/**
 * Pure blank archival cotton facing page (used on Desktop when an artwork
 * is unpaired or is the final odd page of a chapter). Zero text or clutter.
 */
export function BlankCottonPage({ side = "right" }: { side?: "left" | "right" }) {
  return (
    <div className="book-paper-surface relative h-full w-full overflow-hidden">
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
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.075] mix-blend-multiply"
      />
    </div>
  );
}

/**
 * 3-Segment Chained Flexible 3D Cotton Paper Leaf:
 * Instead of turning like a rigid flat board, the paper bends smoothly across
 * 3 nested GPU-hinged vertical strips (total supple arc up to 36-44 deg in
 * mid-air) with real-time air-drag curvature, gentle corner flutter, and
 * phased gallery lighting across the curve.
 */
export function FlexiblePaperLeaf({
  flipAngle,
  flipDir,
  maxAngle,
  anchorLeft,
  totalWidthClass,
  flexIntensity = 1,
  frontFace,
  backFace,
}: {
  flipAngle: MotionValue<number>;
  flipDir: MotionValue<number>;
  maxAngle: number;
  anchorLeft: string;
  totalWidthClass: string;
  flexIntensity?: number;
  frontFace: ReactNode;
  backFace: ReactNode;
}) {
  // Smooth bell curve peaking mid-air (0 at flat rest & touchdown)
  const seg2Curl = useTransform([flipAngle, flipDir], (vals) => {
    const angle = Number(vals[0]);
    const dir = Number(vals[1]);
    const p = Math.max(0, Math.min(1, Math.abs(angle / maxAngle)));
    const bell = Math.pow(Math.sin(p * Math.PI), 0.85);
    return dir * 19 * flexIntensity * bell;
  });

  const seg3Curl = useTransform([flipAngle, flipDir], (vals) => {
    const angle = Number(vals[0]);
    const dir = Number(vals[1]);
    const p = Math.max(0, Math.min(1, Math.abs(angle / maxAngle)));
    const bell = Math.pow(Math.sin(p * Math.PI), 0.82);
    return dir * 17 * flexIntensity * bell;
  });

  const organicRotateX = useTransform([flipAngle, flipDir], (vals) => {
    const angle = Number(vals[0]);
    const dir = Number(vals[1]);
    const p = Math.max(0, Math.min(1, Math.abs(angle / maxAngle)));
    return dir * 1.9 * flexIntensity * Math.sin(p * Math.PI);
  });

  const organicSkewY = useTransform([flipAngle, flipDir], (vals) => {
    const angle = Number(vals[0]);
    const dir = Number(vals[1]);
    const p = Math.max(0, Math.min(1, Math.abs(angle / maxAngle)));
    return -dir * 1.4 * flexIntensity * Math.sin(p * Math.PI);
  });

  const frontCrestOpacity = useTransform(
    flipAngle,
    [-92, -55, -18, 0],
    [0.42, 0.25, 0.08, 0]
  );
  const backCrestOpacity = useTransform(
    flipAngle,
    [maxAngle, maxAngle + 18, maxAngle + 55, -90],
    [0, 0.08, 0.25, 0.42]
  );

  return (
    <motion.div
      style={{
        left: anchorLeft,
        rotateY: flipAngle,
        rotateX: organicRotateX,
        skewY: organicSkewY,
        transformOrigin: "0% 50%",
        transformStyle: "preserve-3d",
      }}
      className={`pointer-events-none absolute inset-y-0 z-30 will-change-transform ${totalWidthClass}`}
    >
      {/* SEGMENT 1 (Inner third attached to spine: 0%..33.3%) */}
      <div
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          transform: "translateZ(0.6px)",
        }}
        className="absolute inset-0 overflow-hidden shadow-[0_8px_28px_rgba(8,32,28,0.18)]"
      >
        <div className="absolute inset-y-0 left-0 w-[300%]">{frontFace}</div>
        <motion.div
          aria-hidden="true"
          style={{
            opacity: frontCrestOpacity,
            background:
              "linear-gradient(90deg, rgba(10,32,28,0.34) 0%, rgba(10,32,28,0.08) 70%, rgba(255,253,246,0.16) 100%)",
          }}
          className="pointer-events-none absolute inset-0 z-30"
        />
      </div>

      <div
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          transform: "rotateY(180deg) translateZ(0.6px)",
        }}
        className="absolute inset-0 overflow-hidden shadow-[0_8px_28px_rgba(8,32,28,0.18)]"
      >
        <div className="absolute inset-y-0 -left-[200%] w-[300%]">{backFace}</div>
        <motion.div
          aria-hidden="true"
          style={{
            opacity: backCrestOpacity,
            background:
              "linear-gradient(270deg, rgba(10,32,28,0.34) 0%, rgba(10,32,28,0.08) 70%, rgba(255,253,246,0.16) 100%)",
          }}
          className="pointer-events-none absolute inset-0 z-30"
        />
      </div>

      {/* SEGMENT 2 (Middle flexible third: 33.3%..66.6%, hinged at Seg 1 right edge) */}
      <motion.div
        style={{
          left: "calc(100% - 0.6px)",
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
            transform: "translateZ(0.6px)",
          }}
          className="absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-y-0 -left-[100%] w-[300%]">
            {frontFace}
          </div>
          <motion.div
            aria-hidden="true"
            style={{
              opacity: frontCrestOpacity,
              background:
                "linear-gradient(90deg, rgba(255,253,246,0.28) 0%, rgba(255,253,246,0.18) 45%, rgba(10,32,28,0.14) 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>

        <div
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg) translateZ(0.6px)",
          }}
          className="absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-y-0 -left-[100%] w-[300%]">
            {backFace}
          </div>
          <motion.div
            aria-hidden="true"
            style={{
              opacity: backCrestOpacity,
              background:
                "linear-gradient(270deg, rgba(255,253,246,0.26) 0%, rgba(255,253,246,0.16) 45%, rgba(10,32,28,0.14) 100%)",
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>

        {/* SEGMENT 3 (Outer trailing third: 66.6%..100%, whispers flat last!) */}
        <motion.div
          style={{
            left: "calc(100% - 0.6px)",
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
              transform: "translateZ(0.6px)",
            }}
            className="absolute inset-0 overflow-hidden border-r border-[#dfd8c9] shadow-[8px_6px_26px_rgba(8,32,28,0.22)]"
          >
            <div className="absolute inset-y-0 -left-[200%] w-[300%]">
              {frontFace}
            </div>
            <motion.div
              aria-hidden="true"
              style={{
                opacity: frontCrestOpacity,
                background:
                  "linear-gradient(90deg, rgba(10,32,28,0.14) 0%, rgba(10,32,28,0.24) 78%, rgba(255,253,246,0.22) 100%)",
              }}
              className="pointer-events-none absolute inset-0 z-30"
            />
          </div>

          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg) translateZ(0.6px)",
            }}
            className="absolute inset-0 overflow-hidden border-l border-[#dfd8c9] shadow-[-8px_6px_26px_rgba(8,32,28,0.22)]"
          >
            <div className="absolute inset-y-0 left-0 w-[300%]">
              {backFace}
            </div>
            <motion.div
              aria-hidden="true"
              style={{
                opacity: backCrestOpacity,
                background:
                  "linear-gradient(270deg, rgba(10,32,28,0.14) 0%, rgba(10,32,28,0.24) 78%, rgba(255,253,246,0.22) 100%)",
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
 * Single physical cotton-paper book page where the artwork is printed/painted
 * directly onto archival cotton rag paper (zero digital card border,
 * mix-blend-multiply ink bond, continuous cotton fiber grain, spine curl shadow,
 * PAGE numbering, and live rotation support).
 */
function PrintedPaperPage({
  art,
  pageNumber,
  side,
  compact = false,
  interactive = true,
  onInspect,
}: {
  art?: Artwork;
  pageNumber: number;
  side: "left" | "right" | "single";
  compact?: boolean;
  interactive?: boolean;
  onInspect: (art: Artwork) => void;
}) {
  if (!art) {
    return <BlankCottonPage side={side === "left" ? "left" : "right"} />;
  }

  const rotationDeg = normalizeRotationDeg(art.rotation);
  const rotationStyle = getArtworkRotationStyle(rotationDeg);
  const isRotated = rotationDeg !== 0;

  return (
    <div
      className={`book-paper-surface relative flex h-full w-full flex-col justify-between ${
        compact
          ? "px-4 py-4 sm:px-5 sm:py-5"
          : "px-5 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8"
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
      {/* Realistic Spine Curvature Shading bonded OVER paper & inner artwork edge */}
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

      {/* Subtle Monograph Page Header (PAGE 01, PAGE 02, ...) */}
      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono tracking-[0.18em] text-[#5c7872]">
        <span>
          {side === "right"
            ? art.year
            : `PAGE ${String(pageNumber).padStart(2, "0")}`}
        </span>
        <span>
          {side === "right"
            ? `PAGE ${String(pageNumber).padStart(2, "0")}`
            : art.year}
        </span>
      </div>

      {/* Artwork Directly Bonded Onto Archival Cotton Paper (zero card box, mix-blend-multiply) */}
      <div
        className={`relative flex flex-1 items-center justify-center ${
          compact ? "my-3" : "my-4 sm:my-5"
        }`}
      >
        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onInspect(art)}
          aria-label={`Inspect ${art.title} in full Lightbox`}
          className="group relative flex aspect-[10/11] w-full items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#136d5f]"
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
              className="pointer-events-none select-none object-contain mix-blend-multiply contrast-[1.03] transition-transform duration-700 ease-out group-hover:scale-[1.018]"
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

      {/* Fine-Art Printed Caption Directly on Bottom Margin */}
      <div className="relative z-10 flex items-end justify-between gap-3 border-t border-[#15312c]/10 pt-3">
        <div className="min-w-0">
          {interactive ? (
            <button
              type="button"
              data-book-control="true"
              onClick={() => onInspect(art)}
              className={`block max-w-full cursor-pointer truncate text-left font-display font-medium leading-snug text-[#15312c] transition-colors hover:text-[#136d5f] ${
                compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"
              }`}
            >
              {art.title}
            </button>
          ) : (
            <p
              className={`truncate font-display font-medium leading-snug text-[#15312c] ${
                compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"
              }`}
            >
              {art.title}
            </p>
          )}
          <p className="mt-0.5 truncate text-[11px] text-[#4b6e66]">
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

      {/* Continuous Cotton Paper Grain spanning OVER both paper and artwork ink */}
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.075] mix-blend-multiply"
      />
    </div>
  );
}

/**
 * Textured reverse cotton sheet seen past 90deg on single-page mobile turns
 * as the sketchbook leaf flips behind the left binding.
 */
function CottonPaperReverse() {
  return (
    <div className="book-paper-surface relative h-full w-full overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(270deg, rgba(16,44,39,0.22) 0%, rgba(235,230,219,0.52) 38%, rgba(249,247,242,0.94) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-multiply"
      />
    </div>
  );
}

/**
 * Physical 3D Exhibition Book Engine (V16):
 * - For "book-turn" & "book-fold": supple 3-segment chained 3D flexible cotton
 *   paper leaf driven by GPU MotionValues (real-time finger/mouse drag-to-turn
 *   AND smooth 1-click flips) over 100% solid under-pages (ZERO fade-in/out!).
 * - Unpaired final odd artworks on Desktop face a pure blank archival cotton page.
 * - Uses "PAGE 01", "PAGE 02" monograph numbering & respects per-artwork rotation.
 */
export function PhysicalBookStage({
  chapterId,
  chapterTitle,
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
  const [committedPage, setCommittedPage] = useState(currentPage);
  const [flipFlight, setFlipFlight] = useState<FlipFlight | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const flightCounterRef = useRef(0);
  const activeFlightIdRef = useRef(0);
  const liveCommittedRef = useRef(currentPage);
  const flipFlightRef = useRef<FlipFlight | null>(null);
  const animControlRef = useRef<ReturnType<typeof animate> | null>(null);
  const pointerDragRef = useRef<PointerDragState | null>(null);
  const suppressClickUntilRef = useRef(0);
  const prevChapterRef = useRef(chapterId);
  const prevPageSizeRef = useRef(pageSize);

  const maxAngle = isDesktop ? -180 : -168;
  const isSheetSlide = slideAnimation === "book-sheet";
  const usesHingedPaper =
    !reduce &&
    (slideAnimation === "book-turn" || slideAnimation === "book-fold");
  const usesTruePaperFlip = !reduce && (usesHingedPaper || isSheetSlide);
  const flexIntensity = slideAnimation === "book-fold" ? 1.25 : 1.0;

  // Unified GPU MotionValues (0% React re-renders during drag or 60fps flip!)
  const flipAngle = useMotionValue(0);
  const flipDirVal = useMotionValue(1);
  const sheetProgress = useMotionValue(0);

  // Physically accurate cast shadows: right shadow recedes 0 -> -90, left shadow deepens -90 -> -180
  const leftUnderlayShadowOpacity = useTransform(
    flipAngle,
    [-180, -135, -90, 0],
    [0.52, 0.34, 0, 0]
  );
  const rightUnderlayShadowOpacity = useTransform(
    flipAngle,
    [-180, -90, -45, 0],
    [0, 0, 0.34, 0.52]
  );
  const mobileUnderlayShadowOpacity = useTransform(
    flipAngle,
    [-168, -95, -35, 0],
    [0, 0.12, 0.36, 0.52]
  );

  // Physical cotton sheet lift transforms for "book-sheet"
  const sheetX = useTransform(sheetProgress, [0, 1], ["0%", "-105%"]);
  const sheetY = useTransform(sheetProgress, [0, 1], [0, -14]);
  const sheetRotateZ = useTransform(sheetProgress, [0, 1], [0, -2.4]);
  const sheetUnderlayShadow = useTransform(
    sheetProgress,
    [0, 0.65, 1],
    [0.42, 0.18, 0]
  );

  useEffect(() => {
    flipFlightRef.current = flipFlight;
  }, [flipFlight]);

  useEffect(() => {
    return () => {
      animControlRef.current?.stop();
    };
  }, []);

  const safeInspect = (art: Artwork) => {
    if (performance.now() < suppressClickUntilRef.current) return;
    onInspect(art);
  };

  // Trigger programmatic supple 3D paper turn when parent updates currentPage
  useEffect(() => {
    if (
      prevChapterRef.current !== chapterId ||
      prevPageSizeRef.current !== pageSize
    ) {
      prevChapterRef.current = chapterId;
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

    if (currentPage === liveCommittedRef.current) return;

    if (!usesTruePaperFlip) {
      liveCommittedRef.current = currentPage;
      setCommittedPage(currentPage);
      setFlipFlight(null);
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
    usesTruePaperFlip,
    isSheetSlide,
    maxAngle,
    slideAnimation,
    flipAngle,
    flipDirVal,
    sheetProgress,
  ]);

  // Interactive Real-Time Pointer Drag (Mobile Finger Swipe + Desktop Mouse Drag)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (totalPages <= 1) return;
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
      // Reverse curl sign softly as paper floats back down
      flipDirVal.set(-dir);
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

  const getSpreadPair = (pageIdx: number) => {
    const start = pageIdx * pageSize;
    return {
      start,
      first: items[start],
      second: pageSize >= 2 ? items[start + 1] : undefined,
    };
  };

  const renderDesktopSpread = (pageIdx: number, interactive = true) => {
    const { start, first, second } = getSpreadPair(pageIdx);
    return (
      <div className="grid h-full w-full grid-cols-2">
        <PrintedPaperPage
          art={first}
          pageNumber={start + 1}
          side="left"
          compact={compact}
          interactive={interactive}
          onInspect={safeInspect}
        />
        {second ? (
          <PrintedPaperPage
            art={second}
            pageNumber={start + 2}
            side="right"
            compact={compact}
            interactive={interactive}
            onInspect={safeInspect}
          />
        ) : (
          <BlankCottonPage side="right" />
        )}
      </div>
    );
  };

  const renderMobilePage = (pageIdx: number, interactive = true) => {
    const { start, first } = getSpreadPair(pageIdx);
    return (
      <PrintedPaperPage
        art={first}
        pageNumber={start + 1}
        side="single"
        compact={compact}
        interactive={interactive}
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

  return (
    <div className={`mx-auto select-none ${compact ? "max-w-3xl" : "max-w-5xl"}`}>
      {/* Outer Hardcover Sea-Emerald Linen Board */}
      <div className="relative rounded-[7px] bg-gradient-to-br from-[#124c44] via-[#176157] to-[#0e3e37] p-2 shadow-[0_32px_68px_-22px_rgba(5,28,24,0.52)] sm:p-3.5">
        {/* Warm gold silk bookmark ribbon detail at top-right */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-0.5 right-9 z-40 h-5 w-3 rounded-b-[2px] bg-[#e48a3b] shadow-xs sm:right-14 sm:h-6 sm:w-3.5"
        />

        {/* Quick Side Page-Turn Buttons flanking the Book on Desktop */}
        {totalPages > 1 && (
          <>
            <button
              type="button"
              data-book-control="true"
              onClick={() => onTurnPage(currentPage - 1, -1)}
              aria-label={`Turn to previous page in ${chapterTitle}`}
              className="hidden lg:inline-flex absolute -left-5 top-1/2 z-40 h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#082e29]/18 bg-[#f9f7f2]/95 text-[#082e29] shadow-lg backdrop-blur-xs transition-all hover:scale-105 hover:border-[#136d5f] hover:text-[#136d5f] active:scale-95"
            >
              <CaretLeft size={18} weight="bold" />
            </button>
            <button
              type="button"
              data-book-control="true"
              onClick={() => onTurnPage(currentPage + 1, 1)}
              aria-label={`Turn to next page in ${chapterTitle}`}
              className="hidden lg:inline-flex absolute -right-5 top-1/2 z-40 h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#082e29]/18 bg-[#f9f7f2]/95 text-[#082e29] shadow-lg backdrop-blur-xs transition-all hover:scale-105 hover:border-[#136d5f] hover:text-[#136d5f] active:scale-95"
            >
              <CaretRight size={18} weight="bold" />
            </button>
          </>
        )}

        {/* Stacked Physical Paper Block Frame (Layered Cream Edges Left & Right) */}
        <div className="relative flex items-stretch rounded-[3px] shadow-inner">
          {/* Left Page-Stack Thickness */}
          <div
            aria-hidden="true"
            className="book-stack-left hidden w-2.5 shrink-0 rounded-l-[2px] border-y border-l border-[#082e29]/20 sm:block"
          />

          {/* Main Book Stage with Deep 3D Perspective + Live Pointer Drag */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointerDrag}
            onPointerCancel={finishPointerDrag}
            className={`book-paper-surface relative flex-1 touch-pan-y rounded-[2px] border border-[#082e29]/18 ${
              isSheetSlide || !isDesktop
                ? "overflow-hidden"
                : "overflow-hidden md:overflow-visible"
            } ${
              totalPages > 1 ? "cursor-grab active:cursor-grabbing" : ""
            }`}
            style={{ perspective: isDesktop ? "2200px" : "1700px" }}
          >
            {/* Subtle Sewn Center Crease on Desktop */}
            {isDesktop && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px -translate-x-1/2 bg-[#0e2d27]/20"
              />
            )}

            {/* Interactive Corner-Peel Cue on Bottom-Right Corner */}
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
                      "linear-gradient(315deg, rgba(20,58,52,0.24) 0%, rgba(235,230,218,0.94) 34%, rgba(255,255,255,0.96) 48%, transparent 50%)",
                  }}
                />
              </button>
            )}

            {/* === MODE A: TRUE SUPPLE 3D FLEXIBLE PAPER TURN / SHEET SLIDE (ZERO FADE!) === */}
            {usesTruePaperFlip ? (
              <div className="relative w-full">
                {/* 1. STATIC SOLID BASE UNDERLAY (Always 100% opaque) */}
                <div className="relative w-full overflow-hidden rounded-[2px]">
                  {!flipFlight ? (
                    isDesktop ? (
                      renderDesktopSpread(committedPage, true)
                    ) : (
                      renderMobilePage(committedPage, true)
                    )
                  ) : isSheetSlide ? (
                    <div className="relative w-full">
                      {isDesktop
                        ? renderDesktopSpread(
                            isForward ? flipFlight.toPage : flipFlight.fromPage,
                            false
                          )
                        : renderMobilePage(
                            isForward ? flipFlight.toPage : flipFlight.fromPage,
                            false
                          )}
                      <motion.div
                        aria-hidden="true"
                        style={{ opacity: sheetUnderlayShadow }}
                        className="pointer-events-none absolute inset-0 z-20 bg-[#0b2723]"
                      />
                    </div>
                  ) : isDesktop && activeFrom && activeTo ? (
                    <div className="grid w-full grid-cols-2">
                      {/* Left Underlay */}
                      <div className="relative">
                        <PrintedPaperPage
                          art={isForward ? activeFrom.first : activeTo.first}
                          pageNumber={
                            (isForward ? activeFrom.start : activeTo.start) + 1
                          }
                          side="left"
                          compact={compact}
                          interactive={false}
                          onInspect={safeInspect}
                        />
                        <motion.div
                          aria-hidden="true"
                          style={{
                            opacity: leftUnderlayShadowOpacity,
                            background:
                              "linear-gradient(270deg, rgba(10,32,28,0.50) 0%, rgba(10,32,28,0.16) 52%, rgba(10,32,28,0.03) 100%)",
                          }}
                          className="pointer-events-none absolute inset-0 z-20"
                        />
                      </div>

                      {/* Right Underlay (blank cotton page if odd/unpaired!) */}
                      <div className="relative">
                        {(() => {
                          const target = isForward ? activeTo : activeFrom;
                          return target.second ? (
                            <PrintedPaperPage
                              art={target.second}
                              pageNumber={target.start + 2}
                              side="right"
                              compact={compact}
                              interactive={false}
                              onInspect={safeInspect}
                            />
                          ) : (
                            <BlankCottonPage side="right" />
                          );
                        })()}
                        <motion.div
                          aria-hidden="true"
                          style={{
                            opacity: rightUnderlayShadowOpacity,
                            background:
                              "linear-gradient(90deg, rgba(10,32,28,0.50) 0%, rgba(10,32,28,0.16) 52%, rgba(10,32,28,0.03) 100%)",
                          }}
                          className="pointer-events-none absolute inset-0 z-20"
                        />
                      </div>
                    </div>
                  ) : !isDesktop && activeFrom && activeTo ? (
                    <div className="relative w-full">
                      {renderMobilePage(
                        isForward ? flipFlight.toPage : flipFlight.fromPage,
                        false
                      )}
                      <motion.div
                        aria-hidden="true"
                        style={{
                          opacity: mobileUnderlayShadowOpacity,
                          background:
                            "linear-gradient(90deg, rgba(10,32,28,0.48) 0%, rgba(10,32,28,0.15) 56%, transparent 100%)",
                        }}
                        className="pointer-events-none absolute inset-0 z-20"
                      />
                    </div>
                  ) : null}
                </div>

                {/* 2. SUPPLE 3-SEGMENT FLEXIBLE TURNING PAPER LEAF OVERLAY */}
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
                      className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[2px] border-r border-[#dfd8c9] shadow-[22px_0_46px_-10px_rgba(8,32,28,0.42)] will-change-transform"
                    >
                      {isDesktop
                        ? renderDesktopSpread(
                            isForward ? flipFlight.fromPage : flipFlight.toPage,
                            false
                          )
                        : renderMobilePage(
                            isForward ? flipFlight.fromPage : flipFlight.toPage,
                            false
                          )}
                    </motion.div>
                  ) : isDesktop ? (
                    /* DESKTOP SUPPLE 3-SEGMENT DOUBLE-SIDED FLEXIBLE PAPER LEAF */
                    <FlexiblePaperLeaf
                      key={`flex-desk-${flipFlight.id}`}
                      flipAngle={flipAngle}
                      flipDir={flipDirVal}
                      maxAngle={maxAngle}
                      anchorLeft="50%"
                      totalWidthClass="w-[16.6667%]"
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
                            onInspect={safeInspect}
                          />
                        ) : (
                          <BlankCottonPage side="right" />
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
                          onInspect={safeInspect}
                        />
                      }
                    />
                  ) : (
                    /* MOBILE SUPPLE 3-SEGMENT SKETCHBOOK LEAF */
                    <FlexiblePaperLeaf
                      key={`flex-mob-${flipFlight.id}`}
                      flipAngle={flipAngle}
                      flipDir={flipDirVal}
                      maxAngle={maxAngle}
                      anchorLeft="0%"
                      totalWidthClass="w-[33.3334%]"
                      flexIntensity={flexIntensity}
                      frontFace={renderMobilePage(
                        isForward ? flipFlight.fromPage : flipFlight.toPage,
                        false
                      )}
                      backFace={<CottonPaperReverse />}
                    />
                  ))}
              </div>
            ) : (
              /* === MODE B: OTHER 9 CREATIVE SLIDE MODELS ON BONDED COTTON PAPER === */
              <div className="overflow-hidden rounded-[2px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${chapterId}-p-${currentPage}`}
                    style={{ transformOrigin: fallbackMotion.transformOrigin }}
                    initial={fallbackMotion.initial}
                    animate={fallbackMotion.animate}
                    exit={fallbackMotion.exit}
                    transition={fallbackMotion.transition}
                  >
                    {isDesktop
                      ? renderDesktopSpread(currentPage, true)
                      : renderMobilePage(currentPage, true)}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Right Page-Stack Thickness */}
          <div
            aria-hidden="true"
            className="book-stack-right hidden w-2.5 shrink-0 rounded-r-[2px] border-y border-r border-[#082e29]/20 sm:block"
          />
        </div>
      </div>
    </div>
  );
}
