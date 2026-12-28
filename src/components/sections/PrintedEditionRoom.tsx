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
      <div className="flex h-[380px] w-full items-center justify-center sm:h-[440px]">
        <span className="text-xs text-[var(--ocean-muted)]">
          Loading 3D Folio...
        </span>
      </div>
    ),
  }
);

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
      className="relative z-10 scroll-mt-20 border-t border-[var(--ocean-line)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10">
        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, ease: EASE_OCEAN }}
          className="font-display text-4xl font-medium tracking-tight text-[var(--ocean-ink)] sm:text-5xl"
        >
          Printed Folio and Bookmarks
        </motion.h2>

        {/* Bottom-row reference layout: Floating 3D Book beside 4 Slender Vertical Bookmarks */}
        <div className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Interactive 3D Book floating cleanly in open ocean mist */}
          <div className="lg:col-span-6">
            <ArtBook3D
              coverImage={coverWork.image}
              spreadImage={activeSpread.image}
              isOpen={isOpen}
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--ocean-line)] pt-4">
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setIsOpen((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ocean-ink)] underline decoration-[var(--accent-sun)] decoration-2 underline-offset-4 transition-opacity hover:opacity-75"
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
                </button>

                <button
                  type="button"
                  onClick={turnPage}
                  className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ocean-muted)] transition-colors hover:text-[var(--ocean-ink)]"
                >
                  <ArrowsClockwise size={14} weight="light" />
                  <span>Turn Page</span>
                </button>
              </div>

              <span className="text-xs text-[var(--ocean-muted)]">
                {isOpen ? activeSpread.title : "Drag to rotate"}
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
                  className="group flex flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ocean-teal)]"
                >
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[2px] bg-[var(--ocean-paper)] art-plate-soft">
                    <Image
                      src={mark.image}
                      alt={mark.title}
                      fill
                      sizes="(max-width: 640px) 44vw, 15vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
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
