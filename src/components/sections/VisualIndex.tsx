"use client";

import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ARTWORK_CATEGORIES,
  type Artwork,
  type ArtworkCategory,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { LagoonCurrentLayer } from "@/components/sea/LagoonCurrentLayer";
import { JellyfishDriftLayer } from "@/components/sea/JellyfishDriftLayer";
import { SeaFloraLayer } from "@/components/sea/SeaFloraLayer";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface VisualIndexProps {
  artworks: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function VisualIndex({ artworks, onInspect }: VisualIndexProps) {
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
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-16 sm:py-24"
    >
      <BrushPaintedBackground variant="archive" direction="ltr" />
      <JellyfishDriftLayer zone="archive" />
      <LagoonCurrentLayer />
      <SeaFloraLayer zone="archive" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div className="overflow-hidden">
            <motion.h2
              initial={reduce ? false : { y: "100%", opacity: 0 }}
              whileInView={{ y: "0%", opacity: 1 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.8, ease: EASE_OCEAN }}
              className="font-display text-3xl font-medium tracking-tight text-[var(--sea-ink)] sm:text-5xl"
            >
              Archive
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
                      ? "text-[var(--sea-ink)]"
                      : "text-[var(--sea-muted)] hover:text-[var(--sea-ink)]"
                  }`}
                >
                  {cat}
                  <SumiBrushUnderline
                    active={selected}
                    color={selected ? "#e48a3b" : "#177a6b"}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated Archive grid */}
        <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-10 sm:mt-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
          {filtered.map((art, idx) => {
            const colSpan =
              art.format === "spread" || art.format === "study"
                ? "lg:col-span-6"
                : art.format === "poster"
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
                  onClick={() => onInspect(art)}
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
