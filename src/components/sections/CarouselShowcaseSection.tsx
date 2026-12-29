"use client";

import { useState, useRef, useMemo, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight, ArrowRight } from "@phosphor-icons/react";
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

interface CarouselShowcaseSectionProps {
  section: PortfolioSection;
  artworks: Artwork[];
  variant: "carousel" | "spotlight";
  tone: "light" | "deep";
  marineZone: MarineZone;
  brushVariant: PaintedRegionVariant;
  brushDirection: "ltr" | "rtl";
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

export function CarouselShowcaseSection({
  section,
  artworks,
  variant,
  tone,
  marineZone,
  brushVariant,
  brushDirection,
  showMarineLife = true,
  onInspect,
}: CarouselShowcaseSectionProps) {
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";
  const touchRef = useRef<{ x: number; y: number } | null>(null);

  const [activeGroup, setActiveGroup] = useState<string>("all");
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const filtered = useMemo(() => {
    if (activeGroup === "all" || section.groups.length === 0) return artworks;
    return artworks.filter((a) => a.groupId === activeGroup);
  }, [artworks, activeGroup, section.groups.length]);

  const safeIndex = filtered.length > 0 ? index % filtered.length : 0;
  const activeArt = filtered[safeIndex];
  const prevArt =
    filtered.length > 1
      ? filtered[(safeIndex - 1 + filtered.length) % filtered.length]
      : null;
  const nextArt =
    filtered.length > 1
      ? filtered[(safeIndex + 1) % filtered.length]
      : null;

  useEffect(() => {
    setIndex(0);
  }, [activeGroup]);

  useEffect(() => {
    if (
      !section.autoPlaySeconds ||
      filtered.length <= 1 ||
      paused ||
      reduce
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % filtered.length);
    }, section.autoPlaySeconds * 1000);
    return () => window.clearInterval(timer);
  }, [section.autoPlaySeconds, filtered.length, paused, reduce]);

  const goTo = (target: number) => {
    if (filtered.length <= 1) return;
    const wrapped = (target + filtered.length) % filtered.length;
    if (wrapped === safeIndex) return;
    setDirection(target > safeIndex ? 1 : -1);
    setIndex(wrapped);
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
      goTo(dx < 0 ? safeIndex + 1 : safeIndex - 1);
    }
  };

  const slideMotion = getSlideMotionConfig(
    section.slideAnimation ?? "glide",
    direction,
    Boolean(reduce)
  );

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[var(--sea-ink)]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]";
  const borderColor = isDeep
    ? "border-[#eff8f5]/18"
    : "border-[var(--sea-line)]";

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
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Header + Controls */}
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
              <span className={`font-mono text-xs tabular-nums ${mutedColor}`}>
                {String(safeIndex + 1).padStart(2, "0")} /{" "}
                {String(filtered.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                aria-label="Previous artwork"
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
                onClick={() => goTo(safeIndex + 1)}
                aria-label="Next artwork"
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

        {/* Optional Sub-Group Filter Strip */}
        {section.groups.length > 0 && (
          <div
            role="tablist"
            aria-label={`Filter ${section.title}`}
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
              All ({artworks.length})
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

        {/* Active Stage */}
        {!activeArt ? (
          <div
            className={`mt-8 rounded-sm border px-6 py-14 text-center ${borderColor}`}
          >
            <p className={`font-display text-xl ${headingColor}`}>
              No artworks in this selection yet.
            </p>
          </div>
        ) : variant === "carousel" ? (
          /* VARIANT A: CINEMATIC CENTER-FOCUS CAROUSEL WITH SIDE PEEKS */
          <div
            className="mt-8 sm:mt-10"
            style={{ perspective: 1100 }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              {/* Left Peek Slide (Desktop) */}
              <div className="hidden lg:col-span-2 lg:block">
                {prevArt && (
                  <button
                    type="button"
                    onClick={() => goTo(safeIndex - 1)}
                    aria-label={`Previous: ${prevArt.title}`}
                    className="group block w-full text-left opacity-45 transition-opacity duration-300 hover:opacity-80"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] art-plate-soft">
                      <Image
                        src={prevArt.image}
                        alt={prevArt.title}
                        fill
                        sizes="16vw"
                        unoptimized={isExternalUnoptimizedUrl(prevArt.image)}
                        className="object-cover"
                      />
                    </div>
                  </button>
                )}
              </div>

              {/* Center Featured Slide */}
              <div className="lg:col-span-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeArt.id}
                    style={{ transformOrigin: slideMotion.transformOrigin }}
                    initial={slideMotion.initial}
                    animate={slideMotion.animate}
                    exit={slideMotion.exit}
                    transition={slideMotion.transition}
                  >
                    <ArtPlateReveal
                      src={activeArt.image}
                      alt={activeArt.title}
                      title={activeArt.title}
                      meta={`${activeArt.series} · ${activeArt.year}`}
                      aspectClass={
                        section.cardAspect === "auto"
                          ? "aspect-[16/10]"
                          : resolveCardAspectClass(activeArt, section.cardAspect)
                      }
                      sizes="(max-width: 1024px) 92vw, 66vw"
                      revealStyle="none"
                      titleClassName="text-2xl sm:text-3xl"
                      tone={tone}
                      onClick={() => onInspect(activeArt)}
                    />
                    {activeArt.description && (
                      <p className={`mt-2 max-w-[66ch] text-xs sm:text-sm ${mutedColor}`}>
                        {activeArt.description}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Peek Slide (Desktop) */}
              <div className="hidden lg:col-span-2 lg:block">
                {nextArt && (
                  <button
                    type="button"
                    onClick={() => goTo(safeIndex + 1)}
                    aria-label={`Next: ${nextArt.title}`}
                    className="group block w-full text-left opacity-45 transition-opacity duration-300 hover:opacity-80"
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] art-plate-soft">
                      <Image
                        src={nextArt.image}
                        alt={nextArt.title}
                        fill
                        sizes="16vw"
                        unoptimized={isExternalUnoptimizedUrl(nextArt.image)}
                        className="object-cover"
                      />
                    </div>
                  </button>
                )}
              </div>
            </div>

            {filtered.length > 1 && (
              <div className="mt-7 flex items-center justify-center gap-2">
                {filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`Go to ${item.title}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === safeIndex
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
            )}
          </div>
        ) : (
          /* VARIANT B: EDITORIAL SPOTLIGHT + HORIZONTAL THUMBNAIL FILMSTRIP */
          <div
            className="mt-8 sm:mt-10"
            style={{ perspective: 1100 }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeArt.id}
                style={{ transformOrigin: slideMotion.transformOrigin }}
                initial={slideMotion.initial}
                animate={slideMotion.animate}
                exit={slideMotion.exit}
                transition={slideMotion.transition}
                className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12"
              >
                <div className="lg:col-span-7">
                  <ArtPlateReveal
                    src={activeArt.image}
                    alt={activeArt.title}
                    title={activeArt.title}
                    meta={activeArt.year}
                    aspectClass={resolveCardAspectClass(
                      activeArt,
                      section.cardAspect
                    )}
                    sizes="(max-width: 1024px) 92vw, 56vw"
                    revealStyle="none"
                    titleClassName="text-xl sm:text-2xl"
                    tone={tone}
                    onClick={() => onInspect(activeArt)}
                  />
                </div>

                <div className="flex flex-col gap-4 lg:col-span-5">
                  <p className={`text-xs font-medium ${mutedColor}`}>
                    {activeArt.series} / {activeArt.year}
                  </p>
                  <h3
                    className={`font-display text-3xl font-medium leading-tight sm:text-4xl ${headingColor}`}
                  >
                    {activeArt.title}
                  </h3>
                  {activeArt.description && (
                    <p
                      className={`max-w-[46ch] text-sm leading-relaxed ${mutedColor}`}
                    >
                      {activeArt.description}
                    </p>
                  )}
                  <div
                    className={`border-t pt-4 text-xs ${borderColor} ${mutedColor}`}
                  >
                    <p>{activeArt.medium}</p>
                    {activeArt.dimensions &&
                      activeArt.dimensions !== "Variable" && (
                        <p className="mt-1 opacity-85">{activeArt.dimensions}</p>
                      )}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      {activeArt.palette.map((hex, i) => (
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
                      onClick={() => onInspect(activeArt)}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium hover:opacity-75 ${headingColor}`}
                    >
                      <span>Inspect Plate</span>
                      <ArrowRight size={13} weight="light" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Horizontal Clickable Filmstrip */}
            {filtered.length > 1 && (
              <div
                className={`no-scrollbar mt-8 flex snap-x gap-3 overflow-x-auto border-t pt-5 ${borderColor}`}
              >
                {filtered.map((item, idx) => {
                  const selected = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      className={`group flex w-32 shrink-0 snap-start flex-col text-left transition-opacity sm:w-36 ${
                        selected ? "opacity-100" : "opacity-55 hover:opacity-90"
                      }`}
                    >
                      <div
                        className={`relative aspect-[16/10] w-full overflow-hidden rounded-[2px] transition-all ${
                          selected
                            ? isDeep
                              ? "ring-2 ring-[#f2aa5c]"
                              : "ring-2 ring-[#136d5f]"
                            : ""
                        }`}
                      >
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="144px"
                          unoptimized={isExternalUnoptimizedUrl(item.image)}
                          className="object-cover"
                        />
                      </div>
                      <span
                        className={`mt-1.5 truncate font-display text-xs font-medium ${headingColor}`}
                      >
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
