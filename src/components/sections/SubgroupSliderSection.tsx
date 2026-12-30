"use client";

import { memo, useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  LayoutGroup,
  useReducedMotion,
} from "motion/react";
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
import { BookPerchedCritters } from "@/components/sea/BookUnderwaterFX";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";
import {
  BOOK_STAGE_HEIGHT_CLASS,
  EmbossedBookCover,
  PhysicalBookStage,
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

/**
 * Critically damped velvety physical spring for shared-element book gliding
 * (shelf <-> large closed <-> top mini dock) with ZERO overshoot or snap.
 */
const BOOK_MORPH_SPRING = {
  type: "spring" as const,
  stiffness: 185,
  damping: 26,
  mass: 0.95,
};

/**
 * Isolated Memoized Book Volume Card (60fps Zero-Lag Hover!):
 * - Keeps critter startle state strictly LOCAL so hovering 1 book NEVER re-renders
 *   SubgroupSliderSection, MarineLifeLayer, BrushPaintedBackground, or sibling books.
 * - Separates outer Framer Motion `layoutId` container from inner pure-CSS GPU hover
 *   lift (`hover:-translate-y-1.5`) so hover never triggers synchronous FLIP recalculation!
 */
const BookVolumeCard = memo(function BookVolumeCard({
  layoutId,
  transition,
  variantIndex,
  sectionTitle,
  chapter,
  variant,
  hintText,
  tone,
  ariaLabel,
  wrapperClassName,
  reduce,
  onSelect,
}: {
  layoutId: string;
  transition: typeof BOOK_MORPH_SPRING | { duration: number };
  variantIndex: number;
  sectionTitle: string;
  chapter: ChapterBucket;
  variant: "shelf" | "large";
  hintText: string;
  tone: "light" | "deep";
  ariaLabel: string;
  wrapperClassName: string;
  reduce: boolean;
  onSelect: () => void;
}) {
  const [fleeing, setFleeing] = useState(false);
  const [fleeCount, setFleeCount] = useState(0);

  const handleStartle = () => {
    setFleeing(true);
    setFleeCount((prev) => prev + 1);
  };

  return (
    <motion.div
      layoutId={layoutId}
      transition={transition}
      className={wrapperClassName}
    >
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={handleStartle}
        onMouseLeave={() => setFleeing(false)}
        onPointerDown={handleStartle}
        aria-label={ariaLabel}
        className={`group relative block h-full w-full cursor-pointer overflow-visible text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e48a3b] ${
          reduce
            ? ""
            : "transform-gpu transition-transform duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.985] will-change-transform"
        }`}
      >
        <BookPerchedCritters
          variantIndex={variantIndex}
          fleeing={fleeing}
          fleeCount={fleeCount}
          tone={tone}
        />
        <div className="relative z-10 h-full w-full">
          <EmbossedBookCover
            sectionTitle={sectionTitle}
            chapterTitle={chapter.title}
            coverImage={chapter.coverImage}
            coverRotation={chapter.coverRotation}
            pageCount={chapter.items.length}
            variant={variant}
            hintText={hintText}
            causticIndex={variantIndex}
            tone={tone}
          />
        </div>
      </button>
    </motion.div>
  );
});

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
  const latchTimerRef = useRef<number | null>(null);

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

  useEffect(() => {
    return () => {
      if (latchTimerRef.current !== null) {
        window.clearTimeout(latchTimerRef.current);
      }
    };
  }, []);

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

  const [bookViewMode, setBookViewMode] = useState<BookViewMode>("shelf");
  const [chapterIndex, setChapterIndex] = useState(0);
  const [chapterDirection, setChapterDirection] = useState<1 | -1>(1);
  const [artOffset, setArtOffset] = useState(0);
  const [swapDirection, setSwapDirection] = useState<1 | -1>(1);
  const pausedRef = useRef(false);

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

  const isBookCurrentlyOpen = !isBookShelfMode || bookViewMode === "open";
  const showOpenBookControls =
    !isBookShelfMode ||
    bookViewMode === "open" ||
    bookViewMode === "opening" ||
    bookViewMode === "closing";

  const clearLatchTimer = () => {
    if (latchTimerRef.current !== null) {
      window.clearTimeout(latchTimerRef.current);
      latchTimerRef.current = null;
    }
  };

  // Non-book mode chapter selector (Gallery Plate Deck / Single Masterpiece)
  const selectTabChapter = (idx: number) => {
    if (idx === safeChapterIdx) return;
    setChapterDirection(idx > safeChapterIdx ? 1 : -1);
    setChapterIndex(idx);
    setArtOffset(0);
    setSwapDirection(1);
  };

  // === SMOOTH SHARED-ELEMENT BOOKSHELF INTERACTIONS ===

  // 1. Click a closed book on shelf -> smoothly morphs & scales up into center (closed)
  //    while the other books smoothly shrink & glide up into the top mini dock!
  const handleSelectShelfBook = (idx: number) => {
    clearLatchTimer();
    setChapterDirection(idx >= safeChapterIdx ? 1 : -1);
    setChapterIndex(idx);
    setArtOffset(0);
    setSwapDirection(1);
    setBookViewMode("focused");
  };

  // 2. Click the large centered closed book -> continuous GPU 3D cover unfold -> open!
  const handleOpenFocusedBook = () => {
    if (bookViewMode !== "focused") return;
    clearLatchTimer();
    setArtOffset(0);
    setSwapDirection(1);
    if (reduce || activeItems.length === 0) {
      setBookViewMode("open");
    } else {
      setBookViewMode("opening");
    }
  };

  // 3. Click "Close Book" -> GPU 3D cover shuts -> brief latch -> smoothly glides back to shelf!
  const handleCloseBookToShelf = () => {
    if (bookViewMode === "shelf") return;
    clearLatchTimer();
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

  // 4. Click a small unopened book above:
  //    - If currently focused (closed): smoothly morphs current book UP & clicked book DOWN into center (closed)!
  //    - If currently open: smoothly shuts open hardcover FIRST, then morphs old book UP & clicked book DOWN (still closed)!
  const handleSelectMiniBook = (targetIdx: number) => {
    if (targetIdx === safeChapterIdx) return;
    clearLatchTimer();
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

  // Fires on the EXACT animation frame the 3D cover lands open (1) or shut (0)!
  const handleCoverTransitionComplete = (phase: "opening" | "closing") => {
    if (phase === "opening") {
      setBookViewMode("open");
      return;
    }

    const next = pendingAfterCloseRef.current;

    if (reduce) {
      if (next.kind === "focus") {
        setChapterDirection(next.direction);
        setChapterIndex(next.chapterIdx);
        setArtOffset(0);
        setBookViewMode("focused");
      } else {
        setBookViewMode("shelf");
      }
      return;
    }

    // Step 1: Land on the pixel-exact flat centered closed book (`focused` on the just-closed chapter)
    // so Framer Motion's `layoutId` snapshots its exact centered box without 3D distortion!
    setBookViewMode("focused");

    // Step 2: Two frames later (~45ms natural latch pause), smoothly morph via shared `layoutId`:
    // - Either old book shrinks UP to mini dock while new book glides DOWN & grows to center
    // - Or all 3 books glide smoothly back into their shelf spots!
    clearLatchTimer();
    latchTimerRef.current = window.setTimeout(() => {
      latchTimerRef.current = null;
      if (next.kind === "focus") {
        setChapterDirection(next.direction);
        setChapterIndex(next.chapterIdx);
        setArtOffset(0);
        setSwapDirection(1);
      } else {
        setBookViewMode("shelf");
      }
    }, 45);
  };

  const goToPage = (targetPage: number, forcedDir?: 1 | -1) => {
    if (totalPages <= 1) return;
    const wrapped = (targetPage + totalPages) % totalPages;
    if (wrapped === currentPage) return;
    setSwapDirection(forcedDir ?? (targetPage > currentPage ? 1 : -1));
    setArtOffset(wrapped * pageSize);
  };

  useEffect(() => {
    if (
      !section.autoPlaySeconds ||
      totalPages <= 1 ||
      reduce ||
      !isBookCurrentlyOpen
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      if (pausedRef.current) return;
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
    reduce,
    isBookCurrentlyOpen,
  ]);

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

  // Underwater sections sit below OceanSurfaceHorizon over vibrant Tropical-to-Abyssal Ocean Blue;
  // use luminous sunlit sea-foam ink so headings & subtitles maintain crisp WCAG AA contrast at every depth.
  const headingColor = isDeep
    ? "text-[#eef7fc]"
    : "text-[#f5fbff] drop-shadow-[0_1px_12px_rgba(6,36,58,0.22)]";
  const mutedColor = isDeep
    ? "text-[#c4e2f2]"
    : "text-[#daf0fa] drop-shadow-[0_1px_8px_rgba(6,36,58,0.18)]";
  const borderColor = isDeep
    ? "border-[#eef7fc]/18"
    : "border-[#eef7fc]/24";
  const activeUnderline = isDeep ? "#f2aa5c" : "#f2aa5c";
  const hoverUnderline = isDeep ? "#96e0ec" : "#c6f2f6";

  const otherBooks = chapters
    .map((ch, idx) => ({ chapter: ch, idx }))
    .filter(({ idx }) => idx !== safeChapterIdx);

  const morphTransition = reduce ? { duration: 0.01 } : BOOK_MORPH_SPRING;

  return (
    <section
      id={section.id}
      data-ocean-tone={tone}
      className="relative z-10 scroll-mt-16 overflow-x-clip overflow-y-visible bg-transparent py-16 sm:py-24"
    >
      <BrushPaintedBackground
        variant={brushVariant}
        direction={brushDirection}
      />
      {showMarineLife && <MarineLifeLayer zone={marineZone} />}

      <div
        className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10"
        onKeyDown={handleKeyDown}
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
      >
        {/* Editorial Section Heading (Fixed-height right control bar prevents header vertical jump) */}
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

          <div className="flex min-h-[40px] flex-wrap items-center justify-end gap-3 self-end sm:self-auto">
            {showOpenBookControls && (
              <motion.div
                key="open-controls"
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{
                  opacity: bookViewMode === "closing" ? 0 : 1,
                  y: 0,
                }}
                transition={{ duration: 0.3, ease: EASE_OCEAN }}
                className="flex flex-wrap items-center gap-3"
              >
                {isBookShelfMode && (
                  <button
                    type="button"
                    onClick={handleCloseBookToShelf}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                      isDeep
                        ? "border-[#f2aa5c]/55 bg-[#0e3552]/80 text-[#eef7fc] hover:border-[#f2aa5c] hover:bg-[#13496e]"
                        : "border-[#08263a]/22 bg-[#f9f7f2]/92 text-[#08263a] shadow-xs hover:border-[#0e6e85] hover:text-[#0e6e85]"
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
                        {stageMode === "book" && isDesktop
                          ? "Spread "
                          : "Page "}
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
                            ? "border-[#eef7fc]/25 bg-[#0e3552]/55 text-[#eef7fc] hover:border-[#f2aa5c] hover:text-[#f2aa5c]"
                            : "border-[#08263a]/18 bg-[#f2f9fd]/75 text-[#08263a] hover:border-[#0e6e85] hover:text-[#0e6e85]"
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
                            ? "border-[#eef7fc]/25 bg-[#0e3552]/55 text-[#eef7fc] hover:border-[#f2aa5c] hover:text-[#f2aa5c]"
                            : "border-[#08263a]/18 bg-[#f2f9fd]/75 text-[#08263a] hover:border-[#0e6e85] hover:text-[#0e6e85]"
                        }`}
                      >
                        <CaretRight size={16} weight="light" />
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {isBookShelfMode && bookViewMode === "focused" && (
              <motion.button
                key="all-books-btn"
                type="button"
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_OCEAN }}
                onClick={() => setBookViewMode("shelf")}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                  isDeep
                    ? "border-[#eef7fc]/25 bg-[#0e3552]/75 text-[#eef7fc] hover:border-[#f2aa5c]"
                    : "border-[#08263a]/20 bg-[#f9f7f2]/90 text-[#08263a] hover:border-[#0e6e85] hover:text-[#0e6e85]"
                }`}
              >
                <Books size={15} weight="light" />
                <span>All Books</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* ================================================================ */}
        {/* MODE 1 (DEFAULT): SILKY SHARED-ELEMENT HARDCOVER BOOKSHELF       */}
        {/* Continuous layoutId FLIP morphing + 0px-jump GPU cover swing!    */}
        {/* ================================================================ */}
        {isBookShelfMode ? (
          <LayoutGroup id={`bookshelf-${section.id}`}>
            <div className="mt-8 sm:mt-11">
              {/* TOP MINI UNOPENED BOOKS DOCK (persistent position across focused/opening/open/closing!) */}
              {bookViewMode !== "shelf" && otherBooks.length > 0 && (
                <div className="mb-7 flex flex-col items-center gap-2.5">
                  <motion.span
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.35 }}
                    className={`font-mono text-[10px] uppercase tracking-[0.22em] ${mutedColor}`}
                  >
                    Other Volumes (Click to Switch)
                  </motion.span>
                  <div className="no-scrollbar flex max-w-full items-stretch justify-start gap-4 overflow-x-auto px-2 py-1.5 sm:justify-center sm:gap-5">
                    {otherBooks.map(({ chapter, idx }) => (
                      <motion.div
                        key={chapter.id}
                        layoutId={`vol-${section.id}-${chapter.id}`}
                        transition={morphTransition}
                        className="aspect-[4/4.85] w-[112px] shrink-0 sm:w-[126px]"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectMiniBook(idx)}
                          aria-label={`Select closed volume ${chapter.title}`}
                          className={`group block h-full w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e48a3b] ${
                            reduce
                              ? ""
                              : "transform-gpu transition-transform duration-300 ease-out hover:-translate-y-1 active:scale-[0.97]"
                          }`}
                        >
                          <EmbossedBookCover
                            sectionTitle={section.title}
                            chapterTitle={chapter.title}
                            coverImage={chapter.coverImage}
                            coverRotation={chapter.coverRotation}
                            pageCount={chapter.items.length}
                            variant="mini"
                            tone={tone}
                          />
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* STATE A: ALL BOOKS CLOSED ON SHELF (Shared overhead sunbeam pool fuses books & water!) */}
              {bookViewMode === "shelf" && (
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-10 -top-12 -bottom-10 -z-10 rounded-[48px]"
                    style={{
                      background: isDeep
                        ? "radial-gradient(ellipse 68% 54% at 50% 24%, rgba(72, 166, 204, 0.16) 0%, rgba(28, 92, 128, 0.08) 54%, transparent 82%)"
                        : "radial-gradient(ellipse 72% 58% at 50% 22%, rgba(102, 198, 228, 0.22) 0%, rgba(44, 126, 162, 0.10) 56%, transparent 84%)",
                    }}
                  />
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
                    <BookVolumeCard
                      key={chapter.id}
                      layoutId={`vol-${section.id}-${chapter.id}`}
                      transition={morphTransition}
                      variantIndex={idx}
                      sectionTitle={section.title}
                      chapter={chapter}
                      variant="shelf"
                      hintText="Select Volume"
                      tone={tone}
                      ariaLabel={`Select ${chapter.title} hardcover volume`}
                      wrapperClassName="relative mx-auto aspect-[4/4.85] w-full max-w-[330px]"
                      reduce={Boolean(reduce)}
                      onSelect={() => handleSelectShelfBook(idx)}
                    />
                  ))}
                  </div>
                </div>
              )}

              {/* STATE B: ENLARGED CLOSED BOOK (Pixel-exact width & height match with PhysicalBookStage!) */}
              {bookViewMode === "focused" && activeChapter && (
                <div className="mx-auto max-w-5xl">
                  <BookVolumeCard
                    key={activeChapter.id}
                    layoutId={`vol-${section.id}-${activeChapter.id}`}
                    transition={morphTransition}
                    variantIndex={safeChapterIdx}
                    sectionTitle={section.title}
                    chapter={activeChapter}
                    variant="large"
                    hintText="Click Book to Open"
                    tone={tone}
                    ariaLabel={`Open ${activeChapter.title} book`}
                    wrapperClassName={`relative mx-auto w-full md:w-1/2 ${BOOK_STAGE_HEIGHT_CLASS}`}
                    reduce={Boolean(reduce)}
                    onSelect={handleOpenFocusedBook}
                  />
                </div>
              )}

              {/* STATE C: CONTINUOUS GPU OPENING / OPEN / CLOSING EXHIBITION BOOK */}
              {/* Top edge is anchored identically to Focused Closed Book (0px vertical shift!) */}
              {(bookViewMode === "opening" ||
                bookViewMode === "open" ||
                bookViewMode === "closing") &&
                activeChapter && (
                  <div>
                    {activeItems.length === 0 ? (
                      <div
                        className={`mx-auto max-w-5xl rounded-sm border px-6 py-14 text-center ${
                          isDeep
                            ? "border-[#eef7fc]/18 bg-[#0c2f4a]/40"
                            : "border-[#08263a]/14 bg-[#f2f9fd]/55"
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
                        onCoverTransitionComplete={
                          handleCoverTransitionComplete
                        }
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

                    {/* Smoothly Revealed Book Detail Plaque & Filmstrip BELOW the Book (0px top-edge jump!) */}
                    <AnimatePresence>
                      {bookViewMode === "open" && (
                        <motion.div
                          key={`open-details-${activeChapter.id}`}
                          initial={reduce ? false : { opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduce ? undefined : { opacity: 0, y: 8 }}
                          transition={{ duration: 0.38, ease: EASE_OCEAN }}
                          className="mx-auto mt-6 max-w-5xl space-y-5"
                        >
                          {/* Open Chapter Plaque */}
                          <div
                            className={`flex flex-wrap items-baseline justify-between gap-2 border-b pb-4 ${borderColor}`}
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
                          </div>

                          {/* Clickable Artwork Filmstrip & Page Dots */}
                          {activeItems.length > 1 && (
                            <div className="space-y-4">
                              <div className="no-scrollbar flex items-center justify-start gap-2 overflow-x-auto pb-1 sm:justify-center">
                                {activeItems.map((art, idx) => {
                                  const isVisibleNow =
                                    idx >= pageStart &&
                                    idx < pageStart + pageSize;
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
                                            : "scale-105 ring-2 ring-[#0e6e85] opacity-100 shadow-sm"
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
                                  {Array.from({ length: totalPages }).map(
                                    (_, idx) => {
                                      const selected = idx === currentPage;
                                      return (
                                        <button
                                          key={idx}
                                          type="button"
                                          onClick={() =>
                                            goToPage(
                                              idx,
                                              idx >= currentPage ? 1 : -1
                                            )
                                          }
                                          aria-label={`Go to page ${idx + 1}`}
                                          className={`h-1.5 rounded-full transition-all duration-300 ${
                                            selected
                                              ? isDeep
                                                ? "w-8 bg-[#f2aa5c]"
                                                : "w-8 bg-[#0e6e85]"
                                              : isDeep
                                              ? "w-2 bg-[#eef7fc]/30 hover:bg-[#eef7fc]/55"
                                              : "w-2 bg-[#08263a]/22 hover:bg-[#08263a]/45"
                                          }`}
                                        />
                                      );
                                    }
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
            </div>
          </LayoutGroup>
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
                      ? "border-[#eef7fc]/18 bg-[#0c2f4a]/40"
                      : "border-[#08263a]/14 bg-[#f2f9fd]/55"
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
                                : "scale-105 ring-2 ring-[#0e6e85] opacity-100 shadow-sm"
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
                                  : "w-8 bg-[#0e6e85]"
                                : isDeep
                                ? "w-2 bg-[#eef7fc]/30 hover:bg-[#eef7fc]/55"
                                : "w-2 bg-[#08263a]/22 hover:bg-[#08263a]/45"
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
