"use client";

import { useRef, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import {
  resolveCardAspectClass,
  type Artwork,
  type PortfolioSection,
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

interface HorizontalShelvesSectionProps {
  section: PortfolioSection;
  artworks: Artwork[];
  tone: "light" | "deep";
  marineZone: MarineZone;
  brushVariant: PaintedRegionVariant;
  brushDirection: "ltr" | "rtl";
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

function ShelfRow({
  title,
  description,
  items,
  section,
  tone,
  onInspect,
}: {
  title: string;
  description?: string;
  items: Artwork[];
  section: PortfolioSection;
  tone: "light" | "deep";
  onInspect: (art: Artwork) => void;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";

  const scrollRail = (delta: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: delta * Math.max(280, Math.round(el.clientWidth * 0.72)),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[var(--sea-ink)]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]";

  const cardWidthClass =
    section.columns === 2
      ? "w-[80vw] sm:w-[54vw] lg:w-[46%]"
      : section.columns === 4
      ? "w-[72vw] sm:w-[40vw] lg:w-[23.5%]"
      : "w-[76vw] sm:w-[46vw] lg:w-[31%]";

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4 border-b border-current/12 pb-3">
        <div>
          <div className="flex items-baseline gap-2.5">
            <h3
              className={`font-display text-2xl font-medium sm:text-3xl ${headingColor}`}
            >
              {title}
            </h3>
            <span className={`font-mono text-xs tabular-nums ${mutedColor}`}>
              ({items.length})
            </span>
          </div>
          {description && (
            <p className={`mt-1 max-w-[60ch] text-xs ${mutedColor}`}>
              {description}
            </p>
          )}
        </div>

        {items.length > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label={`Scroll ${title} left`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all active:scale-95 ${
                isDeep
                  ? "border-[#eff8f5]/24 bg-[#103833]/50 text-[#eff8f5] hover:border-[#f2aa5c]"
                  : "border-[#082e29]/18 bg-[#f4fbf8]/70 text-[#082e29] hover:border-[#136d5f]"
              }`}
            >
              <CaretLeft size={14} weight="light" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label={`Scroll ${title} right`}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all active:scale-95 ${
                isDeep
                  ? "border-[#eff8f5]/24 bg-[#103833]/50 text-[#eff8f5] hover:border-[#f2aa5c]"
                  : "border-[#082e29]/18 bg-[#f4fbf8]/70 text-[#082e29] hover:border-[#136d5f]"
              }`}
            >
              <CaretRight size={14} weight="light" />
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className={`py-6 text-xs ${mutedColor}`}>
          No artworks assigned to this group yet.
        </p>
      ) : (
        <div
          ref={railRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 sm:gap-7"
        >
          {items.map((art, idx) => (
            <article key={art.id} className={`shrink-0 snap-start ${cardWidthClass}`}>
              <ArtPlateReveal
                src={art.image}
                alt={art.title}
                title={art.title}
                meta={art.year}
                aspectClass={resolveCardAspectClass(art, section.cardAspect)}
                sizes="(max-width: 640px) 78vw, (max-width: 1024px) 46vw, 32vw"
                delay={Math.min(idx * 0.05, 0.2)}
                titleClassName="text-lg sm:text-xl"
                softShadow
                tone={tone}
                revealStyle={section.revealAnimation}
                revealIndex={idx}
                onClick={() => onInspect(art)}
              />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function HorizontalShelvesSection({
  section,
  artworks,
  tone,
  marineZone,
  brushVariant,
  brushDirection,
  showMarineLife = true,
  onInspect,
}: HorizontalShelvesSectionProps) {
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";

  const shelves = useMemo(() => {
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

    const mapped = section.groups.map((g) => ({
      id: g.id,
      title: g.title,
      description: g.description,
      items: artworks.filter((a) => a.groupId === g.id),
    }));

    const knownIds = new Set(section.groups.map((g) => g.id));
    const extra = artworks.filter((a) => !a.groupId || !knownIds.has(a.groupId));
    if (extra.length > 0) {
      mapped.push({
        id: "more",
        title: "More Works",
        description: undefined,
        items: extra,
      });
    }
    return mapped;
  }, [section, artworks]);

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[var(--sea-ink)]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]";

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
          <p className={`mt-2 max-w-[62ch] text-xs sm:text-sm ${mutedColor}`}>
            {section.subtitle}
          </p>
        )}

        <div className="mt-9 space-y-12 sm:mt-12 sm:space-y-14">
          {shelves.map((shelf) => (
            <ShelfRow
              key={shelf.id}
              title={shelf.title}
              description={shelf.description}
              items={shelf.items}
              section={section}
              tone={tone}
              onInspect={onInspect}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
