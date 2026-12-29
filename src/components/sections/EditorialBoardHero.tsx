"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import type { Artwork, SiteSettings } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { SurfaceAtmosphereTop } from "@/components/sea/SurfaceAtmosphereTop";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { MarineLifeLayer } from "@/components/sea/MarineLifeLayer";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface EditorialBoardHeroProps {
  site: SiteSettings;
  poster?: Artwork;
  study?: Artwork;
  featuredSpread?: Artwork;
  onInspect: (art: Artwork) => void;
}

export function EditorialBoardHero({
  site,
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

  const leftY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const rightY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  const layoutMode = site.heroLayout ?? "triptych";
  const showStudy =
    layoutMode === "triptych" && Boolean(study && study.id !== poster?.id);
  const showSpread =
    layoutMode === "triptych" &&
    Boolean(
      featuredSpread &&
        featuredSpread.id !== poster?.id &&
        featuredSpread.id !== study?.id
    );

  return (
    <section
      id="top"
      data-ocean-tone="light"
      ref={sectionRef}
      className={`relative z-10 overflow-hidden bg-transparent pt-28 pb-14 sm:pt-32 sm:pb-24 ${
        layoutMode === "minimal" ? "min-h-[60dvh]" : "min-h-[100dvh]"
      }`}
    >
      {/* Sky clouds, sun filtered by clouds, calm top surface waves & underwater god rays */}
      <SurfaceAtmosphereTop />
      <BrushPaintedBackground variant="hero" direction="ltr" />
      <MarineLifeLayer zone="hero" />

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
                {site.heroPrefix}{" "}
                <span className="inline-block pb-1 italic leading-[1.12] text-[var(--sea-emerald)]">
                  {site.heroAccent}
                </span>{" "}
                {site.heroSuffix}
              </motion.h1>
            </div>

            <div className="overflow-hidden sm:pb-2">
              <motion.p
                initial={reduce ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.14, ease: EASE_OCEAN }}
                className="text-xs font-medium tracking-wide text-[var(--sea-muted)]"
              >
                {site.heroSubtitle}
              </motion.p>
            </div>
          </div>

          <motion.div
            aria-hidden="true"
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.05, delay: 0.12, ease: EASE_OCEAN }}
            className="mt-6 h-px w-full origin-left bg-[var(--sea-line)]"
          />
        </div>

        {/* Hero Visual Board (Triptych, Single Centerpiece, or Minimal Masthead) */}
        {layoutMode === "minimal" ? null : poster ? (
          layoutMode === "single" ? (
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <motion.div
                style={reduce ? undefined : { y: leftY }}
                className="lg:col-span-7"
              >
                <ArtPlateReveal
                  src={poster.image}
                  alt={poster.title}
                  title={poster.title}
                  meta={poster.year}
                  aspectClass={poster.aspectClass || "aspect-[3/4]"}
                  sizes="(max-width: 1024px) 92vw, 56vw"
                  priority
                  delay={0.08}
                  titleClassName="text-xl sm:text-2xl"
                  onClick={() => onInspect(poster)}
                />
              </motion.div>

              <div className="flex flex-col gap-4 lg:col-span-5">
                <p className="text-xs font-medium text-[var(--sea-muted)]">
                  {poster.series} / {poster.year}
                </p>
                <h2 className="font-display text-3xl font-medium leading-tight text-[var(--sea-ink)] sm:text-4xl">
                  {poster.title}
                </h2>
                {poster.description && (
                  <p className="max-w-[46ch] text-sm leading-relaxed text-[var(--sea-muted)]">
                    {poster.description}
                  </p>
                )}
                <p className="text-xs text-[var(--sea-muted)]">
                  {poster.medium}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              <motion.div
                style={reduce ? undefined : { y: leftY }}
                className={
                  showStudy || showSpread
                    ? "lg:col-span-5"
                    : "lg:col-span-6 lg:col-start-4"
                }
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

              {(showStudy || showSpread) && (
                <motion.div
                  style={reduce ? undefined : { y: rightY }}
                  className="flex flex-col gap-8 lg:col-span-7 lg:gap-10"
                >
                  {showStudy && study && (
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
                  )}

                  {showSpread && featuredSpread && (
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
                  )}
                </motion.div>
              )}
            </div>
          )
        ) : (
          <div className="rounded-sm border border-[var(--sea-line)] bg-[#f4fbf8]/70 px-6 py-16 text-center backdrop-blur-sm">
            <p className="font-display text-2xl font-medium text-[var(--sea-ink)]">
              Gallery awaits its first work
            </p>
            <p className="mt-2 text-sm text-[var(--sea-muted)]">
              Add artworks anytime from the Studio panel.
            </p>
            <Link
              href="/studio"
              className="mt-5 inline-flex items-center rounded-sm bg-[#0f5c51] px-4 py-2 text-xs font-medium text-[#eff8f5] transition-colors hover:bg-[#0c4a41]"
            >
              Open Studio
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
