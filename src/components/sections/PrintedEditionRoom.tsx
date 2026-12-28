"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Book, ArrowsClockwise } from "@phosphor-icons/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN, SPRING_TIDE } from "@/lib/motion";
import { FlatLayBook } from "@/components/ui/FlatLayBook";
import { JellyfishDriftLayer } from "@/components/sea/JellyfishDriftLayer";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

interface PrintedEditionRoomProps {
  coverWork: Artwork;
  spreadWorks: Artwork[];
  bookmarks: Artwork[];
  onInspect: (art: Artwork) => void;
}

export function PrintedEditionRoom({
  coverWork,
  spreadWorks,
  bookmarks,
  onInspect,
}: PrintedEditionRoomProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const reduce = useReducedMotion();

  const activeSpread = spreadWorks[spreadIndex] ?? spreadWorks[0] ?? coverWork;

  const turnPage = () => {
    setIsOpen(true);
    setSpreadIndex((prev) => (prev + 1) % spreadWorks.length);
  };

  return (
    <section
      id="edition"
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-20 sm:py-28"
    >
      {/* Scroll-driven Sumi-e brush mask paints the underwater jade light shafts */}
      <BrushPaintedBackground variant="edition" direction="rtl" />
      {/* Scroll-triggered translucent sea-green jellyfish & rising bubbles */}
      <JellyfishDriftLayer />

      <div className="relative z-10 mx-auto max-w-[1380px] px-6 sm:px-10">
        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: EASE_OCEAN }}
          className="font-display text-4xl font-medium tracking-tight text-[var(--sea-ink)] sm:text-5xl"
        >
          Printed Folio and Bookmarks
        </motion.h2>

        {/* Bottom-row reference layout: Flat-Lay Editorial Book beside 4 Slender Vertical Bookmarks */}
        <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Interactive 2D Flat-Lay Hardcover & Open Spread Book */}
          <div className="lg:col-span-6">
            <FlatLayBook
              coverImage={coverWork.image}
              coverTitle={coverWork.title}
              spreadImage={activeSpread.image}
              spreadTitle={activeSpread.title}
              spreadYear={activeSpread.year}
              isOpen={isOpen}
              onToggleOpen={() => setIsOpen((v) => !v)}
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--sea-line)] pt-4">
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setIsOpen((v) => !v)}
                  className="group relative inline-flex items-center gap-2 py-1 text-xs font-medium text-[var(--sea-ink)] transition-opacity hover:opacity-80"
                >
                  {isOpen ? (
                    <>
                      <Book size={15} weight="light" />
                      <span>Close Cover</span>
                    </>
                  ) : (
                    <>
                      <BookOpen size={15} weight="light" />
                      <span>Open Spread</span>
                    </>
                  )}
                  <SumiBrushUnderline active color="#e48a3b" />
                </button>

                <button
                  type="button"
                  onClick={turnPage}
                  className="group relative inline-flex items-center gap-2 py-1 text-xs font-medium text-[var(--sea-muted)] transition-colors hover:text-[var(--sea-ink)]"
                >
                  <ArrowsClockwise size={14} weight="light" />
                  <span>Turn Page</span>
                  <SumiBrushUnderline color="#177a6b" />
                </button>
              </div>

              <span className="text-xs text-[var(--sea-muted)]">
                {isOpen ? activeSpread.title : "Select folio to open"}
              </span>
            </div>
          </div>

          {/* 4 Vertical Bookmark Strips */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
              {bookmarks.map((mark, idx) => (
                <motion.button
                  key={mark.id}
                  type="button"
                  onClick={() => onInspect(mark)}
                  initial={reduce ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={reduce ? undefined : { y: -12 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    ...SPRING_TIDE,
                    delay: reduce ? 0 : idx * 0.05,
                  }}
                  className="group flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)]"
                >
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] art-plate-soft">
                    <Image
                      src={mark.image}
                      alt={mark.title}
                      fill
                      sizes="(max-width: 640px) 44vw, 15vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <span className="mt-3 font-display text-lg font-medium leading-snug text-[var(--sea-ink)] transition-colors group-hover:text-[var(--sea-emerald)]">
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
