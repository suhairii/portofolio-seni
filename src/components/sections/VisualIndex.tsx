"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  ARTWORK_CATEGORIES,
  type Artwork,
  type ArtworkCategory,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { LagoonCurrentLayer } from "@/components/sea/LagoonCurrentLayer";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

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
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-20 sm:py-28"
    >
      {/* Scroll-driven Sumi-e brush mask paints the deep lagoon landscape */}
      <BrushPaintedBackground variant="archive" direction="ltr" />
      {/* Scroll-triggered gliding fish shoal, swaying kelp & rising bubbles */}
      <LagoonCurrentLayer />

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <h2 className="font-display text-4xl font-medium tracking-tight text-[var(--sea-ink)] sm:text-5xl">
            Archive
          </h2>

          {/* Minimal architectural text filter bar */}
          <div
            role="tablist"
            aria-label="Filter artworks by format"
            className="flex flex-wrap items-center gap-6 text-[13px] font-medium"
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

        {/* Crisp gallery index grid */}
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
          {filtered.map((art, idx) => {
            const colSpan =
              art.format === "spread" || art.format === "study"
                ? "lg:col-span-6"
                : art.format === "poster"
                ? "lg:col-span-4"
                : "lg:col-span-3";

            return (
              <motion.article
                key={art.id}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: reduce ? 0 : Math.min(idx * 0.03, 0.18),
                  ease: EASE_OCEAN,
                }}
                className={colSpan}
              >
                <button
                  type="button"
                  onClick={() => onInspect(art)}
                  className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)]"
                >
                  <div
                    className={`relative w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] art-plate-soft ${art.aspectClass}`}
                  >
                    <Image
                      src={art.image}
                      alt={art.title}
                      fill
                      sizes="(max-width: 640px) 94vw, (max-width: 1024px) 46vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-xl font-medium text-[var(--sea-ink)] transition-colors group-hover:text-[var(--sea-emerald)]">
                      {art.title}
                    </h3>
                    <span className="shrink-0 text-xs text-[var(--sea-muted)]">
                      {art.year}
                    </span>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
