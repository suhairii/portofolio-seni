"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";

interface SpreadGalleryProps {
  spreads: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function SpreadGallery({ spreads, onInspect }: SpreadGalleryProps) {
  const reduce = useReducedMotion();

  return (
    <section
      id="spreads"
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-20 sm:py-28"
    >
      {/* Scroll-driven Sumi-e brush mask paints the sea-green spreads landscape */}
      <BrushPaintedBackground variant="spreads" direction="ltr" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: EASE_OCEAN }}
          className="font-display text-4xl font-medium tracking-tight text-[var(--sea-ink)] sm:text-5xl"
        >
          Panoramic Spreads
        </motion.h2>

        {/* Paired editorial spreads directly echoing the middle rhythm of the reference */}
        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
          {spreads.map((spread, idx) => (
            <motion.article
              key={spread.id}
              initial={reduce ? false : { opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.22 }}
              transition={{
                duration: 0.72,
                delay: reduce ? 0 : (idx % 2) * 0.08,
                ease: EASE_OCEAN,
              }}
              className={idx % 2 === 1 ? "md:mt-10" : ""}
            >
              <button
                type="button"
                onClick={() => onInspect(spread)}
                className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] art-plate">
                  <Image
                    src={spread.image}
                    alt={spread.title}
                    fill
                    sizes="(max-width: 768px) 94vw, 46vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3.5 flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-2xl font-medium text-[var(--sea-ink)] transition-colors group-hover:text-[var(--sea-emerald)]">
                    {spread.title}
                  </h3>
                  <span className="shrink-0 text-xs text-[var(--sea-muted)]">
                    {spread.year}
                  </span>
                </div>
              </button>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
