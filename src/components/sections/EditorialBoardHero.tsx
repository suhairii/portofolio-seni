"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import {
  CaretLeft,
  CaretRight,
  ArrowRight,
  BookOpen,
  Book,
  ArrowsClockwise,
} from "@phosphor-icons/react";
import type { Artwork, SiteSettings } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { getSlideMotionConfig } from "@/lib/animations";
import { SurfaceAtmosphereTop } from "@/components/sea/SurfaceAtmosphereTop";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { OceanBottleSplitHero } from "@/components/sea/OceanBottleSplitHero";
import { OceanSurfaceHorizon } from "@/components/sea/OceanSurfaceHorizon";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";
import { FlatLayBook } from "@/components/ui/FlatLayBook";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

interface EditorialBoardHeroProps {
  site: SiteSettings;
  poster?: Artwork;
  study?: Artwork;
  featuredSpread?: Artwork;
  heroArtworks: Artwork[];
  allArtworks?: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function EditorialBoardHero({
  site,
  poster,
  heroArtworks,
  allArtworks,
  onInspect,
}: EditorialBoardHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const reduce = useReducedMotion();

  const [slideIndex, setSlideIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  // Interactive book state for "book-showcase" mode
  const [bookOpen, setBookOpen] = useState(false);
  const [bookPageIdx, setBookPageIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const leftY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const rightY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  const layoutMode = site.heroLayout ?? "silk-film-ribbon";
  const alignment = site.heroAlignment ?? "split";
  const slideAnim = site.heroAnimation ?? "glide";
  const revealStyle = site.heroReveal ?? "curtain";

  const carouselItems =
    heroArtworks.length > 0 ? heroArtworks : poster ? [poster] : [];
  const leadArtwork = carouselItems[0] ?? poster;
  const safeSlideIdx =
    carouselItems.length > 0 ? slideIndex % carouselItems.length : 0;
  const activeSlideArt = carouselItems[safeSlideIdx] ?? leadArtwork;

  // Optional gentle autoplay for Hero Horizontal Carousel
  useEffect(() => {
    if (
      layoutMode !== "horizontal-carousel" ||
      !site.heroAutoPlaySeconds ||
      carouselItems.length <= 1 ||
      paused ||
      reduce
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSlideDir(1);
      setSlideIndex((prev) => (prev + 1) % carouselItems.length);
    }, site.heroAutoPlaySeconds * 1000);
    return () => window.clearInterval(timer);
  }, [
    layoutMode,
    site.heroAutoPlaySeconds,
    carouselItems.length,
    paused,
    reduce,
  ]);

  const stepSlide = (targetIdx: number) => {
    if (carouselItems.length <= 1) return;
    const wrapped = (targetIdx + carouselItems.length) % carouselItems.length;
    setSlideDir(targetIdx > safeSlideIdx ? 1 : -1);
    setSlideIndex(wrapped);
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
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      stepSlide(dx < 0 ? safeSlideIdx + 1 : safeSlideIdx - 1);
    }
  };

  const boardItems = carouselItems;
  const boardFirst = boardItems[0];
  const boardSecond = boardItems[1];
  const boardThird = boardItems[2];

  const bookPages =
    carouselItems.filter((a) => a.id !== leadArtwork?.id).length > 0
      ? carouselItems.filter((a) => a.id !== leadArtwork?.id)
      : carouselItems;
  const activeBookSpread =
    bookPages[bookPageIdx % Math.max(1, bookPages.length)] ?? leadArtwork;

  const slideMotion = getSlideMotionConfig(slideAnim, slideDir, Boolean(reduce));

  const mastheadContainerClass =
    alignment === "center"
      ? "flex flex-col items-center text-center gap-3"
      : alignment === "left"
      ? "flex flex-col items-start gap-2.5"
      : "flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end";

  // For Silk Flow Hero: prefer explicitly curated heroArtworkIds (if user picked >= 4 in Studio),
  // otherwise pass full catalog so SilkFilmstripHero evenly samples 11 varied showcase works!
  const ribbonArtworks =
    (site.heroArtworkIds?.length ?? 0) >= 4
      ? heroArtworks
      : allArtworks && allArtworks.length > 0
      ? allArtworks
      : carouselItems;
  const isSilkRibbon = layoutMode === "silk-film-ribbon";

  // V31 Signature Default Hero: Over-Under 50/50 Photorealistic Ocean Bottle Split-Shot
  // Directly integrates the sunlit sky, Rigid-Body Golden Sun, realistic ocean waterline,
  // 60fps living water canvas, interactive iridescent Art Bubbles, and 0px underwater dissolve!
  if (isSilkRibbon) {
    return (
      <section
        id="top"
        data-ocean-tone="light"
        ref={sectionRef}
        className="relative z-20 overflow-x-clip bg-transparent"
      >
        <div
          id="nav-sentinel"
          className="pointer-events-none absolute top-0 left-0 h-16 w-full"
          aria-hidden="true"
        />
        <OceanBottleSplitHero
          site={site}
          artworks={ribbonArtworks}
          onInspect={onInspect}
        />
      </section>
    );
  }

  return (
    <section
      id="top"
      data-ocean-tone="light"
      ref={sectionRef}
      className={`relative z-20 overflow-x-clip overflow-y-visible bg-transparent pt-28 pb-0 sm:pt-32 ${
        layoutMode === "minimal" ? "min-h-[56dvh]" : "min-h-[100dvh]"
      }`}
    >
      {site.showAtmosphere !== false && <SurfaceAtmosphereTop />}
      <BrushPaintedBackground variant="hero" direction="ltr" />

      <div id="nav-sentinel" className="h-1 w-full" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 pb-24 sm:px-10 sm:pb-32">
        {/* Editorial Masthead */}
        <div className="mb-8 pb-6 sm:mb-12 sm:pb-7">
          <div className={mastheadContainerClass}>
            <div className="overflow-hidden">
              <motion.h1
                initial={reduce ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.95, ease: EASE_OCEAN }}
                className="typo-hero-title font-display font-medium tracking-tight text-[var(--sea-ink)]"
              >
                {site.heroPrefix}{" "}
                <span className="inline-block pb-1 italic leading-[1.12] text-[var(--sea-emerald)]">
                  {site.heroAccent}
                </span>{" "}
                {site.heroSuffix}
              </motion.h1>
            </div>

            <div className={alignment === "split" ? "overflow-hidden sm:pb-2" : "overflow-hidden"}>
              <motion.p
                initial={reduce ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.14, ease: EASE_OCEAN }}
                className="typo-hero-sub font-medium tracking-wide text-[var(--sea-muted)]"
              >
                {site.heroSubtitle}
              </motion.p>
            </div>
          </div>

          <motion.div
            aria-hidden="true"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.05, delay: 0.12, ease: EASE_OCEAN }}
            className={`mt-6 h-px w-full bg-[var(--sea-line)] ${
              alignment === "center" ? "origin-center" : "origin-left"
            }`}
          />
        </div>

        {/* HERO MODE 1: MINIMAL */}
        {layoutMode === "minimal" ? null : !poster ? (
          <div className="rounded-sm border border-[var(--sea-line)] bg-[#f2f9fd]/70 px-6 py-16 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-medium text-[var(--sea-ink)]">
              Gallery awaits its first work
            </p>
            <p className="mt-2 text-sm text-[var(--sea-muted)]">
              Add artworks anytime from the Studio panel.
            </p>
            <Link
              href="/studio"
              className="mt-5 inline-flex items-center rounded-sm bg-[#0d567a] px-4 py-2 text-xs font-medium text-[#eef7fc] transition-colors hover:bg-[#0b4564]"
            >
              Open Studio
            </Link>
          </div>
        ) : layoutMode === "book-showcase" && activeBookSpread ? (
          /* HERO MODE 2: INTERACTIVE PRINTED ART BOOK SHOWCASE */
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <FlatLayBook
                coverImage={poster.image}
                coverTitle={poster.title}
                spreadImage={activeBookSpread.image}
                spreadTitle={activeBookSpread.title}
                spreadYear={activeBookSpread.year}
                isOpen={bookOpen}
                slideAnimation={slideAnim}
                onToggleOpen={() => setBookOpen((v) => !v)}
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sea-line)] pt-4">
                <div className="flex items-center gap-6">
                  <button
                    type="button"
                    onClick={() => setBookOpen((v) => !v)}
                    className="group relative inline-flex items-center gap-2 py-1 text-xs font-medium text-[var(--sea-ink)] transition-opacity hover:opacity-80"
                  >
                    {bookOpen ? (
                      <>
                        <Book size={15} weight="light" />
                        <span>Close Cover</span>
                      </>
                    ) : (
                      <>
                        <BookOpen size={15} weight="light" />
                        <span>Open Exhibition Folio</span>
                      </>
                    )}
                    <SumiBrushUnderline active color="#e48a3b" />
                  </button>

                  {bookPages.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setBookOpen(true);
                        setBookPageIdx((p) => (p + 1) % bookPages.length);
                      }}
                      className="group relative inline-flex items-center gap-2 py-1 text-xs font-medium text-[var(--sea-muted)] transition-colors hover:text-[var(--sea-ink)]"
                    >
                      <ArrowsClockwise size={14} weight="light" />
                      <span>Turn Page</span>
                      <SumiBrushUnderline color="#0e6e85" />
                    </button>
                  )}
                </div>

                <span className="font-mono text-xs text-[var(--sea-muted)]">
                  {bookOpen
                    ? `Page ${String(
                        (bookPageIdx % bookPages.length) + 1
                      ).padStart(2, "0")} / ${String(bookPages.length).padStart(
                        2,
                        "0"
                      )}`
                    : "Click cover to open"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <p className="text-xs font-medium text-[var(--sea-muted)]">
                {(bookOpen ? activeBookSpread : poster).series} /{" "}
                {(bookOpen ? activeBookSpread : poster).year}
              </p>
              <h2 className="font-display text-3xl font-medium leading-tight text-[var(--sea-ink)] sm:text-4xl">
                {(bookOpen ? activeBookSpread : poster).title}
              </h2>
              {(bookOpen ? activeBookSpread : poster).description && (
                <p className="max-w-[46ch] text-sm leading-relaxed text-[var(--sea-muted)]">
                  {(bookOpen ? activeBookSpread : poster).description}
                </p>
              )}
              <p className="text-xs text-[var(--sea-muted)]">
                {(bookOpen ? activeBookSpread : poster).medium}
              </p>
              <div className="flex items-center justify-between border-t border-[var(--sea-line)] pt-4">
                <div className="flex items-center gap-2">
                  {(bookOpen ? activeBookSpread : poster).palette.map(
                    (hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        className="h-5 w-5 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    )
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onInspect(bookOpen ? activeBookSpread : poster)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sea-ink)] transition-opacity hover:opacity-75"
                >
                  <span>Inspect Plate</span>
                  <ArrowRight size={13} weight="light" />
                </button>
              </div>
            </div>
          </div>
        ) : layoutMode === "horizontal-carousel" && activeSlideArt ? (
          /* HERO MODE 3: HORIZONTAL SLIDE SHOWCASE WITH SELECTABLE ANIMATION */
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{ perspective: 1100 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeSlideArt.id}
                style={{ transformOrigin: slideMotion.transformOrigin }}
                initial={slideMotion.initial}
                animate={slideMotion.animate}
                exit={slideMotion.exit}
                transition={slideMotion.transition}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                <div className="lg:col-span-8">
                  <ArtPlateReveal
                    src={activeSlideArt.image}
                    alt={activeSlideArt.title}
                    title={activeSlideArt.title}
                    meta={activeSlideArt.year}
                    aspectClass={
                      activeSlideArt.format === "poster" ||
                      activeSlideArt.format === "bookmark"
                        ? "aspect-[4/3] sm:aspect-[16/10]"
                        : "aspect-[16/9]"
                    }
                    sizes="(max-width: 1024px) 94vw, 66vw"
                    priority
                    revealStyle="none"
                    titleClassName="text-xl sm:text-2xl"
                    onClick={() => onInspect(activeSlideArt)}
                  />
                </div>

                <div className="flex flex-col gap-4 lg:col-span-4">
                  <p className="text-xs font-medium text-[var(--sea-muted)]">
                    {activeSlideArt.series} / {activeSlideArt.year}
                  </p>
                  <h2 className="font-display text-3xl font-medium leading-tight text-[var(--sea-ink)] sm:text-4xl">
                    {activeSlideArt.title}
                  </h2>
                  {activeSlideArt.description && (
                    <p className="max-w-[44ch] text-sm leading-relaxed text-[var(--sea-muted)]">
                      {activeSlideArt.description}
                    </p>
                  )}
                  <p className="text-xs text-[var(--sea-muted)]">
                    {activeSlideArt.medium}
                  </p>
                  <div className="flex items-center justify-between border-t border-[var(--sea-line)] pt-4">
                    <div className="flex items-center gap-2">
                      {activeSlideArt.palette.map((hex, i) => (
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
                      onClick={() => onInspect(activeSlideArt)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sea-ink)] hover:opacity-75"
                    >
                      <span>Inspect</span>
                      <ArrowRight size={13} weight="light" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {carouselItems.length > 1 && (
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sea-line)] pt-4">
                <div className="flex items-center gap-2">
                  {carouselItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => stepSlide(idx)}
                      aria-label={`View ${item.title}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === safeSlideIdx
                          ? "w-8 bg-[#0e6e85]"
                          : "w-2 bg-[#08263a]/22 hover:bg-[#08263a]/45"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs tabular-nums text-[var(--sea-muted)]">
                    {String(safeSlideIdx + 1).padStart(2, "0")} /{" "}
                    {String(carouselItems.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepSlide(safeSlideIdx - 1)}
                    aria-label="Previous featured artwork"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#08263a]/18 bg-[#f2f9fd]/75 text-[#08263a] transition-all hover:border-[#0e6e85] active:scale-95"
                  >
                    <CaretLeft size={16} weight="light" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSlide(safeSlideIdx + 1)}
                    aria-label="Next featured artwork"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#08263a]/18 bg-[#f2f9fd]/75 text-[#08263a] transition-all hover:border-[#0e6e85] active:scale-95"
                  >
                    <CaretRight size={16} weight="light" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : layoutMode === "split-spotlight" ? (
          /* HERO MODE 4: ASYMMETRIC SINGLE SPOTLIGHT */
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <motion.div
              style={reduce ? undefined : { y: leftY }}
              className="lg:col-span-7"
            >
              <ArtPlateReveal
                src={poster.image}
                alt={poster.title}
                title={poster.title}
                meta={poster.year}
                aspectClass={poster.aspectClass || "aspect-[3/4]"}
                sizes="(max-width: 1024px) 92vw, 56vw"
                priority
                delay={0.08}
                revealStyle={revealStyle}
                titleClassName="text-xl sm:text-2xl"
                onClick={() => onInspect(poster)}
              />
            </motion.div>

            <div className="flex flex-col gap-4 lg:col-span-5">
              <p className="text-xs font-medium text-[var(--sea-muted)]">
                {poster.series} / {poster.year}
              </p>
              <h2 className="font-display text-3xl font-medium leading-tight text-[var(--sea-ink)] sm:text-4xl">
                {poster.title}
              </h2>
              {poster.description && (
                <p className="max-w-[46ch] text-sm leading-relaxed text-[var(--sea-muted)]">
                  {poster.description}
                </p>
              )}
              <p className="text-xs text-[var(--sea-muted)]">{poster.medium}</p>
              <div className="flex items-center justify-between border-t border-[var(--sea-line)] pt-4">
                <div className="flex items-center gap-2">
                  {poster.palette.map((hex, i) => (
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
                  onClick={() => onInspect(poster)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sea-ink)] hover:opacity-75"
                >
                  <span>Inspect Plate</span>
                  <ArrowRight size={13} weight="light" />
                </button>
              </div>
            </div>
          </div>
        ) : layoutMode === "gallery-strip" ? (
          /* HERO MODE 5: CUSTOM-COUNT GALLERY STRIP (1 to 12 works) */
          <div
            className={
              boardItems.length === 1
                ? "mx-auto max-w-2xl"
                : boardItems.length === 2
                ? "mx-auto grid max-w-4xl grid-cols-1 gap-7 sm:grid-cols-2"
                : boardItems.length === 3
                ? "grid grid-cols-1 gap-7 sm:grid-cols-3"
                : "no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4 lg:gap-7"
            }
          >
            {boardItems.map((art, idx) => (
              <div
                key={art.id}
                className={`${
                  boardItems.length >= 4
                    ? "w-[76vw] shrink-0 snap-start sm:w-auto sm:shrink"
                    : ""
                } ${boardItems.length >= 4 && idx % 2 === 1 ? "lg:mt-8" : ""}`}
              >
                <ArtPlateReveal
                  src={art.image}
                  alt={art.title}
                  title={art.title}
                  meta={art.year}
                  rotation={art.rotation}
                  aspectClass={
                    boardItems.length === 1
                      ? art.aspectClass || "aspect-[4/3]"
                      : "aspect-[3/4]"
                  }
                  sizes="(max-width: 640px) 76vw, (max-width: 1024px) 46vw, 24vw"
                  priority={idx < 2}
                  delay={idx * 0.08}
                  revealStyle={revealStyle}
                  revealIndex={idx}
                  titleClassName="typo-art-title"
                  onClick={() => onInspect(art)}
                />
              </div>
            ))}
          </div>
        ) : (
          /* HERO MODE 6 (DEFAULT): ADAPTIVE EDITORIAL BOARD (1, 2, 3, 4, or many artworks!) */
          boardItems.length === 1 && boardFirst ? (
            <div className="mx-auto max-w-3xl">
              <motion.div style={reduce ? undefined : { y: leftY }}>
                <ArtPlateReveal
                  src={boardFirst.image}
                  alt={boardFirst.title}
                  title={boardFirst.title}
                  meta={boardFirst.year}
                  rotation={boardFirst.rotation}
                  aspectClass={boardFirst.aspectClass || "aspect-[4/3]"}
                  sizes="(max-width: 1024px) 92vw, 62vw"
                  priority
                  delay={0.08}
                  revealStyle={revealStyle}
                  revealIndex={0}
                  titleClassName="typo-art-title"
                  onClick={() => onInspect(boardFirst)}
                />
              </motion.div>
            </div>
          ) : boardItems.length === 2 && boardFirst && boardSecond ? (
            <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12 lg:gap-10">
              <motion.div
                style={reduce ? undefined : { y: leftY }}
                className="md:col-span-6"
              >
                <ArtPlateReveal
                  src={boardFirst.image}
                  alt={boardFirst.title}
                  title={boardFirst.title}
                  meta={boardFirst.year}
                  rotation={boardFirst.rotation}
                  aspectClass="aspect-[3/4]"
                  sizes="(max-width: 1024px) 92vw, 46vw"
                  priority
                  delay={0.08}
                  revealStyle={revealStyle}
                  revealIndex={0}
                  titleClassName="typo-art-title"
                  onClick={() => onInspect(boardFirst)}
                />
              </motion.div>
              <motion.div
                style={reduce ? undefined : { y: rightY }}
                className="md:col-span-6 md:mt-10"
              >
                <ArtPlateReveal
                  src={boardSecond.image}
                  alt={boardSecond.title}
                  title={boardSecond.title}
                  meta={boardSecond.year}
                  rotation={boardSecond.rotation}
                  aspectClass="aspect-[3/4]"
                  sizes="(max-width: 1024px) 92vw, 46vw"
                  priority
                  delay={0.18}
                  revealStyle={revealStyle}
                  revealIndex={1}
                  titleClassName="typo-art-title"
                  onClick={() => onInspect(boardSecond)}
                />
              </motion.div>
            </div>
          ) : boardItems.length === 3 && boardFirst && boardSecond && boardThird ? (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              <motion.div
                style={reduce ? undefined : { y: leftY }}
                className="lg:col-span-5"
              >
                <ArtPlateReveal
                  src={boardFirst.image}
                  alt={boardFirst.title}
                  title={boardFirst.title}
                  meta={boardFirst.year}
                  rotation={boardFirst.rotation}
                  aspectClass="aspect-[3/4]"
                  sizes="(max-width: 1024px) 92vw, 40vw"
                  priority
                  delay={0.08}
                  revealStyle={revealStyle}
                  revealIndex={0}
                  titleClassName="typo-art-title"
                  onClick={() => onInspect(boardFirst)}
                />
              </motion.div>

              <motion.div
                style={reduce ? undefined : { y: rightY }}
                className="flex flex-col gap-8 lg:col-span-7 lg:gap-10"
              >
                <ArtPlateReveal
                  src={boardSecond.image}
                  alt={boardSecond.title}
                  title={boardSecond.title}
                  meta={boardSecond.series}
                  rotation={boardSecond.rotation}
                  aspectClass="aspect-[16/9]"
                  sizes="(max-width: 1024px) 92vw, 56vw"
                  priority
                  delay={0.18}
                  revealStyle={revealStyle}
                  revealIndex={1}
                  titleClassName="typo-art-title"
                  onClick={() => onInspect(boardSecond)}
                />

                <ArtPlateReveal
                  src={boardThird.image}
                  alt={boardThird.title}
                  title={boardThird.title}
                  meta={boardThird.year}
                  rotation={boardThird.rotation}
                  aspectClass="aspect-[16/7]"
                  sizes="(max-width: 1024px) 92vw, 56vw"
                  delay={0.28}
                  revealStyle={revealStyle}
                  revealIndex={2}
                  titleClassName="typo-art-title"
                  onClick={() => onInspect(boardThird)}
                />
              </motion.div>
            </div>
          ) : (
            /* 4 to 12 Hero Artworks: Curated Editorial Multi-Plate Grid */
            <div
              className={`grid grid-cols-1 gap-7 sm:grid-cols-2 ${
                boardItems.length === 4 || boardItems.length >= 7
                  ? "lg:grid-cols-4"
                  : "lg:grid-cols-3"
              } lg:gap-8`}
            >
              {boardItems.map((art, idx) => (
                <div
                  key={art.id}
                  className={idx % 2 === 1 ? "lg:mt-8" : ""}
                >
                  <ArtPlateReveal
                    src={art.image}
                    alt={art.title}
                    title={art.title}
                    meta={art.year}
                    rotation={art.rotation}
                    aspectClass="aspect-[3/4]"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 24vw"
                    priority={idx < 3}
                    delay={Math.min(idx * 0.06, 0.36)}
                    revealStyle={revealStyle}
                    revealIndex={idx}
                    titleClassName="typo-art-title"
                    onClick={() => onInspect(art)}
                  />
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* CLEAR SKY-TO-SEA WATERLINE HORIZON RIGHT ABOVE SECTION 1 ("Traditional Arts") */}
      {site.showAtmosphere !== false && <OceanSurfaceHorizon />}
    </section>
  );
}
