"use client";

import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  isExternalUnoptimizedUrl,
  type SlideAnimation,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { getSlideMotionConfig } from "@/lib/animations";

interface FlatLayBookProps {
  coverImage: string;
  coverTitle: string;
  spreadImage: string;
  spreadTitle: string;
  spreadYear: string;
  isOpen: boolean;
  slideAnimation?: SlideAnimation;
  pageDirection?: 1 | -1;
  onToggleOpen: () => void;
}

export function FlatLayBook({
  coverImage,
  coverTitle,
  spreadImage,
  spreadTitle,
  spreadYear,
  isOpen,
  slideAnimation = "book-turn",
  pageDirection = 1,
  onToggleOpen,
}: FlatLayBookProps) {
  const reduce = useReducedMotion();
  const pageMotion = getSlideMotionConfig(
    slideAnimation,
    pageDirection,
    Boolean(reduce)
  );

  return (
    <div
      className="relative flex min-h-[330px] w-full items-center justify-center py-3 sm:min-h-[410px]"
      style={{ perspective: 1300 }}
    >
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="closed-folio"
            type="button"
            onClick={onToggleOpen}
            aria-label={`Open ${coverTitle} printed folio`}
            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.95, y: -6 }}
            whileHover={reduce ? undefined : { y: -6 }}
            transition={{ duration: 0.55, ease: EASE_OCEAN }}
            className="group relative flex w-[224px] cursor-pointer items-stretch text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)] sm:w-[276px]"
          >
            <div className="relative w-3.5 shrink-0 rounded-l-[3px] bg-gradient-to-r from-[#104f46] via-[#177a6b] to-[#125d52] sm:w-4">
              <span
                aria-hidden="true"
                className="absolute top-10 inset-x-1 h-7 rounded-[1px] bg-[#e48a3b]/85 sm:top-12 sm:h-8"
              />
            </div>

            <div className="book-cover-shadow relative flex-1 overflow-hidden rounded-r-[3px] bg-[#1a6b5f] p-2 sm:p-2.5">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[1px] bg-[var(--sea-paper)]">
                <Image
                  src={coverImage}
                  alt={coverTitle}
                  fill
                  sizes="(max-width: 640px) 224px, 276px"
                  unoptimized={isExternalUnoptimizedUrl(coverImage)}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </div>

            <div
              aria-hidden="true"
              className="my-1.5 w-1.5 shrink-0 rounded-r-[2px] border-y border-r border-[#0b3832]/15 bg-gradient-to-r from-[#e2eeea] via-[#f8fcfa] to-[#d2e4de] sm:w-2"
            />
          </motion.button>
        ) : (
          <motion.button
            key={`open-${spreadImage}`}
            type="button"
            onClick={onToggleOpen}
            aria-label={`Close ${spreadTitle} spread`}
            style={{ transformOrigin: pageMotion.transformOrigin }}
            initial={pageMotion.initial}
            animate={pageMotion.animate}
            exit={pageMotion.exit}
            transition={pageMotion.transition}
            className="book-spread-shadow group relative w-full max-w-[540px] cursor-pointer overflow-hidden rounded-[3px] border border-[#0b3832]/12 bg-[var(--sea-paper)] p-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sea-emerald)] sm:p-4"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[1px] bg-[#e6f3ef]">
              <Image
                src={spreadImage}
                alt={spreadTitle}
                fill
                sizes="(max-width: 640px) 92vw, 520px"
                unoptimized={isExternalUnoptimizedUrl(spreadImage)}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-9 -translate-x-1/2"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(11, 56, 50, 0.14) 44%, rgba(11, 56, 50, 0.24) 50%, rgba(255, 255, 255, 0.24) 55%, transparent 100%)",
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
