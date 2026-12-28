"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { ChineseInkLayer } from "@/components/sea/ChineseInkLayer";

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

  const leftY = useTransform(scrollYProgress, [0, 1], [0, -30]);
  const rightY = useTransform(scrollYProgress, [0, 1], [0, 22]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative z-10 min-h-[100dvh] overflow-hidden bg-transparent pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      {/* Opening Chinese Ink-Wash Bloom & Shanshui Coastal Brushstroke */}
      <ChineseInkLayer variant="hero" />

      <div id="nav-sentinel" className="h-1 w-full" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        {/* Quiet editorial masthead */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OCEAN }}
          className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-[var(--sea-line)] pb-7 sm:mb-12 sm:flex-row sm:items-end"
        >
          <h1 className="font-display text-5xl font-medium tracking-tight leading-[1.04] text-[var(--sea-ink)] sm:text-6xl lg:text-[4.25rem]">
            Selected{" "}
            <span className="inline-block pb-1 italic leading-[1.12] text-[var(--sea-emerald)]">
              Sea
            </span>{" "}
            Works
          </h1>

          <p className="text-xs font-medium tracking-wide text-[var(--sea-muted)] sm:pb-2">
            Watercolor &amp; Printed Editions, 2025-2026
          </p>
        </motion.div>

        {/* Reference-inspired Editorial Art-Board Triptych unveiled by opening Sumi-e sweep */}
        <motion.div
          initial={
            reduce
              ? false
              : { opacity: 0, clipPath: "inset(0% 100% 0% 0%)" }
          }
          animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 0.95, delay: 0.14, ease: EASE_OCEAN }}
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10"
        >
          {/* Tall Cover Plate */}
          <motion.div
            style={reduce ? undefined : { y: leftY }}
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease: EASE_OCEAN }}
            className="lg:col-span-5"
          >
            <button
              type="button"
              onClick={() => onInspect(poster)}
              className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] art-plate">
                <Image
                  src={poster.image}
                  alt={poster.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 94vw, 40vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              </div>
              <div className="mt-3.5 flex items-baseline justify-between gap-4">
                <span className="font-display text-2xl font-medium text-[var(--sea-ink)] transition-colors group-hover:text-[var(--sea-emerald)]">
                  {poster.title}
                </span>
                <span className="text-xs text-[var(--sea-muted)]">
                  {poster.year}
                </span>
              </div>
            </button>
          </motion.div>

          {/* Study Sheet + Featured Wide Spread */}
          <motion.div
            style={reduce ? undefined : { y: rightY }}
            initial={reduce ? false : { opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.16, ease: EASE_OCEAN }}
            className="flex flex-col gap-8 lg:col-span-7 lg:gap-10"
          >
            <button
              type="button"
              onClick={() => onInspect(study)}
              className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] art-plate">
                <Image
                  src={study.image}
                  alt={study.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 94vw, 56vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-4">
                <span className="font-display text-xl font-medium text-[var(--sea-ink)] transition-colors group-hover:text-[var(--sea-emerald)] sm:text-2xl">
                  {study.title}
                </span>
                <span className="text-xs text-[var(--sea-muted)]">
                  {study.series}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onInspect(featuredSpread)}
              className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)]"
            >
              <div className="relative aspect-[16/7] w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] art-plate">
                <Image
                  src={featuredSpread.image}
                  alt={featuredSpread.title}
                  fill
                  sizes="(max-width: 1024px) 94vw, 56vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-4">
                <span className="font-display text-xl font-medium text-[var(--sea-ink)] transition-colors group-hover:text-[var(--sea-emerald)] sm:text-2xl">
                  {featuredSpread.title}
                </span>
                <span className="text-xs text-[var(--sea-muted)]">
                  {featuredSpread.year}
                </span>
              </div>
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
