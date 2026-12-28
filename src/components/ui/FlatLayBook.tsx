"use client";

import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { EASE_OCEAN } from "@/lib/motion";

interface FlatLayBookProps {
  coverImage: string;
  coverTitle: string;
  spreadImage: string;
  spreadTitle: string;
  spreadYear: string;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export function FlatLayBook({
  coverImage,
  coverTitle,
  spreadImage,
  spreadTitle,
  spreadYear,
  isOpen,
  onToggleOpen,
}: FlatLayBookProps) {
  const reduce = useReducedMotion();

  return (
    <div className="relative flex min-h-[360px] w-full items-center justify-center py-4 sm:min-h-[420px]">
      <AnimatePresence mode="wait">
        {!isOpen ? (
          /* Tactile Closed Hardcover Edition (2D flat-lay, zero WebGL) */
          <motion.button
            key="closed-folio"
            type="button"
            onClick={onToggleOpen}
            aria-label={`Open ${coverTitle} printed folio`}
            initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
            whileHover={reduce ? undefined : { y: -6 }}
            transition={{ duration: 0.45, ease: EASE_OCEAN }}
            className="group relative flex w-[250px] cursor-pointer items-stretch text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)] sm:w-[290px]"
          >
            {/* Sea-emerald linen spine */}
            <div className="relative w-4 shrink-0 rounded-l-[3px] bg-gradient-to-r from-[#104f46] via-[#177a6b] to-[#125d52]">
              <span
                aria-hidden="true"
                className="absolute top-12 inset-x-1 h-8 rounded-[1px] bg-[#e48a3b]/85"
              />
            </div>

            {/* Front hardcover board with inset archival print */}
            <div className="book-cover-shadow relative flex-1 overflow-hidden rounded-r-[3px] bg-[#1a6b5f] p-2.5">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[1px] bg-[var(--sea-paper)]">
                <Image
                  src={coverImage}
                  alt={coverTitle}
                  fill
                  sizes="290px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>

            {/* Archival page block thickness along right edge */}
            <div
              aria-hidden="true"
              className="my-1.5 w-2 shrink-0 rounded-r-[2px] border-y border-r border-[#0b3832]/15 bg-gradient-to-r from-[#e2eeea] via-[#f7fcfa] to-[#d2e4de]"
            />
          </motion.button>
        ) : (
          /* Tactile Open Spread Edition (2-page flat-lay matching reference bottom-left) */
          <motion.button
            key={`open-${spreadImage}`}
            type="button"
            onClick={onToggleOpen}
            aria-label={`Close ${spreadTitle} spread`}
            initial={reduce ? false : { opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: EASE_OCEAN }}
            className="book-spread-shadow group relative w-full max-w-[560px] cursor-pointer overflow-hidden rounded-[3px] border border-[#0b3832]/14 bg-[var(--sea-paper)] p-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)] sm:p-4"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1px] bg-[#e6f3ef]">
              <Image
                src={spreadImage}
                alt={spreadTitle}
                fill
                sizes="(max-width: 640px) 92vw, 540px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              {/* Authentic center book-fold crease shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-10 -translate-x-1/2"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(11, 56, 50, 0.16) 44%, rgba(11, 56, 50, 0.28) 50%, rgba(255, 255, 255, 0.22) 55%, transparent 100%)",
                }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[var(--sea-muted)]">
              <span className="font-display text-sm font-medium text-[var(--sea-ink)]">
                {spreadTitle}
              </span>
              <span>{spreadYear}</span>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
