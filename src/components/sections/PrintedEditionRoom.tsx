"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Book, ArrowsClockwise } from "@phosphor-icons/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN, SPRING_TIDE } from "@/lib/motion";
import { FlatLayBook } from "@/components/ui/FlatLayBook";
import { JellyfishDriftLayer } from "@/components/sea/JellyfishDriftLayer";
import { SeaFloraLayer } from "@/components/sea/SeaFloraLayer";
import { BrushPaintedBackground } from "@/components/sea/BrushPaintedBackground";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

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
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-16 sm:py-24"
    >
      <BrushPaintedBackground variant="edition" direction="rtl" />
      <JellyfishDriftLayer zone="edition" />
      <SeaFloraLayer zone="edition" />

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="overflow-hidden">
          <motion.h2
            initial={reduce ? false : { y: "100%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.8, ease: EASE_OCEAN }}
            className="font-display text-3xl font-medium tracking-tight text-[var(--sea-ink)] sm:text-5xl"
          >
            Printed Folio and Bookmarks
          </motion.h2>
        </div>

        <div className="mt-8 grid grid-cols-1 items-center gap-10 sm:mt-10 lg:grid-cols-12 lg:gap-10">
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

          {/* 4 Vertical Bookmark Strips with spring lift & Awwwards plate reveal */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
              {bookmarks.map((mark, idx) => (
                <motion.div
                  key={mark.id}
                  whileHover={reduce ? undefined : { y: -10 }}
                  transition={SPRING_TIDE}
                >
                  <ArtPlateReveal
                    src={mark.image}
                    alt={mark.title}
                    title={mark.title}
                    aspectClass="aspect-[9/16]"
                    sizes="(max-width: 640px) 44vw, 15vw"
                    delay={idx * 0.07}
                    titleClassName="text-base sm:text-lg"
                    softShadow
                    onClick={() => onInspect(mark)}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
