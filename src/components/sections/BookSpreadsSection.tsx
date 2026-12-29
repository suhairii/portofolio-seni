"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  CaretLeft,
  CaretRight,
  BookOpen,
  MagnifyingGlassPlus,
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

/**
 * Interactive Open Exhibition Book where visitors turn two-page gallery spreads
 * sideways (clicking arrows, page tabs, or swiping) with realistic center gutter
 * shadow and selectable page-turn animation choreography.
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

  const [activeGroup, setActiveGroup] = useState<string>("all");
  const [pageIdx, setPageIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const filtered = useMemo(() => {
    if (activeGroup === "all" || section.groups.length === 0) return artworks;
    return artworks.filter((a) => a.groupId === activeGroup);
  }, [artworks, activeGroup, section.groups.length]);

  useEffect(() => {
    setPageIdx(0);
  }, [activeGroup]);

  const safeIdx = filtered.length > 0 ? pageIdx % filtered.length : 0;
  const activeArt = filtered[safeIdx];

  const turnTo = (target: number) => {
    if (filtered.length <= 1) return;
    const wrapped = (target + filtered.length) % filtered.length;
    if (wrapped === safeIdx) return;
    setDirection(target > safeIdx ? 1 : -1);
    setPageIdx(wrapped);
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
      turnTo(dx < 0 ? safeIdx + 1 : safeIdx - 1);
    }
  };

  const slideMotion = getSlideMotionConfig(
    section.slideAnimation ?? "book-turn",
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
              <span className={`inline-flex items-center gap-1.5 font-mono text-xs tabular-nums ${mutedColor}`}>
                <BookOpen size={14} weight="light" />
                <span>
                  Page {String(safeIdx + 1).padStart(2, "0")} /{" "}
                  {String(filtered.length).padStart(2, "0")}
                </span>
              </span>
              <button
                type="button"
                onClick={() => turnTo(safeIdx - 1)}
                aria-label="Previous page"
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
                onClick={() => turnTo(safeIdx + 1)}
                aria-label="Next page"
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

        {/* Open Hardcover Exhibition Book Stage */}
        {activeArt ? (
          <div
            className="mt-8 sm:mt-10"
            style={{ perspective: 1300 }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="mx-auto max-w-5xl rounded-[5px] bg-[#165c52] p-2 shadow-2xl sm:p-3.5">
              <div className="relative overflow-hidden rounded-[2px] bg-[#f7fcfa]">
                {/* Realistic Center Book Gutter Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-12 -translate-x-1/2 md:block"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(8,46,41,0.10) 44%, rgba(8,46,41,0.22) 50%, rgba(255,255,255,0.4) 56%, transparent 100%)",
                  }}
                />

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeArt.id}
                    style={{ transformOrigin: slideMotion.transformOrigin }}
                    initial={slideMotion.initial}
                    animate={slideMotion.animate}
                    exit={slideMotion.exit}
                    transition={slideMotion.transition}
                    className="grid grid-cols-1 md:grid-cols-2"
                  >
                    {/* Left Book Page: Curatorial Plaque & Pigment Notes */}
                    <div className="flex flex-col justify-between border-b border-[#082e29]/10 p-6 sm:p-10 md:border-b-0 md:border-r md:border-[#082e29]/10">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#38665f]">
                          <span>
                            PLATE {String(safeIdx + 1).padStart(2, "0")}
                          </span>
                          <span>{activeArt.year}</span>
                        </div>

                        <h3 className="mt-6 font-display text-3xl font-medium leading-[1.1] text-[#082e29] sm:text-4xl">
                          {activeArt.title}
                        </h3>

                        <p className="mt-2 text-xs font-medium text-[#136d5f]">
                          {activeArt.series}
                        </p>

                        {activeArt.description && (
                          <p className="mt-5 max-w-[40ch] text-sm leading-relaxed text-[#2d5e56]">
                            {activeArt.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-8 space-y-4 border-t border-[#082e29]/12 pt-5">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#4d7c74]">
                              Medium
                            </span>
                            <span className="mt-0.5 block font-medium text-[#082e29]">
                              {activeArt.medium}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider text-[#4d7c74]">
                              Dimensions
                            </span>
                            <span className="mt-0.5 block font-medium text-[#082e29]">
                              {activeArt.dimensions}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <div className="flex items-center gap-2">
                            {activeArt.palette.map((hex, i) => (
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
                            onClick={() => onInspect(activeArt)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#136d5f] transition-opacity hover:opacity-75"
                          >
                            <MagnifyingGlassPlus size={14} weight="light" />
                            <span>Full Lightbox</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right Book Page: Framed Exhibition Plate */}
                    <div className="flex items-center justify-center bg-[#eff7f4] p-5 sm:p-9">
                      <button
                        type="button"
                        onClick={() => onInspect(activeArt)}
                        className="group relative block w-full overflow-hidden rounded-[2px] bg-white p-2 shadow-md transition-transform duration-500 hover:scale-[1.015]"
                      >
                        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#e4f0ec]">
                          <Image
                            src={activeArt.image}
                            alt={activeArt.title}
                            fill
                            sizes="(max-width: 768px) 88vw, 42vw"
                            unoptimized={isExternalUnoptimizedUrl(
                              activeArt.image
                            )}
                            className="object-contain"
                          />
                        </div>
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Page Turn Dots */}
            {filtered.length > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                {filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => turnTo(idx)}
                    aria-label={`Turn to ${item.title}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === safeIdx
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
