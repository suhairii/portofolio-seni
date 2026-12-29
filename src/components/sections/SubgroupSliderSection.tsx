"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  CaretLeft,
  CaretRight,
  ArrowRight,
  BookOpen,
  MagnifyingGlassPlus,
  HandSwipeLeft,
} from "@phosphor-icons/react";
import {
  isExternalUnoptimizedUrl,
  resolveCardAspectClass,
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
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface SubgroupSliderSectionProps {
  section: PortfolioSection;
  artworks: Artwork[];
  tone: "light" | "deep";
  marineZone: MarineZone;
  brushVariant: PaintedRegionVariant;
  brushDirection: "ltr" | "rtl";
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

interface ChapterBucket {
  id: string;
  title: string;
  description?: string;
  items: Artwork[];
}

function BookPlatePage({
  art,
  pageNumber,
  side,
  onInspect,
}: {
  art: Artwork;
  pageNumber: number;
  side: "left" | "right";
  onInspect: (art: Artwork) => void;
}) {
  return (
    <div
      className={`flex h-full flex-col justify-between bg-[#f8fcfa] p-4 sm:p-6 lg:p-8 ${
        side === "left"
          ? "md:border-r md:border-[#082e29]/10 md:pr-8 lg:pr-10"
          : "md:pl-8 lg:pl-10"
      }`}
    >
      {/* Top plate index */}
      <div className="mb-3 flex items-center justify-between text-[10px] font-mono tracking-wider text-[#46756d]">
        <span>PLATE {String(pageNumber).padStart(2, "0")}</span>
        <span>{art.year}</span>
      </div>

      {/* Uncropped Matted Exhibition Plate (fits portrait, square & landscape gracefully) */}
      <button
        type="button"
        onClick={() => onInspect(art)}
        aria-label={`Inspect ${art.title} in full Lightbox`}
        className="group relative flex aspect-[10/11] w-full items-center justify-center overflow-hidden rounded-[2px] border border-[#082e29]/10 bg-[#e9f3ef] p-2.5 transition-colors hover:border-[#136d5f]/40 sm:p-3.5"
      >
        <div className="relative h-full w-full">
          <Image
            src={art.image}
            alt={art.title}
            fill
            sizes="(max-width: 768px) 84vw, 40vw"
            unoptimized={isExternalUnoptimizedUrl(art.image)}
            className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.025]"
          />
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#082e29]/70 text-[#eff8f5] opacity-0 backdrop-blur-xs transition-opacity duration-300 group-hover:opacity-100"
        >
          <MagnifyingGlassPlus size={14} weight="light" />
        </span>
      </button>

      {/* Bottom Book Plate Caption & Pigment Swatches */}
      <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#082e29]/10 pt-3">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onInspect(art)}
            className="block max-w-full truncate text-left font-display text-xl font-medium leading-snug text-[#082e29] transition-colors hover:text-[#136d5f] sm:text-2xl"
          >
            {art.title}
          </button>
          <p className="mt-0.5 truncate text-[11px] text-[#3a6860]">
            {art.medium}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 pb-0.5">
          {art.palette.map((hex, i) => (
            <span
              key={`${hex}-${i}`}
              className="h-3 w-3 rounded-full border border-[#082e29]/15"
              style={{ backgroundColor: hex }}
              title={hex}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function BookNotesPage({
  art,
  chapterTitle,
  totalInChapter,
  onInspect,
}: {
  art: Artwork;
  chapterTitle: string;
  totalInChapter: number;
  onInspect: (art: Artwork) => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between bg-[#f4faf7] p-6 sm:p-8 lg:p-10 md:pl-10">
      <div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#136d5f]">
          {chapterTitle} · {totalInChapter}{" "}
          {totalInChapter === 1 ? "Work" : "Works"}
        </span>

        <h4 className="mt-5 font-display text-3xl font-medium leading-[1.1] text-[#082e29] sm:text-4xl">
          {art.title}
        </h4>

        <p className="mt-2 text-xs font-medium text-[#3b6a62]">
          {art.series} / {art.year}
        </p>

        {art.description && (
          <p className="mt-5 max-w-[40ch] text-sm leading-relaxed text-[#2b5b53]">
            {art.description}
          </p>
        )}
      </div>

      <div className="mt-8 space-y-4 border-t border-[#082e29]/12 pt-5">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#4e7c74]">
              Medium
            </span>
            <span className="mt-0.5 block font-medium text-[#082e29]">
              {art.medium}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#4e7c74]">
              Dimensions
            </span>
            <span className="mt-0.5 block font-medium text-[#082e29]">
              {art.dimensions}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            {art.palette.map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className="h-5 w-5 rounded-full border border-[#082e29]/15"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => onInspect(art)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#136d5f] transition-opacity hover:opacity-75"
          >
            <span>Inspect Plate</span>
            <ArrowRight size={13} weight="light" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function SubgroupSliderSection({
  section,
  artworks,
  tone,
  marineZone,
  brushVariant,
  brushDirection,
  showMarineLife = true,
  onInspect,
}: SubgroupSliderSectionProps) {
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const stageMode = section.artworkStage ?? "book";
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Build ordered sub-group chapters (tabs ONLY switch chapters; swiping swaps artworks INSIDE the active chapter!)
  const chapters = useMemo<ChapterBucket[]>(() => {
    if (section.groups.length === 0) {
      return [
        {
          id: "all",
          title: section.title,
          description: section.subtitle,
          items: artworks,
        },
      ];
    }

    const mapped: ChapterBucket[] = section.groups.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.description,
      items: artworks.filter((a) => a.groupId === g.id),
    }));

    const knownIds = new Set(section.groups.map((g) => g.id));
    const unassigned = artworks.filter(
      (a) => !a.groupId || !knownIds.has(a.groupId)
    );
    if (unassigned.length > 0) {
      mapped.push({
        id: "other-works",
        title: "More Works",
        description: "Additional artworks in this exhibition room.",
        items: unassigned,
      });
    }

    return mapped;
  }, [section, artworks]);

  const [chapterIndex, setChapterIndex] = useState(0);
  const [artOffset, setArtOffset] = useState(0);
  const [swapDirection, setSwapDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const safeChapterIdx = Math.min(chapterIndex, Math.max(0, chapters.length - 1));
  const activeChapter = chapters[safeChapterIdx];
  const activeItems = activeChapter?.items ?? [];
  const hasMultipleChapters = chapters.length > 1;

  // Determine how many artworks sit on each swipable page/spread
  const pageSize =
    stageMode === "single"
      ? 1
      : stageMode === "book"
      ? isDesktop
        ? 2
        : 1
      : isDesktop
      ? Math.min(section.columns, 3)
      : 1;

  const totalPages = Math.max(1, Math.ceil(activeItems.length / pageSize));
  const currentPage = Math.min(
    Math.floor(artOffset / pageSize),
    totalPages - 1
  );
  const pageStart = currentPage * pageSize;
  const visiblePageItems = activeItems.slice(pageStart, pageStart + pageSize);

  // Reset to page 1 when switching chapters
  const selectChapter = (idx: number) => {
    if (idx === safeChapterIdx) return;
    setChapterIndex(idx);
    setArtOffset(0);
    setSwapDirection(1);
  };

  // Swap artwork pages strictly INSIDE the current sub-group chapter
  const goToPage = (targetPage: number, forcedDir?: 1 | -1) => {
    if (totalPages <= 1) return;
    const wrapped = (targetPage + totalPages) % totalPages;
    if (wrapped === currentPage) return;
    setSwapDirection(forcedDir ?? (targetPage > currentPage ? 1 : -1));
    setArtOffset(wrapped * pageSize);
  };

  // Optional gentle autoplay turns artwork pages inside the current chapter
  useEffect(() => {
    if (
      !section.autoPlaySeconds ||
      totalPages <= 1 ||
      paused ||
      reduce
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSwapDirection(1);
      setArtOffset((prev) => {
        const nextPage = (Math.floor(prev / pageSize) + 1) % totalPages;
        return nextPage * pageSize;
      });
    }, section.autoPlaySeconds * 1000);
    return () => window.clearInterval(timer);
  }, [section.autoPlaySeconds, totalPages, pageSize, paused, reduce]);

  // Touch swipe swaps ARTWORKS inside the current sub-group (NEVER jumps to another sub-group!)
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (totalPages <= 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (totalPages <= 1 || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) {
        goToPage(currentPage + 1, 1);
      } else {
        goToPage(currentPage - 1, -1);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (totalPages <= 1) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToPage(currentPage + 1, 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPage(currentPage - 1, -1);
    }
  };

  const swapMotion = getSlideMotionConfig(
    section.slideAnimation ?? "book-turn",
    swapDirection,
    Boolean(reduce)
  );
  const revealStyle = section.revealAnimation ?? "curtain";

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[var(--sea-ink)]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]";
  const borderColor = isDeep
    ? "border-[#eff8f5]/18"
    : "border-[var(--sea-line)]";
  const activeUnderline = isDeep ? "#f2aa5c" : "#136d5f";
  const hoverUnderline = isDeep ? "#a8e6d8" : "#136d5f";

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

      <div
        className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10"
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Editorial Section Heading */}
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

          {/* Page / Artwork Swap Controls (strictly inside active sub-group) */}
          {totalPages > 1 && (
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span
                className={`inline-flex items-center gap-1.5 font-mono text-xs tabular-nums ${mutedColor}`}
                aria-live="polite"
              >
                {stageMode === "book" && <BookOpen size={14} weight="light" />}
                <span>
                  {stageMode === "book" && isDesktop ? "Spread " : "Page "}
                  {String(currentPage + 1).padStart(2, "0")} /{" "}
                  {String(totalPages).padStart(2, "0")}
                </span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1, -1)}
                  aria-label={`Previous page in ${activeChapter?.title}`}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-95 ${
                    isDeep
                      ? "border-[#eff8f5]/25 bg-[#103833]/55 text-[#eff8f5] hover:border-[#f2aa5c] hover:text-[#f2aa5c]"
                      : "border-[#082e29]/18 bg-[#f4fbf8]/75 text-[#082e29] hover:border-[#136d5f] hover:text-[#136d5f]"
                  }`}
                >
                  <CaretLeft size={16} weight="light" />
                </button>
                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1, 1)}
                  aria-label={`Next page in ${activeChapter?.title}`}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-95 ${
                    isDeep
                      ? "border-[#eff8f5]/25 bg-[#103833]/55 text-[#eff8f5] hover:border-[#f2aa5c] hover:text-[#f2aa5c]"
                      : "border-[#082e29]/18 bg-[#f4fbf8]/75 text-[#082e29] hover:border-[#136d5f] hover:text-[#136d5f]"
                  }`}
                >
                  <CaretRight size={16} weight="light" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sub-Group Chapter Tabs (click/tap only; swiping never hijacks these!) */}
        {hasMultipleChapters && (
          <div
            role="tablist"
            aria-label={`${section.title} chapters`}
            className={`no-scrollbar mt-7 flex items-center gap-6 overflow-x-auto border-b pb-3 sm:mt-8 sm:gap-8 ${borderColor}`}
          >
            {chapters.map((chapter, idx) => {
              const selected = idx === safeChapterIdx;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectChapter(idx)}
                  className={`group relative shrink-0 whitespace-nowrap py-1 text-xs font-medium transition-colors sm:text-sm ${
                    selected
                      ? isDeep
                        ? "text-[#ffffff]"
                        : "text-[var(--sea-ink)]"
                      : isDeep
                      ? "text-[#b6dbd1] hover:text-[#ffffff]"
                      : "text-[var(--sea-muted)] hover:text-[var(--sea-ink)]"
                  }`}
                >
                  <span>{chapter.title}</span>
                  <span
                    className={`ml-1.5 text-[11px] tabular-nums ${
                      selected
                        ? isDeep
                          ? "text-[#f2aa5c]"
                          : "text-[var(--sea-emerald)]"
                        : "opacity-65"
                    }`}
                  >
                    ({chapter.items.length})
                  </span>
                  <SumiBrushUnderline
                    active={selected}
                    color={selected ? activeUnderline : hoverUnderline}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Active Chapter Sub-Header */}
        {hasMultipleChapters && activeChapter && (
          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3
                className={`font-display text-2xl font-medium sm:text-3xl ${headingColor}`}
              >
                {activeChapter.title}
              </h3>
              {activeChapter.description && (
                <p className={`mt-0.5 max-w-[58ch] text-xs sm:text-sm ${mutedColor}`}>
                  {activeChapter.description}
                </p>
              )}
            </div>

            {totalPages > 1 && (
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] ${mutedColor}`}
              >
                <HandSwipeLeft size={14} weight="light" />
                <span>Swipe or flip pages</span>
              </span>
            )}
          </div>
        )}

        {/* ARTWORK SWAP STAGE (Swipe here swaps artworks INSIDE this chapter!) */}
        <div
          className="mt-6 touch-pan-y sm:mt-8"
          style={{ perspective: 1350 }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {activeItems.length === 0 ? (
            <div
              className={`rounded-sm border px-6 py-14 text-center ${
                isDeep
                  ? "border-[#eff8f5]/18 bg-[#10342f]/40"
                  : "border-[#082e29]/14 bg-[#f4fbf8]/55"
              }`}
            >
              <p className={`font-display text-xl ${headingColor}`}>
                No artworks in {activeChapter?.title} yet.
              </p>
            </div>
          ) : stageMode === "book" ? (
            /* STAGE MODE 1 (DEFAULT): OPEN EXHIBITION ART BOOK WITH SWIPEABLE PAGE TURNS */
            <div className="mx-auto max-w-5xl">
              {/* Outer Linen Hardcover Binding Frame */}
              <div className="relative rounded-[6px] bg-gradient-to-br from-[#124c44] via-[#176157] to-[#0f423b] p-2 shadow-[0_28px_60px_-20px_rgba(5,28,24,0.45)] sm:p-3.5">
                {/* Warm gold silk bookmark ribbon detail at top-right */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-0.5 right-9 z-30 h-5 w-3 rounded-b-[2px] bg-[#e48a3b] shadow-xs sm:right-14 sm:h-6 sm:w-3.5"
                />

                {/* Quick Side Page-Turn Buttons flanking the Book on Desktop */}
                {totalPages > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage - 1, -1)}
                      aria-label={`Turn to previous page in ${activeChapter?.title}`}
                      className="hidden lg:inline-flex absolute -left-5 top-1/2 z-30 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#082e29]/18 bg-[#f8fcfa]/95 text-[#082e29] shadow-lg backdrop-blur-xs transition-all hover:scale-105 hover:border-[#136d5f] hover:text-[#136d5f] active:scale-95"
                    >
                      <CaretLeft size={18} weight="bold" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage + 1, 1)}
                      aria-label={`Turn to next page in ${activeChapter?.title}`}
                      className="hidden lg:inline-flex absolute -right-5 top-1/2 z-30 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#082e29]/18 bg-[#f8fcfa]/95 text-[#082e29] shadow-lg backdrop-blur-xs transition-all hover:scale-105 hover:border-[#136d5f] hover:text-[#136d5f] active:scale-95"
                    >
                      <CaretRight size={18} weight="bold" />
                    </button>
                  </>
                )}

                {/* Layered paper edge hint on left & right of open book */}
                <div className="relative overflow-hidden rounded-[3px] border border-[#082e29]/15 bg-[#f8fcfa] shadow-inner">
                  {/* Center Book Spine Gutter Shadow (Desktop 2-page spread) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-14 -translate-x-1/2 md:block"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent 0%, rgba(8,46,41,0.08) 38%, rgba(8,46,41,0.22) 50%, rgba(255,255,255,0.45) 58%, transparent 100%)",
                    }}
                  />
                  {/* Left Bound Spine Shadow (Mobile single-page sketchbook feel) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-20 w-5 md:hidden"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(8,46,41,0.18) 0%, rgba(8,46,41,0.05) 55%, transparent 100%)",
                    }}
                  />

                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`${activeChapter.id}-page-${currentPage}`}
                      style={{ transformOrigin: swapMotion.transformOrigin }}
                      initial={swapMotion.initial}
                      animate={swapMotion.animate}
                      exit={swapMotion.exit}
                      transition={swapMotion.transition}
                      className="grid grid-cols-1 md:grid-cols-2"
                    >
                      {visiblePageItems.length >= 2 ? (
                        <>
                          <BookPlatePage
                            art={visiblePageItems[0]}
                            pageNumber={pageStart + 1}
                            side="left"
                            onInspect={onInspect}
                          />
                          <BookPlatePage
                            art={visiblePageItems[1]}
                            pageNumber={pageStart + 2}
                            side="right"
                            onInspect={onInspect}
                          />
                        </>
                      ) : visiblePageItems[0] ? (
                        isDesktop ? (
                          /* Single remaining artwork on Desktop spread -> Plate left + Curatorial Story right! */
                          <>
                            <BookPlatePage
                              art={visiblePageItems[0]}
                              pageNumber={pageStart + 1}
                              side="left"
                              onInspect={onInspect}
                            />
                            <BookNotesPage
                              art={visiblePageItems[0]}
                              chapterTitle={activeChapter.title}
                              totalInChapter={activeItems.length}
                              onInspect={onInspect}
                            />
                          </>
                        ) : (
                          /* Mobile single page -> Clean crisp full-width page card! */
                          <BookPlatePage
                            art={visiblePageItems[0]}
                            pageNumber={pageStart + 1}
                            side="left"
                            onInspect={onInspect}
                          />
                        )
                      ) : null}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          ) : stageMode === "single" ? (
            /* STAGE MODE 2: SINGLE MASTERPIECE SWAP */
            <AnimatePresence mode="wait" initial={false}>
              {visiblePageItems[0] && (
                <motion.div
                  key={`${activeChapter.id}-single-${visiblePageItems[0].id}`}
                  style={{ transformOrigin: swapMotion.transformOrigin }}
                  initial={swapMotion.initial}
                  animate={swapMotion.animate}
                  exit={swapMotion.exit}
                  transition={swapMotion.transition}
                  className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
                >
                  <div className="lg:col-span-7">
                    <ArtPlateReveal
                      src={visiblePageItems[0].image}
                      alt={visiblePageItems[0].title}
                      title={visiblePageItems[0].title}
                      meta={visiblePageItems[0].year}
                      aspectClass={resolveCardAspectClass(
                        visiblePageItems[0],
                        section.cardAspect
                      )}
                      sizes="(max-width: 1024px) 92vw, 56vw"
                      revealStyle="none"
                      titleClassName="text-xl sm:text-2xl"
                      tone={tone}
                      onClick={() => onInspect(visiblePageItems[0])}
                    />
                  </div>

                  <div className="flex flex-col gap-4 lg:col-span-5">
                    <p className={`text-xs font-medium ${mutedColor}`}>
                      {visiblePageItems[0].series} / {visiblePageItems[0].year}
                    </p>
                    <h4
                      className={`font-display text-3xl font-medium leading-tight sm:text-4xl ${headingColor}`}
                    >
                      {visiblePageItems[0].title}
                    </h4>
                    {visiblePageItems[0].description && (
                      <p
                        className={`max-w-[46ch] text-sm leading-relaxed ${mutedColor}`}
                      >
                        {visiblePageItems[0].description}
                      </p>
                    )}
                    <div
                      className={`border-t pt-4 text-xs ${borderColor} ${mutedColor}`}
                    >
                      <p>{visiblePageItems[0].medium}</p>
                      {visiblePageItems[0].dimensions &&
                        visiblePageItems[0].dimensions !== "Variable" && (
                          <p className="mt-1 opacity-85">
                            {visiblePageItems[0].dimensions}
                          </p>
                        )}
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        {visiblePageItems[0].palette.map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            className="h-5 w-5 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspect(visiblePageItems[0])}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium hover:opacity-75 ${headingColor}`}
                      >
                        <span>Inspect Plate</span>
                        <ArrowRight size={13} weight="light" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          ) : (
            /* STAGE MODE 3: FLOATING GALLERY PLATE SWAP DECK */
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${activeChapter.id}-cards-${currentPage}`}
                style={{ transformOrigin: swapMotion.transformOrigin }}
                initial={swapMotion.initial}
                animate={swapMotion.animate}
                exit={swapMotion.exit}
                transition={swapMotion.transition}
                className={`grid grid-cols-1 gap-7 lg:gap-9 ${
                  visiblePageItems.length === 1
                    ? "mx-auto max-w-2xl"
                    : visiblePageItems.length === 2
                    ? "md:grid-cols-2"
                    : "md:grid-cols-3"
                }`}
              >
                {visiblePageItems.map((art, idx) => (
                  <article key={art.id}>
                    <ArtPlateReveal
                      src={art.image}
                      alt={art.title}
                      title={art.title}
                      meta={art.year}
                      aspectClass={resolveCardAspectClass(
                        art,
                        section.cardAspect
                      )}
                      sizes="(max-width: 768px) 92vw, 31vw"
                      revealStyle={revealStyle}
                      revealIndex={idx}
                      titleClassName="text-lg sm:text-xl"
                      softShadow
                      tone={tone}
                      onClick={() => onInspect(art)}
                    />
                  </article>
                ))}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Clickable Artwork Filmstrip & Page Dots inside Current Chapter */}
          {activeItems.length > 1 && (
            <div className="mx-auto mt-7 max-w-5xl space-y-4">
              {/* Compact Thumbnail Strip to jump straight to any artwork inside this chapter */}
              <div className="no-scrollbar flex items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
                {activeItems.map((art, idx) => {
                  const isVisibleNow =
                    idx >= pageStart && idx < pageStart + pageSize;
                  const targetPage = Math.floor(idx / pageSize);
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() =>
                        goToPage(
                          targetPage,
                          targetPage >= currentPage ? 1 : -1
                        )
                      }
                      aria-label={`Jump to ${art.title}`}
                      className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-[3px] transition-all duration-300 sm:h-14 sm:w-14 ${
                        isVisibleNow
                          ? isDeep
                            ? "scale-105 ring-2 ring-[#f2aa5c] opacity-100"
                            : "scale-105 ring-2 ring-[#136d5f] opacity-100 shadow-sm"
                          : "opacity-50 hover:opacity-90"
                      }`}
                    >
                      <Image
                        src={art.image}
                        alt={art.title}
                        fill
                        sizes="56px"
                        unoptimized={isExternalUnoptimizedUrl(art.image)}
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Clean Page Dots */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const selected = idx === currentPage;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          goToPage(idx, idx >= currentPage ? 1 : -1)
                        }
                        aria-label={`Go to page ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          selected
                            ? isDeep
                              ? "w-8 bg-[#f2aa5c]"
                              : "w-8 bg-[#136d5f]"
                            : isDeep
                            ? "w-2 bg-[#eff8f5]/30 hover:bg-[#eff8f5]/55"
                            : "w-2 bg-[#082e29]/22 hover:bg-[#082e29]/45"
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
