"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, Cube } from "@phosphor-icons/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { TiltPlate } from "@/components/ui/TiltPlate";

const OceanShaderCanvas = dynamic(
  () =>
    import("@/components/three/OceanShaderCanvas").then(
      (mod) => mod.OceanShaderCanvas
    ),
  { ssr: false }
);

interface TidalHeroProps {
  featuredWork: Artwork;
  onInspect: (art: Artwork) => void;
}

export function TidalHero({ featuredWork, onInspect }: TidalHeroProps) {
  const reduce = useReducedMotion();

  return (
    <section
      id="top"
      className="relative flex min-h-[100dvh] items-center overflow-hidden pt-24 pb-16"
    >
      {/* Interactive WebGL Ocean Currents + Amber Horizon Sun */}
      {!reduce ? (
        <OceanShaderCanvas />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--ocean-canvas)] via-[var(--ocean-surface)] to-[var(--ocean-canvas)]"
        />
      )}

      {/* Subtle legibility veil keeping left copy crisp over water shader */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[color-mix(in_srgb,var(--ocean-canvas)_76%,transparent)] via-[color-mix(in_srgb,var(--ocean-canvas)_38%,transparent)] to-transparent"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-12 px-6 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left editorial voice */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: EASE_OCEAN }}
          className="flex flex-col items-start lg:col-span-6"
        >
          <h1 className="font-display text-5xl font-medium tracking-tight leading-[1.05] text-[var(--ocean-ink)] sm:text-6xl lg:text-[4.5rem]">
            Painterly worlds shaped by{" "}
            <span className="inline-block pb-1 italic leading-[1.12] text-[var(--ocean-teal)]">
              ocean tides
            </span>
          </h1>

          <p className="mt-6 max-w-[44ch] text-base leading-relaxed text-[var(--ocean-muted)] sm:text-lg">
            A quiet digital gallery of watercolor illustrations, panoramic
            scroll spreads, and tactile folio studies.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton
              href="#spreads"
              className="gap-2.5 rounded-full bg-[var(--accent-sun)] px-7 py-3.5 text-sm font-medium text-[var(--accent-sun-ink)] shadow-lg shadow-[var(--ocean-shadow)] transition-colors hover:bg-[var(--accent-sun-hover)]"
            >
              <span>Explore Works</span>
              <ArrowDownRight size={17} weight="light" />
            </MagneticButton>

            <MagneticButton
              href="#folio-3d"
              className="gap-2.5 rounded-full border border-[var(--ocean-border)] bg-[color-mix(in_srgb,var(--ocean-surface)_82%,transparent)] px-6 py-3.5 text-sm font-medium text-[var(--ocean-ink)] backdrop-blur-md transition-colors hover:border-[var(--accent-sun)]"
            >
              <Cube size={17} weight="light" />
              <span>Inspect 3D Folio</span>
            </MagneticButton>
          </div>
        </motion.div>

        {/* Right featured tall poster plate */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 36, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.0, delay: 0.14, ease: EASE_OCEAN }}
          className="flex justify-center lg:col-span-6 lg:justify-end"
        >
          <div className="w-full max-w-[430px]">
            <TiltPlate maxTilt={6}>
              <button
                type="button"
                onClick={() => onInspect(featuredWork)}
                className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sun)]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[var(--ocean-surface)] plate-shadow">
                  <Image
                    src={featuredWork.image}
                    alt={featuredWork.title}
                    fill
                    priority
                    sizes="(max-width: 768px) 90vw, 430px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl font-medium text-[var(--ocean-ink)] transition-colors group-hover:text-[var(--ocean-teal)]">
                    {featuredWork.title}
                  </span>
                  <span className="shrink-0 text-xs font-medium text-[var(--ocean-muted)]">
                    {featuredWork.year}
                  </span>
                </div>
              </button>
            </TiltPlate>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
