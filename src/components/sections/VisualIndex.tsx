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
      className="relative z-10 scroll-mt-20 border-t border-[var(--ocean-line)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <h2 className="font-display text-4xl font-medium tracking-tight text-[var(--ocean-ink)] sm:text-5xl">
            Archive
          </h2>

          {/* Minimal architectural text filter bar - no bulky SaaS pill buttons */}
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
                  className={`pb-1 transition-colors ${
                    selected
                      ? "border-b-2 border-[var(--accent-sun)] text-[var(--ocean-ink)]"
                      : "border-b-2 border-transparent text-[var(--ocean-muted)] hover:text-[var(--ocean-ink)]"
                  }`}
                >
                  {cat}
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
                  className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ocean-teal)]"
                >
                  <div
                    className={`relative w-full overflow-hidden rounded-[2px] bg-[var(--ocean-paper)] art-plate-soft ${art.aspectClass}`}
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
                    <h3 className="font-display text-xl font-medium text-[var(--ocean-ink)] transition-colors group-hover:text-[var(--ocean-teal)]">
                      {art.title}
                    </h3>
                    <span className="shrink-0 text-xs text-[var(--ocean-muted)]">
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
