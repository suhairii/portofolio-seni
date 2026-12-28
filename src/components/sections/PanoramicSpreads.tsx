"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";
import type { Artwork } from "@/data/artworks";

gsap.registerPlugin(ScrollTrigger);

interface PanoramicSpreadsProps {
  spreads: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function PanoramicSpreads({
  spreads,
  onInspect,
}: PanoramicSpreadsProps) {
  const wrapRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !wrapRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const wrap = wrapRef.current!;
      const track = trackRef.current!;

      const getDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 120);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top top",
          end: () => `+=${getDistance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [reduce, spreads.length]);

  return (
    <section
      id="spreads"
      ref={wrapRef}
      className="relative z-10 overflow-hidden bg-[var(--ocean-canvas)] py-20 lg:py-0"
    >
      <div className="flex flex-col justify-center lg:min-h-[100dvh]">
        {/* Stacked section intro */}
        <div className="mx-auto w-full max-w-[1360px] px-6 pb-8 sm:px-8 lg:pt-24 lg:pb-10">
          <h2 className="font-display text-4xl font-medium tracking-tight leading-[1.08] text-[var(--ocean-ink)] sm:text-5xl">
            Panoramic Spreads
          </h2>
          <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-[var(--ocean-muted)] sm:text-base">
            Wide horizontal plates composed like unfolded art books drifting
            across the tide. Select any spread to inspect in full detail.
          </p>
        </div>

        {/* Horizontal scroll track (GSAP pinned on desktop, snap scroll on mobile) */}
        <div
          ref={trackRef}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 sm:px-8 lg:w-max lg:snap-none lg:gap-12 lg:overflow-visible lg:px-[max(2rem,calc((100vw-1360px)/2+2rem))] lg:pb-8"
        >
          {spreads.map((spread) => (
            <article
              key={spread.id}
              className="w-[84vw] shrink-0 snap-center sm:w-[70vw] lg:w-[60vw] lg:max-w-[820px]"
            >
              <button
                type="button"
                onClick={() => onInspect(spread)}
                className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sun)]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[var(--ocean-surface)] plate-shadow">
                  <Image
                    src={spread.image}
                    alt={spread.title}
                    fill
                    sizes="(max-width: 768px) 84vw, 60vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-[var(--ocean-ink)] transition-colors group-hover:text-[var(--ocean-teal)] sm:text-3xl">
                      {spread.title}
                    </h3>
                    <p className="mt-1 text-xs text-[var(--ocean-muted)] sm:text-sm">
                      {spread.medium}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-[var(--ocean-muted)]">
                    {spread.year}
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>

        {/* Subtle hairline tide progress line (desktop only, no heavy track bar) */}
        <div className="mx-auto hidden w-full max-w-[1360px] px-8 pt-4 lg:block">
          <div className="h-[1px] w-full bg-[var(--ocean-border)]">
            <div
              ref={progressBarRef}
              className="h-[2px] w-full origin-left scale-x-0 bg-[var(--accent-sun)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
