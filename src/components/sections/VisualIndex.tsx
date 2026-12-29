"use client";

import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  resolveCardAspectClass,
  type Artwork,
  type PortfolioSection,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import {
  MarineLifeLayer,
  type MarineZone,
} from "@/components/sea/MarineLifeLayer";
import {
  BrushPaintedBackground,
  type PaintedRegionVariant,
} from "@/components/sea/BrushPaintedBackground";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface VisualIndexProps {
  section: PortfolioSection;
  allSections: PortfolioSection[];
  artworks: Artwork[];
  tone: "light" | "deep";
  marineZone: MarineZone;
  brushVariant: PaintedRegionVariant;
  brushDirection: "ltr" | "rtl";
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

interface FilterOption {
  id: string;
  label: string;
  match: (art: Artwork) => boolean;
}

export function VisualIndex({
  section,
  allSections,
  artworks,
  tone,
  marineZone,
  brushVariant,
  brushDirection,
  showMarineLife = true,
  onInspect,
}: VisualIndexProps) {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [activeSubFilter, setActiveSubFilter] = useState<string>("all");
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";

  const isGlobalArchive = section.source === "all";

  // Build primary filter tabs dynamically from real sections (global archive) or section's groups
  const primaryTabs = useMemo<FilterOption[]>(() => {
    const base: FilterOption[] = [
      { id: "all", label: "All", match: () => true },
    ];

    if (isGlobalArchive) {
      const contentSections = allSections.filter(
        (s) => s.source === "section" && s.visible
      );
      for (const sec of contentSections) {
        base.push({
          id: sec.id,
          label: sec.title,
          match: (art) => art.sectionId === sec.id,
        });
      }
      return base;
    }

    for (const grp of section.groups) {
      base.push({
        id: grp.id,
        label: grp.title,
        match: (art) => art.groupId === grp.id,
      });
    }
    return base;
  }, [isGlobalArchive, allSections, section.groups]);

  // Secondary sub-group pills when filtering a specific section inside global Archive
  const subGroupTabs = useMemo(() => {
    if (!isGlobalArchive || activeFilter === "all") return [];
    const targetSec = allSections.find((s) => s.id === activeFilter);
    return targetSec?.groups ?? [];
  }, [isGlobalArchive, activeFilter, allSections]);

  const filtered = useMemo(() => {
    const tab = primaryTabs.find((t) => t.id === activeFilter) ?? primaryTabs[0];
    let list = artworks.filter(tab.match);
    if (subGroupTabs.length > 0 && activeSubFilter !== "all") {
      list = list.filter((art) => art.groupId === activeSubFilter);
    }
    return list;
  }, [artworks, primaryTabs, activeFilter, subGroupTabs, activeSubFilter]);

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[var(--sea-ink)]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]";

  return (
    <section
      id={section.id}
      data-ocean-tone={tone}
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent pt-16 pb-28 sm:pt-24 sm:pb-36"
    >
      <BrushPaintedBackground
        variant={brushVariant}
        direction={brushDirection}
      />
      {showMarineLife && <MarineLifeLayer zone={marineZone} />}

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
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

          {primaryTabs.length > 1 && (
            <div
              role="tablist"
              aria-label={`Filter ${section.title}`}
              className="flex flex-wrap items-center gap-5 text-[12px] font-medium sm:gap-6 sm:text-[13px]"
            >
              {primaryTabs.map((tab) => {
                const selected = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveFilter(tab.id);
                      setActiveSubFilter("all");
                    }}
                    className={`group relative py-1 transition-colors ${
                      selected
                        ? isDeep
                          ? "text-[#ffffff]"
                          : "text-[var(--sea-ink)]"
                        : isDeep
                        ? "text-[#c4e4db] hover:text-[#ffffff]"
                        : "text-[var(--sea-muted)] hover:text-[var(--sea-ink)]"
                    }`}
                  >
                    {tab.label}
                    <SumiBrushUnderline
                      active={selected}
                      color={
                        selected
                          ? isDeep
                            ? "#f2aa5c"
                            : "#136d5f"
                          : isDeep
                          ? "#a8e6d8"
                          : "#136d5f"
                      }
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dynamic Sub-Group Sub-Pills inside Global Archive */}
        {subGroupTabs.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubFilter("all")}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                activeSubFilter === "all"
                  ? isDeep
                    ? "bg-[#f2aa5c] text-[#082e29]"
                    : "bg-[#136d5f] text-white"
                  : isDeep
                  ? "border border-[#eff8f5]/20 text-[#d0ebe3] hover:border-[#eff8f5]/45"
                  : "border border-[#082e29]/16 text-[#245750] hover:border-[#136d5f]"
              }`}
            >
              All Groups
            </button>
            {subGroupTabs.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveSubFilter(g.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                  activeSubFilter === g.id
                    ? isDeep
                      ? "bg-[#f2aa5c] text-[#082e29]"
                      : "bg-[#136d5f] text-white"
                    : isDeep
                    ? "border border-[#eff8f5]/20 text-[#d0ebe3] hover:border-[#eff8f5]/45"
                    : "border border-[#082e29]/16 text-[#245750] hover:border-[#136d5f]"
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
        )}

        {/* Curated Adaptive Grid */}
        {filtered.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-10 sm:mt-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
            {filtered.map((art, idx) => {
              let colSpan = "lg:col-span-4";
              if (section.cardAspect === "auto") {
                colSpan =
                  art.format === "spread" || art.format === "study"
                    ? "lg:col-span-6"
                    : art.format === "poster" || art.format === "square"
                    ? "lg:col-span-4"
                    : "lg:col-span-3";
              } else {
                colSpan =
                  section.columns === 2
                    ? "lg:col-span-6"
                    : section.columns === 4
                    ? "lg:col-span-3"
                    : "lg:col-span-4";
              }

              return (
                <article
                  key={`${activeFilter}-${activeSubFilter}-${art.id}`}
                  className={colSpan}
                >
                  <ArtPlateReveal
                    src={art.image}
                    alt={art.title}
                    title={art.title}
                    meta={art.year}
                    aspectClass={resolveCardAspectClass(art, section.cardAspect)}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 33vw"
                    delay={Math.min(idx * 0.04, 0.22)}
                    titleClassName="text-lg sm:text-xl"
                    softShadow
                    tone={tone}
                    revealStyle={section.revealAnimation}
                    revealIndex={idx}
                    onClick={() => onInspect(art)}
                  />
                </article>
              );
            })}
          </div>
        ) : (
          <div
            className={`mt-10 rounded-sm border px-6 py-12 text-center ${
              isDeep
                ? "border-[#eff8f5]/18 bg-[#10342f]/45"
                : "border-[#082e29]/15 bg-[#f4fbf8]/60"
            }`}
          >
            <p className={`font-display text-xl ${headingColor}`}>
              No artworks in this selection yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
