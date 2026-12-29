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
import { MarineLifeLayer } from "@/components/sea/MarineLifeLayer";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";
import { FlatLayBook } from "@/components/ui/FlatLayBook";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

interface EditorialBoardHeroProps {
  site: SiteSettings;
  poster?: Artwork;
  study?: Artwork;
  featuredSpread?: Artwork;
  heroArtworks: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function EditorialBoardHero({
  site,
  poster,
  study,
  featuredSpread,
  heroArtworks,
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

  const layoutMode = site.heroLayout ?? "triptych";
  const alignment = site.heroAlignment ?? "split";
  const slideAnim = site.heroAnimation ?? "glide";
  const revealStyle = site.heroReveal ?? "curtain";

  const carouselItems = heroArtworks.length > 0 ? heroArtworks : poster ? [poster] : [];
  const safeSlideIdx =
    carouselItems.length > 0 ? slideIndex % carouselItems.length : 0;
  const activeSlideArt = carouselItems[safeSlideIdx] ?? poster;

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

  const showStudy =
    layoutMode === "triptych" && Boolean(study && study.id !== poster?.id);
  const showSpread =
    layoutMode === "triptych" &&
    Boolean(
      featuredSpread &&
        featuredSpread.id !== poster?.id &&
        featuredSpread.id !== study?.id
    );

  const bookPages =
    carouselItems.filter((a) => a.id !== poster?.id).length > 0
      ? carouselItems.filter((a) => a.id !== poster?.id)
      : carouselItems;
  const activeBookSpread =
    bookPages[bookPageIdx % Math.max(1, bookPages.length)] ?? poster;

  const slideMotion = getSlideMotionConfig(slideAnim, slideDir, Boolean(reduce));

  const mastheadContainerClass =
    alignment === "center"
      ? "flex flex-col items-center text-center gap-3"
      : alignment === "left"
      ? "flex flex-col items-start gap-2.5"
      : "flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end";

  return (
    <section
      id="top"
      data-ocean-tone="light"
      ref={sectionRef}
      className={`relative z-10 overflow-hidden bg-transparent pt-28 pb-14 sm:pt-32 sm:pb-24 ${
        layoutMode === "minimal" ? "min-h-[56dvh]" : "min-h-[100dvh]"
      }`}
    >
      {site.showAtmosphere !== false && <SurfaceAtmosphereTop />}
      <BrushPaintedBackground variant="hero" direction="ltr" />
      {site.showMarineLife !== false && <MarineLifeLayer zone="hero" />}

      <div id="nav-sentinel" className="h-1 w-full" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        {/* Editorial Masthead */}
        <div className="mb-8 pb-6 sm:mb-12 sm:pb-7">
          <div className={mastheadContainerClass}>
            <div className="overflow-hidden">
              <motion.h1
                initial={reduce ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.95, ease: EASE_OCEAN }}
                className="font-display text-4xl font-medium tracking-tight leading-[1.05] text-[var(--sea-ink)] sm:text-6xl lg:text-[4.25rem]"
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
                className="text-xs font-medium tracking-wide text-[var(--sea-muted)]"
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
          <div className="rounded-sm border border-[var(--sea-line)] bg-[#f4fbf8]/70 px-6 py-16 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-medium text-[var(--sea-ink)]">
              Gallery awaits its first work
            </p>
            <p className="mt-2 text-sm text-[var(--sea-muted)]">
              Add artworks anytime from the Studio panel.
            </p>
            <Link
              href="/studio"
              className="mt-5 inline-flex items-center rounded-sm bg-[#0f5c51] px-4 py-2 text-xs font-medium text-[#eff8f5] transition-colors hover:bg-[#0c4a41]"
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
                      <SumiBrushUnderline color="#136d5f" />
                    </button>
                  )}
                </div>

                <span className="font-mono text-xs text-[var(--sea-muted)]">
                  {bookOpen
                    ? `Plate ${String(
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
                          ? "w-8 bg-[#136d5f]"
                          : "w-2 bg-[#082e29]/22 hover:bg-[#082e29]/45"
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
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#082e29]/18 bg-[#f4fbf8]/75 text-[#082e29] transition-all hover:border-[#136d5f] active:scale-95"
                  >
                    <CaretLeft size={16} weight="light" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSlide(safeSlideIdx + 1)}
                    aria-label="Next featured artwork"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#082e29]/18 bg-[#f4fbf8]/75 text-[#082e29] transition-all hover:border-[#136d5f] active:scale-95"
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
          /* HERO MODE 5: 4-PLATE CURATED GALLERY STRIP */
          <div className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4 lg:gap-7">
            {carouselItems.slice(0, 4).map((art, idx) => (
              <div
                key={art.id}
                className={`w-[76vw] shrink-0 snap-start sm:w-auto sm:shrink ${
                  idx % 2 === 1 ? "lg:mt-8" : ""
                }`}
              >
                <ArtPlateReveal
                  src={art.image}
                  alt={art.title}
                  title={art.title}
                  meta={art.year}
                  aspectClass="aspect-[3/4]"
                  sizes="(max-width: 640px) 76vw, (max-width: 1024px) 46vw, 24vw"
                  priority={idx < 2}
                  delay={idx * 0.08}
                  revealStyle={revealStyle}
                  revealIndex={idx}
                  titleClassName="text-lg sm:text-xl"
                  onClick={() => onInspect(art)}
                />
              </div>
            ))}
          </div>
        ) : (
          /* HERO MODE 6 (DEFAULT): EDITORIAL ART-BOARD TRIPTYCH */
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <motion.div
              style={reduce ? undefined : { y: leftY }}
              className={
                showStudy || showSpread
                  ? "lg:col-span-5"
                  : "lg:col-span-6 lg:col-start-4"
              }
            >
              <ArtPlateReveal
                src={poster.image}
                alt={poster.title}
                title={poster.title}
                meta={poster.year}
                aspectClass="aspect-[3/4]"
                sizes="(max-width: 1024px) 92vw, 40vw"
                priority
                delay={0.08}
                revealStyle={revealStyle}
                revealIndex={0}
                titleClassName="text-xl sm:text-2xl"
                onClick={() => onInspect(poster)}
              />
            </motion.div>

            {(showStudy || showSpread) && (
              <motion.div
                style={reduce ? undefined : { y: rightY }}
                className="flex flex-col gap-8 lg:col-span-7 lg:gap-10"
              >
                {showStudy && study && (
                  <ArtPlateReveal
                    src={study.image}
                    alt={study.title}
                    title={study.title}
                    meta={study.series}
                    aspectClass="aspect-[16/9]"
                    sizes="(max-width: 1024px) 92vw, 56vw"
                    priority
                    delay={0.18}
                    revealStyle={revealStyle}
                    revealIndex={1}
                    onClick={() => onInspect(study)}
                  />
                )}

                {showSpread && featuredSpread && (
                  <ArtPlateReveal
                    src={featuredSpread.image}
                    alt={featuredSpread.title}
                    title={featuredSpread.title}
                    meta={featuredSpread.year}
                    aspectClass="aspect-[16/7]"
                    sizes="(max-width: 1024px) 92vw, 56vw"
                    delay={0.28}
                    revealStyle={revealStyle}
                    revealIndex={2}
                    onClick={() => onInspect(featuredSpread)}
                  />
                )}
              </motion.div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
