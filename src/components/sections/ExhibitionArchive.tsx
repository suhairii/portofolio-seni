"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  ARTWORK_CATEGORIES,
  type Artwork,
  type ArtworkCategory,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { TiltPlate } from "@/components/ui/TiltPlate";

interface ExhibitionArchiveProps {
  artworks: Artwork[];
  studyWork?: Artwork;
  onInspect: (art: Artwork) => void;
}

export function ExhibitionArchive({
  artworks,
  studyWork,
  onInspect,
}: ExhibitionArchiveProps) {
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
      id="archive"
      className="relative z-10 border-t border-[var(--ocean-border)] bg-[var(--ocean-canvas)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-8">
        {/* Highlighted Figure Study Plate */}
        {studyWork && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: EASE_OCEAN }}
            className="mb-24"
          >
            <div className="max-w-[52ch]">
              <h2 className="font-display text-4xl font-medium tracking-tight leading-[1.08] text-[var(--ocean-ink)] sm:text-5xl">
                Character and Pigment Study
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ocean-muted)] sm:text-base">
                Explorations of flowing silk drapery, mineral washes, and tonal
                balance across the ocean spectrum.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onInspect(studyWork)}
              className="group mt-8 block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sun)]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[var(--ocean-surface)] plate-shadow">
                <Image
                  src={studyWork.image}
                  alt={studyWork.title}
                  fill
                  sizes="(max-width: 1360px) 95vw, 1300px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
                <span className="font-display text-2xl font-medium text-[var(--ocean-ink)] transition-colors group-hover:text-[var(--ocean-teal)] sm:text-3xl">
                  {studyWork.title}
                </span>
                <span className="text-xs font-medium text-[var(--ocean-muted)]">
                  {studyWork.medium}
                </span>
              </div>
            </button>
          </motion.div>
        )}

        {/* Filterable Complete Exhibition Index */}
        <div>
          <h2 className="font-display text-4xl font-medium tracking-tight leading-[1.08] text-[var(--ocean-ink)] sm:text-5xl">
            Complete Archive
          </h2>
          <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-[var(--ocean-muted)] sm:text-base">
            Every work gathered in one place. Filter by format and select any
            plate to inspect brushwork and pigment swatches.
          </p>

          {/* Filter pills */}
          <div
            role="tablist"
            aria-label="Filter artworks by category"
            className="mt-8 flex flex-wrap items-center gap-2.5"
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
                  className={`rounded-full px-5 py-2 text-xs font-medium transition-colors active:scale-[0.98] ${
                    selected
                      ? "bg-[var(--accent-sun)] text-[var(--accent-sun-ink)]"
                      : "border border-[var(--ocean-border)] bg-[var(--ocean-surface)] text-[var(--ocean-ink)] hover:border-[var(--accent-sun)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Asymmetric Gallery Grid */}
          <motion.div
            layout={!reduce}
            className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((art, index) => {
                // Asymmetric editorial column rhythm based on natural artwork aspect
                const colSpan =
                  art.format === "spread" || art.format === "study"
                    ? "md:col-span-8"
                    : art.format === "poster"
                    ? "md:col-span-4"
                    : "md:col-span-3";

                return (
                  <motion.article
                    key={art.id}
                    layout={!reduce}
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.5,
                      delay: reduce ? 0 : Math.min(index * 0.04, 0.24),
                      ease: EASE_OCEAN,
                    }}
                    className={colSpan}
                  >
                    <TiltPlate maxTilt={4}>
                      <button
                        type="button"
                        onClick={() => onInspect(art)}
                        className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sun)]"
                      >
                        <div
                          className={`relative w-full overflow-hidden rounded-sm bg-[var(--ocean-surface)] plate-shadow ${art.aspectClass}`}
                        >
                          <Image
                            src={art.image}
                            alt={art.title}
                            fill
                            sizes="(max-width: 768px) 94vw, 50vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                          />
                        </div>
                        <div className="mt-3.5 flex items-baseline justify-between gap-3">
                          <h3 className="font-display text-xl font-medium text-[var(--ocean-ink)] transition-colors group-hover:text-[var(--ocean-teal)] sm:text-2xl">
                            {art.title}
                          </h3>
                          <span className="shrink-0 text-xs text-[var(--ocean-muted)]">
                            {art.year}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--ocean-muted)]">
                          {art.series}
                        </p>
                      </button>
                    </TiltPlate>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
