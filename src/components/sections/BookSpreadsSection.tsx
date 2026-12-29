"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";
import {
  CaretLeft,
  CaretRight,
  BookOpen,
  MagnifyingGlassPlus,
  HandSwipeLeft,
} from "@phosphor-icons/react";
import {
  isExternalUnoptimizedUrl,
  type Artwork,
  type PortfolioSection,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { getSlideMotionConfig } from "@/lib/animations";
import {
  BrushPaintedBackground,
  type PaintedRegionVariant,
} from "@/components/sea/BrushPaintedBackground";
import {
  MarineLifeLayer,
  type MarineZone,
} from "@/components/sea/MarineLifeLayer";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

interface BookSpreadsSectionProps {
  section: PortfolioSection;
  artworks: Artwork[];
  tone: "light" | "deep";
  marineZone: MarineZone;
  brushVariant: PaintedRegionVariant;
  brushDirection: "ltr" | "rtl";
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

interface MonographFlight {
  id: number;
  fromIdx: number;
  toIdx: number;
  direction: 1 | -1;
}

const PAPER_EASE: [number, number, number, number] = [0.28, 0.08, 0.22, 1];

function MonographNotesPage({
  art,
  plateIndex,
  interactive = true,
  onInspect,
}: {
  art: Artwork;
  plateIndex: number;
  interactive?: boolean;
  onInspect: (art: Artwork) => void;
}) {
  return (
    <div className="book-paper-surface relative flex h-full w-full flex-col justify-between overflow-hidden px-6 py-6 sm:px-9 sm:py-8 md:pr-11">
      {/* Inner right spine curl shading */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-11 md:block"
        style={{
          background:
            "linear-gradient(270deg, rgba(12,38,34,0.20) 0%, rgba(12,38,34,0.06) 40%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.07] mix-blend-multiply"
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.18em] text-[#5c7872]">
          <span>PLATE {String(plateIndex + 1).padStart(2, "0")}</span>
          <span>{art.year}</span>
        </div>

        <h3 className="mt-5 font-display text-3xl font-medium leading-[1.1] text-[#15312c] sm:text-4xl">
          {art.title}
        </h3>

        <p className="mt-2 text-xs font-medium text-[#136d5f]">{art.series}</p>

        {art.description && (
          <p className="mt-4 line-clamp-5 max-w-[40ch] text-sm leading-relaxed text-[#2d5750]">
            {art.description}
          </p>
        )}
      </div>

      <div className="relative z-10 mt-6 space-y-4 border-t border-[#15312c]/12 pt-4">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#5a7c74]">
              Medium
            </span>
            <span className="mt-0.5 block truncate font-medium text-[#15312c]">
              {art.medium}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#5a7c74]">
              Dimensions
            </span>
            <span className="mt-0.5 block truncate font-medium text-[#15312c]">
              {art.dimensions}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            {art.palette.map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className="h-4 w-4 rounded-full border border-[#15312c]/15"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>

          {interactive && (
            <button
              type="button"
              data-book-control="true"
              onClick={() => onInspect(art)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#136d5f] transition-opacity hover:opacity-75"
            >
              <MagnifyingGlassPlus size={14} weight="light" />
              <span>Full Lightbox</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function MonographPlatePage({
  art,
  plateIndex,
  interactive = true,
  onInspect,
}: {
  art: Artwork;
  plateIndex: number;
  interactive?: boolean;
  onInspect: (art: Artwork) => void;
}) {
  return (
    <div className="book-paper-surface relative flex h-full w-full flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 md:pl-11">
      {/* Left inner spine curl shading bonded OVER artwork edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-11"
        style={{
          background:
            "linear-gradient(90deg, rgba(12,38,34,0.20) 0%, rgba(255,255,255,0.22) 18%, rgba(12,38,34,0.04) 45%, transparent 100%)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono tracking-[0.18em] text-[#5c7872]">
        <span>{art.year}</span>
        <span>PLATE {String(plateIndex + 1).padStart(2, "0")}</span>
      </div>

      {/* Borderless ink-bonded artwork straight on archival cotton paper */}
      <div className="relative my-4 flex flex-1 items-center justify-center">
        <button
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onInspect(art)}
          aria-label={`Inspect ${art.title} in full Lightbox`}
          className="group relative block aspect-[4/5] w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#136d5f]"
        >
          <div className="relative h-full w-full">
            <Image
              src={art.image}
              alt={art.title}
              fill
              draggable={false}
              sizes="(max-width: 768px) 88vw, 42vw"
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

      <p className="relative z-10 truncate text-right font-mono text-[10px] text-[#5c7872]">
        {art.medium}
      </p>

      {/* Continuous cotton paper grain over paper + ink */}
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.075] mix-blend-multiply"
      />
    </div>
  );
}

/**
 * Interactive Open Exhibition Art Book Monograph where each spread pairs
 * curatorial notes on the left cotton page with an ink-bonded plate on the right,
 * driven by a physical 3D double-sided hinged turning paper leaf (zero fade-in/out).
 */
export function BookSpreadsSection({
  section,
  artworks,
  tone,
  marineZone,
  brushVariant,
  brushDirection,
  showMarineLife = true,
  onInspect,
}: BookSpreadsSectionProps) {
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const flightCounterRef = useRef(0);
  const activeFlightIdRef = useRef(0);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);

  const [isDesktop, setIsDesktop] = useState(true);
  const [activeGroup, setActiveGroup] = useState<string>("all");
  const [committedIdx, setCommittedIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [flight, setFlight] = useState<MonographFlight | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    return () => {
      animRef.current?.stop();
    };
  }, []);

  const filtered = useMemo(() => {
    if (activeGroup === "all" || section.groups.length === 0) return artworks;
    return artworks.filter((a) => a.groupId === activeGroup);
  }, [artworks, activeGroup, section.groups.length]);

  useEffect(() => {
    animRef.current?.stop();
    activeFlightIdRef.current += 1;
    setCommittedIdx(0);
    setFlight(null);
  }, [activeGroup]);

  const safeIdx =
    filtered.length > 0 ? committedIdx % filtered.length : 0;
  const displayedIdx = flight ? flight.toIdx : safeIdx;
  const activeArt = filtered[safeIdx];

  const animStyle = section.slideAnimation ?? "book-turn";
  const usesTruePaperFlip =
    !reduce &&
    isDesktop &&
    (animStyle === "book-turn" || animStyle === "book-fold");

  const flipAngle = useMotionValue(0);
  const leafSkewY = useTransform(
    flipAngle,
    [-180, -90, 0],
    [0, animStyle === "book-fold" ? -2.2 : -1.0, 0]
  );
  const leftShadowOpacity = useTransform(
    flipAngle,
    [-180, -135, -90, 0],
    [0.52, 0.34, 0, 0]
  );
  const rightShadowOpacity = useTransform(
    flipAngle,
    [-180, -90, -45, 0],
    [0, 0, 0.34, 0.52]
  );
  const frontSheenOpacity = useTransform(
    flipAngle,
    [-90, -52, -16, 0],
    [0.42, 0.24, 0.08, 0]
  );
  const backSheenOpacity = useTransform(
    flipAngle,
    [-180, -164, -128, -90],
    [0, 0.08, 0.24, 0.42]
  );

  const turnTo = (target: number, forcedDir?: 1 | -1) => {
    if (filtered.length <= 1) return;
    const baseIdx = flight ? flight.toIdx : safeIdx;
    const wrapped = (target + filtered.length) % filtered.length;
    if (wrapped === baseIdx) return;

    const dir: 1 | -1 = forcedDir ?? (target > baseIdx ? 1 : -1);
    setDirection(dir);

    if (!usesTruePaperFlip) {
      setCommittedIdx(wrapped);
      return;
    }

    animRef.current?.stop();
    flightCounterRef.current += 1;
    const id = flightCounterRef.current;
    activeFlightIdRef.current = id;

    setFlight({ id, fromIdx: baseIdx, toIdx: wrapped, direction: dir });
    flipAngle.set(dir === 1 ? 0 : -180);

    animRef.current = animate(flipAngle, dir === 1 ? -180 : 0, {
      duration: animStyle === "book-fold" ? 0.66 : 0.74,
      ease: PAPER_EASE,
      onComplete: () => {
        if (activeFlightIdRef.current !== id) return;
        setCommittedIdx(wrapped);
        setFlight(null);
      },
    });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;
    touchRef.current = null;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      turnTo(dx < 0 ? displayedIdx + 1 : displayedIdx - 1, dx < 0 ? 1 : -1);
    }
  };

  const slideMotion = getSlideMotionConfig(
    animStyle,
    direction,
    Boolean(reduce)
  );

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[var(--sea-ink)]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]";
  const borderColor = isDeep
    ? "border-[#eff8f5]/18"
    : "border-[var(--sea-line)]";

  const fromArt = flight ? filtered[flight.fromIdx] : null;
  const toArt = flight ? filtered[flight.toIdx] : null;
  const isForward = flight?.direction === 1;

  return (
    <section
      id={section.id}
      data-ocean-tone={tone}
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-16 sm:py-24"
    >
      <BrushPaintedBackground
        variant={brushVariant}
        direction={brushDirection}
      />
      {showMarineLife && <MarineLifeLayer zone={marineZone} />}

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="overflow-hidden">
              <motion.h2
                initial={reduce ? false : { y: "100%", opacity: 0 }}
                whileInView={{ y: "0%", opacity: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, ease: EASE_OCEAN }}
                className={`font-display text-3xl font-medium tracking-tight sm:text-5xl ${headingColor}`}
              >
                {section.title}
              </motion.h2>
            </div>
            {section.subtitle && (
              <p className={`mt-2 max-w-[60ch] text-xs sm:text-sm ${mutedColor}`}>
                {section.subtitle}
              </p>
            )}
          </div>

          {filtered.length > 1 && (
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-xs tabular-nums ${mutedColor}`}
              >
                <BookOpen size={14} weight="light" />
                <span>
                  Spread {String(displayedIdx + 1).padStart(2, "0")} /{" "}
                  {String(filtered.length).padStart(2, "0")}
                </span>
              </span>
              <button
                type="button"
                onClick={() => turnTo(displayedIdx - 1, -1)}
                aria-label="Previous spread"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-95 ${
                  isDeep
                    ? "border-[#eff8f5]/25 bg-[#103833]/55 text-[#eff8f5] hover:border-[#f2aa5c]"
                    : "border-[#082e29]/18 bg-[#f4fbf8]/70 text-[#082e29] hover:border-[#136d5f]"
                }`}
              >
                <CaretLeft size={16} weight="light" />
              </button>
              <button
                type="button"
                onClick={() => turnTo(displayedIdx + 1, 1)}
                aria-label="Next spread"
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-95 ${
                  isDeep
                    ? "border-[#eff8f5]/25 bg-[#103833]/55 text-[#eff8f5] hover:border-[#f2aa5c]"
                    : "border-[#082e29]/18 bg-[#f4fbf8]/70 text-[#082e29] hover:border-[#136d5f]"
                }`}
              >
                <CaretRight size={16} weight="light" />
              </button>
            </div>
          )}
        </div>

        {/* Sub-Group Tabs */}
        {section.groups.length > 0 && (
          <div
            role="tablist"
            aria-label={`Chapters in ${section.title}`}
            className={`no-scrollbar mt-6 flex items-center gap-6 overflow-x-auto border-b pb-3 ${borderColor}`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeGroup === "all"}
              onClick={() => setActiveGroup("all")}
              className={`group relative shrink-0 whitespace-nowrap py-1 text-xs font-medium sm:text-sm ${
                activeGroup === "all" ? headingColor : mutedColor
              }`}
            >
              All Chapters ({artworks.length})
              <SumiBrushUnderline
                active={activeGroup === "all"}
                color={isDeep ? "#f2aa5c" : "#136d5f"}
              />
            </button>
            {section.groups.map((g) => {
              const selected = activeGroup === g.id;
              const cnt = artworks.filter((a) => a.groupId === g.id).length;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveGroup(g.id)}
                  className={`group relative shrink-0 whitespace-nowrap py-1 text-xs font-medium sm:text-sm ${
                    selected ? headingColor : mutedColor
                  }`}
                >
                  {g.title} ({cnt})
                  <SumiBrushUnderline
                    active={selected}
                    color={isDeep ? "#f2aa5c" : "#136d5f"}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Open Hardcover Cotton-Paper Monograph Stage */}
        {activeArt ? (
          <div
            className="mt-8 touch-pan-y sm:mt-10"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="mx-auto max-w-5xl">
              <div className="relative rounded-[7px] bg-gradient-to-br from-[#124c44] via-[#176157] to-[#0e3e37] p-2 shadow-[0_32px_68px_-22px_rgba(5,28,24,0.52)] sm:p-3.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-0.5 right-9 z-40 h-5 w-3 rounded-b-[2px] bg-[#e48a3b] shadow-xs sm:right-14 sm:h-6 sm:w-3.5"
                />

                <div className="relative flex items-stretch rounded-[3px] shadow-inner">
                  <div
                    aria-hidden="true"
                    className="book-stack-left hidden w-2.5 shrink-0 rounded-l-[2px] border-y border-l border-[#082e29]/20 sm:block"
                  />

                  <div
                    className="book-paper-surface relative flex-1 overflow-hidden rounded-[2px] border border-[#082e29]/18 md:overflow-visible"
                    style={{ perspective: "2200px" }}
                  >
                    {/* Sewn Center Crease */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-px -translate-x-1/2 bg-[#0e2d27]/20 md:block"
                    />

                    {/* Clickable Bottom-Right Corner Peel */}
                    {filtered.length > 1 && !flight && (
                      <button
                        type="button"
                        onClick={() => turnTo(displayedIdx + 1, 1)}
                        aria-label="Turn next monograph spread"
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

                    {usesTruePaperFlip ? (
                      <div className="relative w-full">
                        {/* Solid Underlay Spread */}
                        <div className="grid grid-cols-2 overflow-hidden rounded-[2px]">
                          <div className="relative">
                            <MonographNotesPage
                              art={
                                flight && fromArt && toArt
                                  ? isForward
                                    ? fromArt
                                    : toArt
                                  : activeArt
                              }
                              plateIndex={
                                flight
                                  ? isForward
                                    ? flight.fromIdx
                                    : flight.toIdx
                                  : safeIdx
                              }
                              interactive={!flight}
                              onInspect={onInspect}
                            />
                            {flight && (
                              <motion.div
                                aria-hidden="true"
                                style={{
                                  opacity: leftShadowOpacity,
                                  background:
                                    "linear-gradient(270deg, rgba(10,32,28,0.50) 0%, rgba(10,32,28,0.16) 52%, transparent 100%)",
                                }}
                                className="pointer-events-none absolute inset-0 z-20"
                              />
                            )}
                          </div>

                          <div className="relative">
                            <MonographPlatePage
                              art={
                                flight && fromArt && toArt
                                  ? isForward
                                    ? toArt
                                    : fromArt
                                  : activeArt
                              }
                              plateIndex={
                                flight
                                  ? isForward
                                    ? flight.toIdx
                                    : flight.fromIdx
                                  : safeIdx
                              }
                              interactive={!flight}
                              onInspect={onInspect}
                            />
                            {flight && (
                              <motion.div
                                aria-hidden="true"
                                style={{
                                  opacity: rightShadowOpacity,
                                  background:
                                    "linear-gradient(90deg, rgba(10,32,28,0.50) 0%, rgba(10,32,28,0.16) 52%, transparent 100%)",
                                }}
                                className="pointer-events-none absolute inset-0 z-20"
                              />
                            )}
                          </div>
                        </div>

                        {/* Turning 3D Double-Sided Hinged Paper Leaf */}
                        {flight && fromArt && toArt && (
                          <motion.div
                            key={`mono-leaf-${flight.id}`}
                            style={{
                              rotateY: flipAngle,
                              skewY: leafSkewY,
                              transformOrigin: "0% 50%",
                              transformStyle: "preserve-3d",
                            }}
                            className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-1/2 will-change-transform"
                          >
                            {/* Front Face (Right Plate at 0deg) */}
                            <div
                              style={{
                                backfaceVisibility: "hidden",
                                WebkitBackfaceVisibility: "hidden",
                                transform: "translateZ(1px)",
                              }}
                              className="absolute inset-0 overflow-hidden border-r border-[#dfd8c9] shadow-[0_6px_32px_rgba(8,32,28,0.24)]"
                            >
                              <MonographPlatePage
                                art={isForward ? fromArt : toArt}
                                plateIndex={
                                  isForward ? flight.fromIdx : flight.toIdx
                                }
                                interactive={false}
                                onInspect={onInspect}
                              />
                              <motion.div
                                aria-hidden="true"
                                style={{
                                  opacity: frontSheenOpacity,
                                  background:
                                    "linear-gradient(90deg, rgba(10,32,28,0.34) 0%, rgba(255,253,246,0.24) 38%, rgba(10,32,28,0.18) 100%)",
                                }}
                                className="pointer-events-none absolute inset-0 z-30"
                              />
                            </div>

                            {/* Back Face (Left Curatorial Notes at -180deg) */}
                            <div
                              style={{
                                backfaceVisibility: "hidden",
                                WebkitBackfaceVisibility: "hidden",
                                transform: "rotateY(180deg) translateZ(1px)",
                              }}
                              className="absolute inset-0 overflow-hidden border-l border-[#dfd8c9] shadow-[0_6px_32px_rgba(8,32,28,0.24)]"
                            >
                              <MonographNotesPage
                                art={isForward ? toArt : fromArt}
                                plateIndex={
                                  isForward ? flight.toIdx : flight.fromIdx
                                }
                                interactive={false}
                                onInspect={onInspect}
                              />
                              <motion.div
                                aria-hidden="true"
                                style={{
                                  opacity: backSheenOpacity,
                                  background:
                                    "linear-gradient(270deg, rgba(10,32,28,0.34) 0%, rgba(255,253,246,0.22) 38%, rgba(10,32,28,0.16) 100%)",
                                }}
                                className="pointer-events-none absolute inset-0 z-30"
                              />
                            </div>
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-[2px]">
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={activeArt.id}
                            style={{
                              transformOrigin: slideMotion.transformOrigin,
                            }}
                            initial={slideMotion.initial}
                            animate={slideMotion.animate}
                            exit={slideMotion.exit}
                            transition={slideMotion.transition}
                            className="grid grid-cols-1 md:grid-cols-2"
                          >
                            <MonographNotesPage
                              art={activeArt}
                              plateIndex={safeIdx}
                              interactive
                              onInspect={onInspect}
                            />
                            <MonographPlatePage
                              art={activeArt}
                              plateIndex={safeIdx}
                              interactive
                              onInspect={onInspect}
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    )}
                  </div>

                  <div
                    aria-hidden="true"
                    className="book-stack-right hidden w-2.5 shrink-0 rounded-r-[2px] border-y border-r border-[#082e29]/20 sm:block"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Page Turn Dots + Gesture Cue */}
            {filtered.length > 1 && (
              <div className="mt-6 flex flex-col items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] ${mutedColor}`}
                >
                  <HandSwipeLeft size={13} weight="light" />
                  <span>Flip pages with arrows, swipe, or the bottom-right corner</span>
                </span>
                <div className="flex items-center justify-center gap-2">
                  {filtered.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        turnTo(idx, idx >= displayedIdx ? 1 : -1)
                      }
                      aria-label={`Turn to ${item.title}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === displayedIdx
                          ? isDeep
                            ? "w-8 bg-[#f2aa5c]"
                            : "w-8 bg-[#136d5f]"
                          : isDeep
                          ? "w-2 bg-[#eff8f5]/30 hover:bg-[#eff8f5]/55"
                          : "w-2 bg-[#082e29]/22 hover:bg-[#082e29]/45"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            className={`mt-8 rounded-sm border px-6 py-14 text-center ${borderColor}`}
          >
            <p className={`font-display text-xl ${headingColor}`}>
              No pages in this chapter yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
