"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Book, ArrowsClockwise } from "@phosphor-icons/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN, SPRING_TIDE } from "@/lib/motion";

const ArtBook3D = dynamic(
  () => import("@/components/three/ArtBook3D").then((mod) => mod.ArtBook3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-sm border border-[var(--ocean-border)] bg-[var(--ocean-surface)] sm:h-[480px] lg:h-[540px]">
        <span className="text-sm text-[var(--ocean-muted)]">
          Preparing 3D Folio...
        </span>
      </div>
    ),
  }
);

interface ArtifactRoomProps {
  coverWork: Artwork;
  spreadWorks: Artwork[];
  bookmarks: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function ArtifactRoom({
  coverWork,
  spreadWorks,
  bookmarks,
  onInspect,
}: ArtifactRoomProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const reduce = useReducedMotion();

  const activeSpread = spreadWorks[spreadIndex] ?? spreadWorks[0] ?? coverWork;

  const cycleSpread = () => {
    setIsOpen(true);
    setSpreadIndex((prev) => (prev + 1) % spreadWorks.length);
  };

  return (
    <section
      id="folio-3d"
      className="relative z-10 border-t border-[var(--ocean-border)] bg-[var(--ocean-surface)] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-6 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE_OCEAN }}
          className="max-w-[54ch]"
        >
          <h2 className="font-display text-4xl font-medium tracking-tight leading-[1.08] text-[var(--ocean-ink)] sm:text-5xl">
            Printed Folio and Bookmarks
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ocean-muted)] sm:text-base">
            Drag to rotate the 3D hardcover edition, open its pages to browse
            spreads, or select any vertical bookmark print.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Interactive 3D Hardcover Book Stage */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-sm border border-[var(--ocean-border)] bg-gradient-to-b from-[var(--ocean-canvas)] to-[var(--ocean-surface-elevated)]">
              <ArtBook3D
                coverImage={coverWork.image}
                spreadImage={activeSpread.image}
                isOpen={isOpen}
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-sun)] px-5 py-2.5 text-xs font-medium text-[var(--accent-sun-ink)] transition-colors hover:bg-[var(--accent-sun-hover)] active:scale-[0.98]"
                >
                  {isOpen ? (
                    <>
                      <Book size={16} weight="light" />
                      <span>Close Cover</span>
                    </>
                  ) : (
                    <>
                      <BookOpen size={16} weight="light" />
                      <span>Open Spread</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={cycleSpread}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface-elevated)] px-5 py-2.5 text-xs font-medium text-[var(--ocean-ink)] transition-colors hover:border-[var(--accent-sun)] active:scale-[0.98]"
                >
                  <ArrowsClockwise size={15} weight="light" />
                  <span>Turn Page</span>
                </button>
              </div>

              <p className="text-xs text-[var(--ocean-muted)]">
                {isOpen
                  ? `Showing spread: ${activeSpread.title}`
                  : `Edition cover: ${coverWork.title}`}
              </p>
            </div>
          </div>

          {/* Four Vertical Bookmark Prints */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {bookmarks.map((mark, idx) => (
                <motion.button
                  key={mark.id}
                  type="button"
                  onClick={() => onInspect(mark)}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={reduce ? undefined : { y: -12 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    ...SPRING_TIDE,
                    delay: reduce ? 0 : idx * 0.06,
                  }}
                  className="group flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sun)]"
                >
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-sm bg-[var(--ocean-canvas)] plate-shadow">
                    <Image
                      src={mark.image}
                      alt={mark.title}
                      fill
                      sizes="(max-width: 640px) 44vw, (max-width: 1024px) 22vw, 140px"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-3 font-display text-lg font-medium leading-snug text-[var(--ocean-ink)] transition-colors group-hover:text-[var(--ocean-teal)]">
                    {mark.title}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
