"use client";

import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ARTWORK_CATEGORIES,
  type Artwork,
  type ArtworkCategory,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { MarineLifeLayer } from "@/components/sea/MarineLifeLayer";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface VisualIndexProps {
  heading: string;
  artworks: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function VisualIndex({
  heading,
  artworks,
  onInspect,
}: VisualIndexProps) {
  const [activeCategory, setActiveCategory] = useState<"All" | ArtworkCategory>(
    "All"
  );
  const reduce = useReducedMotion();

  const filtered = useMemo(() => {
    if (activeCategory === "All") return artworks;
    return artworks.filter((item) => item.category === activeCategory);
  }, [artworks, activeCategory]);

  return (
    <section
      id="index"
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent pt-16 pb-28 sm:pt-24 sm:pb-36"
    >
      <BrushPaintedBackground variant="archive" direction="ltr" />
      <MarineLifeLayer zone="archive" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div className="overflow-hidden">
            <motion.h2
              initial={reduce ? false : { y: "100%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.8, ease: EASE_OCEAN }}
              className="font-display text-3xl font-medium tracking-tight text-[#eff8f5] sm:text-5xl"
            >
              {heading}
            </motion.h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter artworks by format"
            className="flex flex-wrap items-center gap-5 text-[12px] font-medium sm:gap-6 sm:text-[13px]"
          >
            {ARTWORK_CATEGORIES.map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(cat)}
                  className={`group relative py-1 transition-colors ${
                    selected
                      ? "text-[#ffffff]"
                      : "text-[#c4e4db] hover:text-[#ffffff]"
                  }`}
                >
                  {cat}
                  <SumiBrushUnderline
                    active={selected}
                    color={selected ? "#f2aa5c" : "#a8e6d8"}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated Archive grid with luminous deep-water typography contrast */}
        {filtered.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-10 sm:mt-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
            {filtered.map((art, idx) => {
              const colSpan =
                art.format === "spread" || art.format === "study"
                  ? "lg:col-span-6"
                  : art.format === "poster" || art.format === "square"
                  ? "lg:col-span-4"
                  : "lg:col-span-3";

              return (
                <article key={`${activeCategory}-${art.id}`} className={colSpan}>
                  <ArtPlateReveal
                    src={art.image}
                    alt={art.title}
                    title={art.title}
                    meta={art.year}
                    aspectClass={art.aspectClass}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 33vw"
                    delay={Math.min(idx * 0.04, 0.22)}
                    titleClassName="text-lg sm:text-xl"
                    softShadow
                    tone="deep"
                    onClick={() => onInspect(art)}
                  />
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 rounded-sm border border-[#eff8f5]/18 bg-[#10342f]/45 px-6 py-12 text-center">
            <p className="font-display text-xl text-[#eff8f5]">
              No artworks in this category yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
