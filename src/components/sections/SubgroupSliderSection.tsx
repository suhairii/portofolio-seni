"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight, ArrowRight } from "@phosphor-icons/react";
import {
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

interface SlideBucket {
  id: string;
  title: string;
  description?: string;
  items: Artwork[];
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
  const railRef = useRef<HTMLDivElement>(null);

  const buckets = useMemo<SlideBucket[]>(() => {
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

    const mapped: SlideBucket[] = section.groups.map((g) => ({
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

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const safeIndex = Math.min(activeIndex, Math.max(0, buckets.length - 1));
  const activeBucket = buckets[safeIndex];
  const hasMultipleGroups = buckets.length > 1;
  const nextBucket = hasMultipleGroups
    ? buckets[(safeIndex + 1) % buckets.length]
    : null;

  useEffect(() => {
    if (
      !section.autoPlaySeconds ||
      !hasMultipleGroups ||
      paused ||
      reduce
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % buckets.length);
    }, section.autoPlaySeconds * 1000);
    return () => window.clearInterval(timer);
  }, [
    section.autoPlaySeconds,
    hasMultipleGroups,
    paused,
    reduce,
    buckets.length,
  ]);

  const goToIndex = (targetIdx: number) => {
    if (!hasMultipleGroups) return;
    const wrapped = (targetIdx + buckets.length) % buckets.length;
    if (wrapped === safeIndex) return;
    setDirection(targetIdx > safeIndex ? 1 : -1);
    setActiveIndex(wrapped);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultipleGroups) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!hasMultipleGroups || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.45) {
      goToIndex(dx < 0 ? safeIndex + 1 : safeIndex - 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultipleGroups) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToIndex(safeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToIndex(safeIndex - 1);
    }
  };

  const scrollInnerRail = (delta: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: delta * Math.max(280, Math.round(el.clientWidth * 0.72)),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const slideMotion = getSlideMotionConfig(
    section.slideAnimation ?? "glide",
    direction,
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

  const activeItems = activeBucket?.items ?? [];
  const useHorizontalRail = activeItems.length > Math.max(3, section.columns);

  const desktopGridClass =
    section.columns === 2
      ? "md:grid-cols-2"
      : section.columns === 4
      ? "sm:grid-cols-2 lg:grid-cols-4"
      : "sm:grid-cols-2 lg:grid-cols-3";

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

          {hasMultipleGroups && (
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span
                className={`font-mono text-xs tabular-nums ${mutedColor}`}
                aria-live="polite"
              >
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {String(buckets.length).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToIndex(safeIndex - 1)}
                  aria-label={`Previous ${section.title} group`}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-95 ${
                    isDeep
                      ? "border-[#eff8f5]/25 bg-[#103833]/55 text-[#eff8f5] hover:border-[#f2aa5c] hover:text-[#f2aa5c]"
                      : "border-[#082e29]/18 bg-[#f4fbf8]/70 text-[#082e29] hover:border-[#136d5f] hover:text-[#136d5f]"
                  }`}
                >
                  <CaretLeft size={16} weight="light" />
                </button>
                <button
                  type="button"
                  onClick={() => goToIndex(safeIndex + 1)}
                  aria-label={`Next ${section.title} group`}
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-95 ${
                    isDeep
                      ? "border-[#eff8f5]/25 bg-[#103833]/55 text-[#eff8f5] hover:border-[#f2aa5c] hover:text-[#f2aa5c]"
                      : "border-[#082e29]/18 bg-[#f4fbf8]/70 text-[#082e29] hover:border-[#136d5f] hover:text-[#136d5f]"
                  }`}
                >
                  <CaretRight size={16} weight="light" />
                </button>
              </div>
            </div>
          )}
        </div>

        {hasMultipleGroups && (
          <div
            role="tablist"
            aria-label={`${section.title} sub-groups`}
            className={`no-scrollbar mt-7 flex items-center gap-6 overflow-x-auto border-b pb-3 sm:mt-8 sm:gap-8 ${borderColor}`}
          >
            {buckets.map((bucket, idx) => {
              const selected = idx === safeIndex;
              return (
                <button
                  key={bucket.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => goToIndex(idx)}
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
                  <span>{bucket.title}</span>
                  <span
                    className={`ml-1.5 text-[11px] tabular-nums ${
                      selected
                        ? isDeep
                          ? "text-[#f2aa5c]"
                          : "text-[var(--sea-emerald)]"
                        : "opacity-65"
                    }`}
                  >
                    ({bucket.items.length})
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

        <div
          className="mt-7 sm:mt-9"
          style={{ perspective: 1100 }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeBucket?.id ?? "empty"}
              style={{ transformOrigin: slideMotion.transformOrigin }}
              initial={slideMotion.initial}
              animate={slideMotion.animate}
              exit={slideMotion.exit}
              transition={slideMotion.transition}
            >
              {hasMultipleGroups && activeBucket && (
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <h3
                      className={`font-display text-2xl font-medium sm:text-3xl ${headingColor}`}
                    >
                      {activeBucket.title}
                    </h3>
                    {activeBucket.description && (
                      <p
                        className={`mt-1 max-w-[58ch] text-xs sm:text-sm ${mutedColor}`}
                      >
                        {activeBucket.description}
                      </p>
                    )}
                  </div>

                  {nextBucket && (
                    <button
                      type="button"
                      onClick={() => goToIndex(safeIndex + 1)}
                      className={`group inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        isDeep
                          ? "border-[#eff8f5]/20 bg-[#103833]/50 text-[#d4ece5] hover:border-[#f2aa5c] hover:text-[#ffffff]"
                          : "border-[#082e29]/16 bg-[#f4fbf8]/70 text-[#1b4c45] hover:border-[#136d5f] hover:text-[#082e29]"
                      }`}
                    >
                      <span>Next: {nextBucket.title}</span>
                      <ArrowRight
                        size={13}
                        weight="light"
                        className="transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </button>
                  )}
                </div>
              )}

              {activeItems.length === 0 ? (
                <div
                  className={`rounded-sm border px-6 py-14 text-center ${
                    isDeep
                      ? "border-[#eff8f5]/18 bg-[#10342f]/40"
                      : "border-[#082e29]/14 bg-[#f4fbf8]/55"
                  }`}
                >
                  <p className={`font-display text-xl ${headingColor}`}>
                    No artworks in {activeBucket?.title} yet.
                  </p>
                </div>
              ) : activeItems.length === 1 ? (
                (() => {
                  const solo = activeItems[0];
                  return (
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                      <div className="lg:col-span-7">
                        <ArtPlateReveal
                          src={solo.image}
                          alt={solo.title}
                          title={solo.title}
                          meta={solo.year}
                          aspectClass={resolveCardAspectClass(
                            solo,
                            section.cardAspect
                          )}
                          sizes="(max-width: 1024px) 92vw, 56vw"
                          titleClassName="text-xl sm:text-2xl"
                          tone={tone}
                          revealStyle={revealStyle}
                          revealIndex={0}
                          onClick={() => onInspect(solo)}
                        />
                      </div>

                      <div className="flex flex-col gap-4 lg:col-span-5">
                        <p className={`text-xs font-medium ${mutedColor}`}>
                          {solo.series} / {solo.year}
                        </p>
                        <h4
                          className={`font-display text-3xl font-medium leading-tight sm:text-4xl ${headingColor}`}
                        >
                          {solo.title}
                        </h4>
                        {solo.description && (
                          <p
                            className={`max-w-[46ch] text-sm leading-relaxed ${mutedColor}`}
                          >
                            {solo.description}
                          </p>
                        )}
                        <div
                          className={`border-t pt-4 text-xs ${borderColor} ${mutedColor}`}
                        >
                          <p>{solo.medium}</p>
                          {solo.dimensions &&
                            solo.dimensions !== "Variable" && (
                              <p className="mt-1 opacity-85">
                                {solo.dimensions}
                              </p>
                            )}
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2">
                            {solo.palette.map((hex, i) => (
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
                            onClick={() => onInspect(solo)}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-75 ${headingColor}`}
                          >
                            <span>Inspect Plate</span>
                            <ArrowRight size={13} weight="light" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : activeItems.length === 2 ? (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
                  {activeItems.map((art, idx) => (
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
                        sizes="(max-width: 768px) 92vw, 46vw"
                        delay={idx * 0.08}
                        titleClassName="text-xl sm:text-2xl"
                        tone={tone}
                        revealStyle={revealStyle}
                        revealIndex={idx}
                        onClick={() => onInspect(art)}
                      />
                    </article>
                  ))}
                </div>
              ) : useHorizontalRail ? (
                <div className="relative">
                  <div
                    ref={railRef}
                    className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 sm:gap-8"
                  >
                    {activeItems.map((art, idx) => (
                      <article
                        key={art.id}
                        className="w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[31%]"
                      >
                        <ArtPlateReveal
                          src={art.image}
                          alt={art.title}
                          title={art.title}
                          meta={art.year}
                          aspectClass={resolveCardAspectClass(
                            art,
                            section.cardAspect
                          )}
                          sizes="(max-width: 640px) 78vw, (max-width: 1024px) 44vw, 31vw"
                          delay={Math.min(idx * 0.05, 0.2)}
                          titleClassName="text-lg sm:text-xl"
                          softShadow
                          tone={tone}
                          revealStyle={revealStyle}
                          revealIndex={idx}
                          onClick={() => onInspect(art)}
                        />
                      </article>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => scrollInnerRail(-1)}
                      aria-label="Scroll artworks left"
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                        isDeep
                          ? "border-[#eff8f5]/20 text-[#eff8f5] hover:border-[#f2aa5c]"
                          : "border-[#082e29]/16 text-[#082e29] hover:border-[#136d5f]"
                      }`}
                    >
                      <CaretLeft size={14} weight="light" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollInnerRail(1)}
                      aria-label="Scroll artworks right"
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                        isDeep
                          ? "border-[#eff8f5]/20 text-[#eff8f5] hover:border-[#f2aa5c]"
                          : "border-[#082e29]/16 text-[#082e29] hover:border-[#136d5f]"
                      }`}
                    >
                      <CaretRight size={14} weight="light" />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={`no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 sm:grid sm:overflow-visible sm:pb-0 sm:gap-7 lg:gap-8 ${
                    activeItems.length === 4 && section.columns >= 3
                      ? "sm:grid-cols-2 lg:grid-cols-4"
                      : desktopGridClass
                  }`}
                >
                  {activeItems.map((art, idx) => (
                    <article
                      key={art.id}
                      className="w-[78vw] shrink-0 snap-start sm:w-auto sm:shrink"
                    >
                      <ArtPlateReveal
                        src={art.image}
                        alt={art.title}
                        title={art.title}
                        meta={art.year}
                        aspectClass={resolveCardAspectClass(
                          art,
                          section.cardAspect
                        )}
                        sizes="(max-width: 640px) 78vw, (max-width: 1024px) 46vw, 25vw"
                        delay={Math.min(idx * 0.06, 0.24)}
                        titleClassName="text-lg sm:text-xl"
                        softShadow
                        tone={tone}
                        revealStyle={revealStyle}
                        revealIndex={idx}
                        onClick={() => onInspect(art)}
                      />
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {hasMultipleGroups && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {buckets.map((bucket, idx) => {
                const selected = idx === safeIndex;
                return (
                  <button
                    key={bucket.id}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    aria-label={`Slide to ${bucket.title}`}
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
      </div>
    </section>
  );
}
