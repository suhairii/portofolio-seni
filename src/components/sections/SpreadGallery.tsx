"use client";

import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  resolveCardAspectClass,
  type Artwork,
  type CardAspectMode,
  type RevealAnimation,
  type SectionGroup,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import {
  BrushPaintedBackground,
  type PaintedRegionVariant,
} from "@/components/sea/BrushPaintedBackground";
import {
  MarineLifeLayer,
  type MarineZone,
} from "@/components/sea/MarineLifeLayer";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

interface SpreadGalleryProps {
  id?: string;
  heading: string;
  subtitle?: string;
  spreads: Artwork[];
  groups?: SectionGroup[];
  cardAspect?: CardAspectMode;
  tone?: "light" | "deep";
  marineZone?: MarineZone;
  brushVariant?: PaintedRegionVariant;
  brushDirection?: "ltr" | "rtl";
  revealStyle?: RevealAnimation;
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

export function SpreadGallery({
  id = "spreads",
  heading,
  subtitle,
  spreads,
  groups = [],
  cardAspect = "spread",
  tone = "light",
  marineZone = "spreads",
  brushVariant = "spreads",
  brushDirection = "ltr",
  revealStyle = "curtain",
  showMarineLife = true,
  onInspect,
}: SpreadGalleryProps) {
  const reduce = useReducedMotion();
  const [activeGroup, setActiveGroup] = useState<string>("all");
  const isDeep = tone === "deep";

  const filtered = useMemo(() => {
    if (activeGroup === "all") return spreads;
    return spreads.filter((item) => item.groupId === activeGroup);
  }, [spreads, activeGroup]);

  if (spreads.length === 0) return null;

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[var(--sea-ink)]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]";

  return (
    <section
      id={id}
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
          <div>
            <div className="overflow-hidden">
              <motion.h2
                initial={reduce ? false : { y: "100%", opacity: 0 }}
                whileInView={{ y: "0%", opacity: 1 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.8, ease: EASE_OCEAN }}
                className={`font-display text-3xl font-medium tracking-tight sm:text-5xl ${headingColor}`}
              >
                {heading}
              </motion.h2>
            </div>
            {subtitle && (
              <p className={`mt-2 max-w-[60ch] text-xs sm:text-sm ${mutedColor}`}>
                {subtitle}
              </p>
            )}
          </div>

          {groups.length > 0 && (
            <div
              role="tablist"
              aria-label={`Filter ${heading}`}
              className="flex flex-wrap items-center gap-5 text-xs font-medium sm:text-[13px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeGroup === "all"}
                onClick={() => setActiveGroup("all")}
                className={`group relative py-1 transition-colors ${
                  activeGroup === "all" ? headingColor : mutedColor
                }`}
              >
                All
                <SumiBrushUnderline
                  active={activeGroup === "all"}
                  color={isDeep ? "#f2aa5c" : "#136d5f"}
                />
              </button>
              {groups.map((g) => {
                const selected = activeGroup === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveGroup(g.id)}
                    className={`group relative py-1 transition-colors ${
                      selected ? headingColor : mutedColor
                    }`}
                  >
                    {g.title}
                    <SumiBrushUnderline
                      active={selected}
                      color={isDeep ? "#f2aa5c" : "#136d5f"}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-10 sm:mt-10 md:grid-cols-2 md:gap-y-12">
          {filtered.map((spread, idx) => (
            <article
              key={spread.id}
              className={idx % 2 === 1 ? "md:mt-10" : ""}
            >
              <ArtPlateReveal
                src={spread.image}
                alt={spread.title}
                title={spread.title}
                meta={spread.year}
                aspectClass={resolveCardAspectClass(spread, cardAspect)}
                sizes="(max-width: 768px) 92vw, 46vw"
                delay={(idx % 2) * 0.1}
                tone={tone}
                revealStyle={revealStyle}
                revealIndex={idx}
                onClick={() => onInspect(spread)}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
