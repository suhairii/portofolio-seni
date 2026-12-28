"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { JellyfishDriftLayer } from "@/components/sea/JellyfishDriftLayer";
import { SeaFloraLayer } from "@/components/sea/SeaFloraLayer";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface SpreadGalleryProps {
  spreads: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function SpreadGallery({ spreads, onInspect }: SpreadGalleryProps) {
  const reduce = useReducedMotion();

  return (
    <section
      id="spreads"
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-16 sm:py-24"
    >
      <BrushPaintedBackground variant="spreads" direction="ltr" />
      <JellyfishDriftLayer zone="spreads" />
      <SeaFloraLayer zone="spreads" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="overflow-hidden">
          <motion.h2
            initial={reduce ? false : { y: "100%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.8, ease: EASE_OCEAN }}
            className="font-display text-3xl font-medium tracking-tight text-[var(--sea-ink)] sm:text-5xl"
          >
            Panoramic Spreads
          </motion.h2>
        </div>

        {/* Paired editorial spreads with curtain + counter-zoom reveal */}
        <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-10 sm:mt-10 md:grid-cols-2 md:gap-y-12">
          {spreads.map((spread, idx) => (
            <article
              key={spread.id}
              className={idx % 2 === 1 ? "md:mt-10" : ""}
            >
              <ArtPlateReveal
                src={spread.image}
                alt={spread.title}
                title={spread.title}
                meta={spread.year}
                aspectClass="aspect-[16/9]"
                sizes="(max-width: 768px) 92vw, 46vw"
                delay={(idx % 2) * 0.1}
                onClick={() => onInspect(spread)}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
