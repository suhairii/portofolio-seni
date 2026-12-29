"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  CaretLeft,
  CaretRight,
  ArrowRight,
  BookOpen,
  Book,
  Books,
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
import {
  EmbossedBookCover,
  PhysicalBookStage,
  SUPPLE_PAPER_EASE,
} from "@/components/ui/PhysicalBookStage";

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
  coverImage?: string;
  coverRotation?: number;
  items: Artwork[];
}

type BookViewMode = "shelf" | "focused" | "opening" | "open" | "closing";

type PendingAfterClose =
  | { kind: "shelf" }
  | { kind: "focus"; chapterIdx: number; direction: 1 | -1 };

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
  const isBookShelfMode = stageMode === "book";
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Build ordered sub-group chapters (each becomes a closed hardcover book in Book mode!)
  const chapters = useMemo<ChapterBucket[]>(() => {
    const resolveCover = (
      explicitUrl: string | undefined,
      bucketItems: Artwork[]
    ) => {
      if (explicitUrl) {
        const matched = artworks.find((a) => a.image === explicitUrl);
        return {
          coverImage: explicitUrl,
          coverRotation: matched?.rotation,
        };
      }
      return {
        coverImage: bucketItems[0]?.image,
        coverRotation: bucketItems[0]?.rotation,
      };
    };

    if (section.groups.length === 0) {
      const cov = resolveCover(undefined, artworks);
      return [
        {
          id: "all",
          title: section.title,
          description: section.subtitle,
          coverImage: cov.coverImage,
          coverRotation: cov.coverRotation,
          items: artworks,
        },
      ];
    }

    const mapped: ChapterBucket[] = section.groups.map((g) => {
      const items = artworks.filter((a) => a.groupId === g.id);
      const cov = resolveCover(g.coverImage, items);
      return {
        id: g.id,
        title: g.title,
        description: g.description,
        coverImage: cov.coverImage,
        coverRotation: cov.coverRotation,
        items,
      };
    });

    const knownIds = new Set(section.groups.map((g) => g.id));
    const unassigned = artworks.filter(
      (a) => !a.groupId || !knownIds.has(a.groupId)
    );
    if (unassigned.length > 0) {
      const cov = resolveCover(undefined, unassigned);
      mapped.push({
        id: "other-works",
        title: "More Works",
        description: "Additional artworks in this exhibition room.",
        coverImage: cov.coverImage,
        coverRotation: cov.coverRotation,
        items: unassigned,
      });
    }

    return mapped;
  }, [section, artworks]);

  // 3-state hardcover bookshelf state: shelf (all closed) -> focused (large closed) -> opening -> open -> closing
  const [bookViewMode, setBookViewMode] = useState<BookViewMode>("shelf");
  const [chapterIndex, setChapterIndex] = useState(0);
  const [chapterDirection, setChapterDirection] = useState<1 | -1>(1);
  const [artOffset, setArtOffset] = useState(0);
  const [swapDirection, setSwapDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const pendingAfterCloseRef = useRef<PendingAfterClose>({ kind: "shelf" });

  const safeChapterIdx = Math.min(chapterIndex, Math.max(0, chapters.length - 1));
  const activeChapter = chapters[safeChapterIdx];
  const activeItems = activeChapter?.items ?? [];
  const hasMultipleChapters = chapters.length > 1;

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

  const isBookCurrentlyOpen =
    !isBookShelfMode || bookViewMode === "open";
  const showOpenBookControls =
    !isBookShelfMode ||
    bookViewMode === "open" ||
    bookViewMode === "opening" ||
    bookViewMode === "closing";

  // Non-book mode chapter selector (Gallery Plate Deck / Single Masterpiece)
  const selectTabChapter = (idx: number) => {
    if (idx === safeChapterIdx) return;
    setChapterDirection(idx > safeChapterIdx ? 1 : -1);
    setChapterIndex(idx);
    setArtOffset(0);
    setSwapDirection(1);
  };

  // === BOOKSHELF INTERACTIONS (shelf -> focused large closed -> open -> close) ===

  // Click any closed book on the shelf -> enlarge it in the center (still closed!)
  const handleSelectShelfBook = (idx: number) => {
    setChapterDirection(idx >= safeChapterIdx ? 1 : -1);
    setChapterIndex(idx);
    setArtOffset(0);
    setSwapDirection(1);
    setBookViewMode("focused");
  };

  // Click the large centered closed book -> play 3D opening animation -> open!
  const handleOpenFocusedBook = () => {
    if (bookViewMode !== "focused") return;
    setArtOffset(0);
    setSwapDirection(1);
    if (reduce || activeItems.length === 0) {
      setBookViewMode("open");
    } else {
      setBookViewMode("opening");
    }
  };

  // Click "Close Book" button while book is open -> close 3D cover -> return to shelf!
  const handleCloseBookToShelf = () => {
    if (bookViewMode === "shelf") return;
    if (bookViewMode === "focused" || activeItems.length === 0) {
      setBookViewMode("shelf");
      return;
    }
    pendingAfterCloseRef.current = { kind: "shelf" };
    if (reduce) {
      setBookViewMode("shelf");
    } else {
      setBookViewMode("closing");
    }
  };

  // Click one of the small unopened books on top!
  // - If another book is currently OPEN: close it FIRST, then show clicked book as LARGE CLOSED (NOT open yet!).
  // - If currently viewing a large CLOSED book: slide directly to clicked book as LARGE CLOSED (still closed!).
  const handleSelectMiniBook = (targetIdx: number) => {
    if (targetIdx === safeChapterIdx) return;
    const dir: 1 | -1 = targetIdx > safeChapterIdx ? 1 : -1;

    if (bookViewMode === "focused" || activeItems.length === 0) {
      setChapterDirection(dir);
      setChapterIndex(targetIdx);
      setArtOffset(0);
      setSwapDirection(1);
      setBookViewMode("focused");
      return;
    }

    if (bookViewMode === "open" || bookViewMode === "opening") {
      pendingAfterCloseRef.current = {
        kind: "focus",
        chapterIdx: targetIdx,
        direction: dir,
      };
      if (reduce) {
        setChapterDirection(dir);
        setChapterIndex(targetIdx);
        setArtOffset(0);
        setBookViewMode("focused");
      } else {
        setBookViewMode("closing");
      }
      return;
    }

    if (bookViewMode === "closing") {
      pendingAfterCloseRef.current = {
        kind: "focus",
        chapterIdx: targetIdx,
        direction: dir,
      };
    }
  };

  const handleCoverTransitionComplete = (phase: "opening" | "closing") => {
    if (phase === "opening") {
      setBookViewMode("open");
      return;
    }

    const next = pendingAfterCloseRef.current;
    if (next.kind === "focus") {
      setChapterDirection(next.direction);
      setChapterIndex(next.chapterIdx);
      setArtOffset(0);
      setSwapDirection(1);
      setBookViewMode("focused");
    } else {
      setBookViewMode("shelf");
    }
  };

  // Swap artwork pages strictly INSIDE the open book
  const goToPage = (targetPage: number, forcedDir?: 1 | -1) => {
    if (totalPages <= 1) return;
    const wrapped = (targetPage + totalPages) % totalPages;
    if (wrapped === currentPage) return;
    setSwapDirection(forcedDir ?? (targetPage > currentPage ? 1 : -1));
    setArtOffset(wrapped * pageSize);
  };

  // Gentle autoplay only when book is open (or non-book stage)
  useEffect(() => {
    if (
      !section.autoPlaySeconds ||
      totalPages <= 1 ||
      paused ||
      reduce ||
      !isBookCurrentlyOpen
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
  }, [
    section.autoPlaySeconds,
    totalPages,
    pageSize,
    paused,
    reduce,
    isBookCurrentlyOpen,
  ]);

  // Touch swipe for non-book stages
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
    if (!isBookCurrentlyOpen || totalPages <= 1) return;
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

  const otherBooks = chapters
    .map((ch, idx) => ({ chapter: ch, idx }))
    .filter(({ idx }) => idx !== safeChapterIdx);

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
        {/* Editorial Section Heading (Studio-Adjustable Typography Scale) */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="overflow-hidden">
              <motion.h2
                initial={reduce ? false : { y: "100%", opacity: 0 }}
                whileInView={{ y: "0%", opacity: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, ease: EASE_OCEAN }}
                className={`typo-sec-title font-display font-medium tracking-tight ${headingColor}`}
              >
                {section.title}
              </motion.h2>
            </div>
            {section.subtitle && (
              <p className={`typo-sec-sub mt-2.5 max-w-[62ch] ${mutedColor}`}>
                {section.subtitle}
              </p>
            )}
          </div>

          {/* Right Header Controls: Only show page controls when book is open (or non-book mode) */}
          {showOpenBookControls && (
            <div className="flex flex-wrap items-center gap-3 self-end sm:self-auto">
              {isBookShelfMode && (
                <button
                  type="button"
                  onClick={handleCloseBookToShelf}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                    isDeep
                      ? "border-[#f2aa5c]/55 bg-[#103833]/80 text-[#eff8f5] hover:border-[#f2aa5c] hover:bg-[#144a43]"
                      : "border-[#082e29]/22 bg-[#f9f7f2]/92 text-[#082e29] shadow-xs hover:border-[#136d5f] hover:text-[#136d5f]"
                  }`}
                >
                  <Book size={15} weight="light" />
                  <span>Close Book</span>
                </button>
              )}

              {totalPages > 1 && (
                <>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-xs tabular-nums ${mutedColor}`}
                    aria-live="polite"
                  >
                    {stageMode === "book" && (
                      <BookOpen size={14} weight="light" />
                    )}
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
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all active:scale-95 ${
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
                      className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all active:scale-95 ${
                        isDeep
                          ? "border-[#eff8f5]/25 bg-[#103833]/55 text-[#eff8f5] hover:border-[#f2aa5c] hover:text-[#f2aa5c]"
                          : "border-[#082e29]/18 bg-[#f4fbf8]/75 text-[#082e29] hover:border-[#136d5f] hover:text-[#136d5f]"
                      }`}
                    >
                      <CaretRight size={16} weight="light" />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Focused Large-Closed State: Clean "All Books" button */}
          {isBookShelfMode && bookViewMode === "focused" && (
            <button
              type="button"
              onClick={() => setBookViewMode("shelf")}
              className={`inline-flex cursor-pointer items-center gap-1.5 self-end rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-95 sm:self-auto ${
                isDeep
                  ? "border-[#eff8f5]/25 bg-[#103833]/75 text-[#eff8f5] hover:border-[#f2aa5c]"
                  : "border-[#082e29]/20 bg-[#f9f7f2]/90 text-[#082e29] hover:border-[#136d5f] hover:text-[#136d5f]"
              }`}
            >
              <Books size={15} weight="light" />
              <span>All Books</span>
            </button>
          )}
        </div>

        {/* ================================================================ */}
        {/* MODE 1 (DEFAULT): CLOSED HARDCOVER BOOKSHELF EXPERIENCE          */}
        {/* Zero text tabs! Books start closed -> click to enlarge -> click  */}
        {/* again to open -> unopened books appear small on top!             */}
        {/* ================================================================ */}
        {isBookShelfMode ? (
          <div className="mt-8 sm:mt-11">
            {/* TOP MINI UNOPENED BOOKS DOCK (visible when a book is enlarged OR open) */}
            {bookViewMode !== "shelf" && otherBooks.length > 0 && (
              <div className="mb-7 flex flex-col items-center gap-3">
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.22em] ${mutedColor}`}
                >
                  Other Volumes (Click to Switch)
                </span>
                <div className="no-scrollbar flex max-w-full items-stretch justify-start gap-3.5 overflow-x-auto px-2 py-1.5 sm:justify-center sm:gap-5">
                  {otherBooks.map(({ chapter, idx }) => (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => handleSelectMiniBook(idx)}
                      aria-label={`Select closed volume ${chapter.title}`}
                      className="group h-[152px] w-[114px] shrink-0 cursor-pointer transition-transform duration-300 ease-out hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e48a3b] sm:h-[168px] sm:w-[128px]"
                    >
                      <EmbossedBookCover
                        sectionTitle={section.title}
                        chapterTitle={chapter.title}
                        coverImage={chapter.coverImage}
                        coverRotation={chapter.coverRotation}
                        pageCount={chapter.items.length}
                        variant="mini"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STATE A: ALL BOOKS CLOSED ON SHELF (Initial Default State!) */}
            {bookViewMode === "shelf" && (
              <div
                className={`mx-auto grid gap-7 sm:gap-9 ${
                  chapters.length === 1
                    ? "max-w-[340px] grid-cols-1"
                    : chapters.length === 2
                    ? "max-w-3xl grid-cols-1 sm:grid-cols-2"
                    : "max-w-5xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                }`}
              >
                {chapters.map((chapter, idx) => (
                  <motion.button
                    key={chapter.id}
                    type="button"
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.08,
                      ease: EASE_OCEAN,
                    }}
                    onClick={() => handleSelectShelfBook(idx)}
                    aria-label={`Select ${chapter.title} hardcover volume`}
                    className="group mx-auto aspect-[3/4.1] w-full max-w-[330px] cursor-pointer text-left transition-transform duration-500 ease-out hover:-translate-y-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e48a3b]"
                  >
                    <EmbossedBookCover
                      sectionTitle={section.title}
                      chapterTitle={chapter.title}
                      coverImage={chapter.coverImage}
                      coverRotation={chapter.coverRotation}
                      pageCount={chapter.items.length}
                      variant="shelf"
                      hintText="Select Volume"
                    />
                  </motion.button>
                ))}
              </div>
            )}

            {/* STATE B: SELECTED CLOSED BOOK ENLARGED IN CENTER (Click again to open!) */}
            {bookViewMode === "focused" && activeChapter && (
              <div className="mx-auto flex flex-col items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.button
                    key={`focused-cover-${activeChapter.id}`}
                    type="button"
                    onClick={handleOpenFocusedBook}
                    aria-label={`Open ${activeChapter.title} book`}
                    initial={
                      reduce
                        ? false
                        : {
                            opacity: 0,
                            x: chapterDirection * 72,
                            scale: 0.9,
                          }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      reduce
                        ? undefined
                        : {
                            opacity: 0,
                            x: chapterDirection * -72,
                            scale: 0.9,
                          }
                    }
                    transition={{ duration: 0.44, ease: SUPPLE_PAPER_EASE }}
                    className="group relative aspect-[3/4.05] w-full max-w-[390px] cursor-pointer text-left transition-transform duration-500 ease-out hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e48a3b] sm:max-w-[465px]"
                  >
                    <EmbossedBookCover
                      sectionTitle={section.title}
                      chapterTitle={activeChapter.title}
                      coverImage={activeChapter.coverImage}
                      coverRotation={activeChapter.coverRotation}
                      pageCount={activeChapter.items.length}
                      variant="large"
                      hintText="Click Book to Open"
                    />
                  </motion.button>
                </AnimatePresence>
              </div>
            )}

            {/* STATE C: OPENING / OPEN / CLOSING FULL EXHIBITION BOOK */}
            {(bookViewMode === "opening" ||
              bookViewMode === "open" ||
              bookViewMode === "closing") &&
              activeChapter && (
                <div>
                  {/* Book Chapter Details Revealed ONLY When Opened! */}
                  <motion.div
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{
                      opacity: bookViewMode === "closing" ? 0 : 1,
                      y: 0,
                    }}
                    transition={{ duration: 0.35, ease: EASE_OCEAN }}
                    className="mx-auto mb-5 flex max-w-5xl flex-wrap items-baseline justify-between gap-2"
                  >
                    <div>
                      <h3
                        className={`typo-book-title font-display font-medium ${headingColor}`}
                      >
                        {activeChapter.title}
                      </h3>
                      {activeChapter.description && (
                        <p
                          className={`typo-sec-sub mt-0.5 max-w-[58ch] ${mutedColor}`}
                        >
                          {activeChapter.description}
                        </p>
                      )}
                    </div>

                    {totalPages > 1 && (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs ${mutedColor}`}
                      >
                        <HandSwipeLeft size={15} weight="light" />
                        <span>Drag or flip pages</span>
                      </span>
                    )}
                  </motion.div>

                  {activeItems.length === 0 ? (
                    <div
                      className={`mx-auto max-w-5xl rounded-sm border px-6 py-14 text-center ${
                        isDeep
                          ? "border-[#eff8f5]/18 bg-[#10342f]/40"
                          : "border-[#082e29]/14 bg-[#f4fbf8]/55"
                      }`}
                    >
                      <p className={`font-display text-xl ${headingColor}`}>
                        No artworks in {activeChapter.title} yet.
                      </p>
                    </div>
                  ) : (
                    <PhysicalBookStage
                      chapterId={`${section.id}-${activeChapter.id}`}
                      chapterTitle={activeChapter.title}
                      sectionTitle={section.title}
                      coverImage={activeChapter.coverImage}
                      coverRotation={activeChapter.coverRotation}
                      chapterDirection={chapterDirection}
                      coverTransition={
                        bookViewMode === "opening"
                          ? "opening"
                          : bookViewMode === "closing"
                          ? "closing"
                          : null
                      }
                      onCoverTransitionComplete={handleCoverTransitionComplete}
                      items={activeItems}
                      currentPage={currentPage}
                      totalPages={totalPages}
                      pageSize={pageSize}
                      isDesktop={isDesktop}
                      slideAnimation={section.slideAnimation ?? "book-turn"}
                      swapDirection={swapDirection}
                      onTurnPage={(target, dir) => goToPage(target, dir)}
                      onInspect={onInspect}
                    />
                  )}

                  {/* Clickable Artwork Filmstrip & Page Dots (shown when book is open) */}
                  {bookViewMode === "open" && activeItems.length > 1 && (
                    <div className="mx-auto mt-7 max-w-5xl space-y-4">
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
                                unoptimized={isExternalUnoptimizedUrl(
                                  art.image
                                )}
                                className="object-cover"
                              />
                            </button>
                          );
                        })}
                      </div>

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
              )}
          </div>
        ) : (
          /* ================================================================ */
          /* MODE 2 & 3: GALLERY PLATE DECK / SINGLE MASTERPIECE              */
          /* ================================================================ */
          <>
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
                      onClick={() => selectTabChapter(idx)}
                      className={`typo-nav-link group relative shrink-0 whitespace-nowrap py-1 font-medium transition-colors ${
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
                        className={`ml-1.5 text-xs tabular-nums ${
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

            {hasMultipleChapters && activeChapter && (
              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3
                    className={`typo-book-title font-display font-medium ${headingColor}`}
                  >
                    {activeChapter.title}
                  </h3>
                  {activeChapter.description && (
                    <p
                      className={`typo-sec-sub mt-0.5 max-w-[58ch] ${mutedColor}`}
                    >
                      {activeChapter.description}
                    </p>
                  )}
                </div>

                {totalPages > 1 && (
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs ${mutedColor}`}
                  >
                    <HandSwipeLeft size={14} weight="light" />
                    <span>Swipe or flip plates</span>
                  </span>
                )}
              </div>
            )}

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
              ) : stageMode === "single" ? (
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
                          rotation={visiblePageItems[0].rotation}
                          aspectClass={resolveCardAspectClass(
                            visiblePageItems[0],
                            section.cardAspect
                          )}
                          sizes="(max-width: 1024px) 92vw, 56vw"
                          revealStyle="none"
                          titleClassName="typo-art-title"
                          tone={tone}
                          onClick={() => onInspect(visiblePageItems[0])}
                        />
                      </div>

                      <div className="flex flex-col gap-4 lg:col-span-5">
                        <p className={`typo-art-meta font-medium ${mutedColor}`}>
                          {visiblePageItems[0].series} /{" "}
                          {visiblePageItems[0].year}
                        </p>
                        <h4
                          className={`typo-book-title font-display font-medium ${headingColor}`}
                        >
                          {visiblePageItems[0].title}
                        </h4>
                        {visiblePageItems[0].description && (
                          <p
                            className={`typo-sec-sub max-w-[46ch] ${mutedColor}`}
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
                            <span>Inspect</span>
                            <ArrowRight size={13} weight="light" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              ) : (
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
                          rotation={art.rotation}
                          aspectClass={resolveCardAspectClass(
                            art,
                            section.cardAspect
                          )}
                          sizes="(max-width: 768px) 92vw, 31vw"
                          revealStyle={revealStyle}
                          revealIndex={idx}
                          titleClassName="typo-art-title"
                          softShadow
                          tone={tone}
                          onClick={() => onInspect(art)}
                        />
                      </article>
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}

              {activeItems.length > 1 && (
                <div className="mx-auto mt-7 max-w-5xl space-y-4">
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
          </>
        )}
      </div>
    </section>
  );
}
