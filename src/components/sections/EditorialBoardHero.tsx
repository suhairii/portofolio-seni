"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { JellyfishDriftLayer } from "@/components/sea/JellyfishDriftLayer";
import { SeaFloraLayer } from "@/components/sea/SeaFloraLayer";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface EditorialBoardHeroProps {
  poster: Artwork;
  study: Artwork;
  featuredSpread: Artwork;
  onInspect: (art: Artwork) => void;
}

export function EditorialBoardHero({
  poster,
  study,
  featuredSpread,
  onInspect,
}: EditorialBoardHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Gentle editorial vertical counter-drift on desktop scroll
  const leftY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const rightY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative z-10 min-h-[100dvh] overflow-hidden bg-transparent pt-20 pb-14 sm:pt-24 sm:pb-24"
    >
      <BrushPaintedBackground variant="hero" direction="ltr" />
      <JellyfishDriftLayer zone="hero" />
      <SeaFloraLayer zone="hero" />

      <div id="nav-sentinel" className="h-1 w-full" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        {/* Masked editorial masthead + hairline rule draw */}
        <div className="mb-8 pb-6 sm:mb-12 sm:pb-7">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div className="overflow-hidden">
              <motion.h1
                initial={reduce ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.95, ease: EASE_OCEAN }}
                className="font-display text-4xl font-medium tracking-tight leading-[1.05] text-[var(--sea-ink)] sm:text-6xl lg:text-[4.25rem]"
              >
                Selected{" "}
                <span className="inline-block pb-1 italic leading-[1.12] text-[var(--sea-emerald)]">
                  Sea
                </span>{" "}
                Works
              </motion.h1>
            </div>

            <div className="overflow-hidden sm:pb-2">
              <motion.p
                initial={reduce ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.14, ease: EASE_OCEAN }}
                className="text-xs font-medium tracking-wide text-[var(--sea-muted)]"
              >
                Watercolor &amp; Printed Editions, 2025-2026
              </motion.p>
            </div>
          </div>

          {/* Architectural hairline drawing left to right */}
          <motion.div
            aria-hidden="true"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.05, delay: 0.12, ease: EASE_OCEAN }}
            className="mt-6 h-px w-full origin-left bg-[var(--sea-line)]"
          />
        </div>

        {/* Reference-inspired Editorial Art-Board Triptych */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Tall Cover Plate */}
          <motion.div
            style={reduce ? undefined : { y: leftY }}
            className="lg:col-span-5"
          >
            <ArtPlateReveal
              src={poster.image}
              alt={poster.title}
              title={poster.title}
              meta={poster.year}
              aspectClass="aspect-[3/4]"
              sizes="(max-width: 1024px) 92vw, 40vw"
              priority
              delay={0.08}
              titleClassName="text-xl sm:text-2xl"
              onClick={() => onInspect(poster)}
            />
          </motion.div>

          {/* Study Sheet + Featured Wide Spread */}
          <motion.div
            style={reduce ? undefined : { y: rightY }}
            className="flex flex-col gap-8 lg:col-span-7 lg:gap-10"
          >
            <ArtPlateReveal
              src={study.image}
              alt={study.title}
              title={study.title}
              meta={study.series}
              aspectClass="aspect-[16/9]"
              sizes="(max-width: 1024px) 92vw, 56vw"
              priority
              delay={0.18}
              onClick={() => onInspect(study)}
            />

            <ArtPlateReveal
              src={featuredSpread.image}
              alt={featuredSpread.title}
              title={featuredSpread.title}
              meta={featuredSpread.year}
              aspectClass="aspect-[16/7]"
              sizes="(max-width: 1024px) 92vw, 56vw"
              delay={0.28}
              onClick={() => onInspect(featuredSpread)}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
