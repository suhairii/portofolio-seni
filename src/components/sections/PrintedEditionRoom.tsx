"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Book, ArrowsClockwise } from "@phosphor-icons/react";
import type { Artwork, RevealAnimation, SlideAnimation } from "@/data/artworks";
import { EASE_OCEAN, SPRING_TIDE } from "@/lib/motion";
import { FlatLayBook } from "@/components/ui/FlatLayBook";
import {
  MarineLifeLayer,
  type MarineZone,
} from "@/components/sea/MarineLifeLayer";
import {
  BrushPaintedBackground,
  type PaintedRegionVariant,
} from "@/components/sea/BrushPaintedBackground";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";
import { ArtPlateReveal } from "@/components/ui/ArtPlateReveal";

interface PrintedEditionRoomProps {
  id?: string;
  heading: string;
  subtitle?: string;
  coverWork?: Artwork;
  spreadWorks: Artwork[];
  bookmarks: Artwork[];
  tone?: "light" | "deep";
  marineZone?: MarineZone;
  brushVariant?: PaintedRegionVariant;
  brushDirection?: "ltr" | "rtl";
  showStrips?: boolean;
  slideAnimation?: SlideAnimation;
  revealStyle?: RevealAnimation;
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

export function PrintedEditionRoom({
  id = "edition",
  heading,
  subtitle,
  coverWork,
  spreadWorks,
  bookmarks,
  tone = "light",
  marineZone = "edition",
  brushVariant = "edition",
  brushDirection = "rtl",
  showStrips = true,
  slideAnimation = "book-turn",
  revealStyle = "curtain",
  showMarineLife = true,
  onInspect,
}: PrintedEditionRoomProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";

  if (!coverWork) return null;

  const safeSpreads = spreadWorks.length > 0 ? spreadWorks : [coverWork];
  const activeSpread =
    safeSpreads[spreadIndex % safeSpreads.length] ?? coverWork;

  const turnPage = () => {
    setIsOpen(true);
    setSpreadIndex((prev) => (prev + 1) % safeSpreads.length);
  };

  const headingColor = isDeep ? "text-[#eff8f5]" : "text-[#062420]";
  const mutedColor = isDeep ? "text-[#c4e4db]" : "text-[#113f39]";
  const borderClass = isDeep ? "border-[#eff8f5]/20" : "border-[#062420]/18";

  return (
    <section
      id={id}
      data-ocean-tone={tone}
      className="relative z-10 scroll-mt-16 overflow-hidden bg-transparent py-16 sm:py-24"
    >
      <BrushPaintedBackground
        variant={brushVariant}
        direction={brushDirection}
      />
      {showMarineLife && <MarineLifeLayer zone={marineZone} />}

      <div className="relative z-10 mx-auto max-w-[1380px] px-5 sm:px-10">
        <div className="overflow-hidden">
          <motion.h2
            initial={reduce ? false : { y: "100%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.8, ease: EASE_OCEAN }}
            className={`font-display text-3xl font-medium tracking-tight sm:text-5xl ${headingColor}`}
          >
            {heading}
          </motion.h2>
        </div>
        {subtitle && (
          <p className={`mt-2 max-w-[60ch] text-xs sm:text-sm ${mutedColor}`}>
            {subtitle}
          </p>
        )}

        <div className="mt-8 grid grid-cols-1 items-center gap-10 sm:mt-10 lg:grid-cols-12 lg:gap-10">
          <div
            className={
              showStrips && bookmarks.length > 0
                ? "lg:col-span-6"
                : "mx-auto w-full max-w-2xl lg:col-span-12"
            }
          >
            <FlatLayBook
              coverImage={coverWork.image}
              coverTitle={coverWork.title}
              spreadImage={activeSpread.image}
              spreadTitle={activeSpread.title}
              spreadYear={activeSpread.year}
              isOpen={isOpen}
              slideAnimation={slideAnimation}
              onToggleOpen={() => setIsOpen((v) => !v)}
            />

            <div
              className={`mt-4 flex flex-wrap items-center justify-between gap-4 border-t pt-4 ${borderClass}`}
            >
              <div className="flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setIsOpen((v) => !v)}
                  className={`group relative inline-flex items-center gap-2 py-1 text-xs font-medium transition-opacity hover:opacity-80 ${headingColor}`}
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
                  <SumiBrushUnderline
                    active
                    color={isDeep ? "#f2aa5c" : "#e48a3b"}
                  />
                </button>

                {safeSpreads.length > 1 && (
                  <button
                    type="button"
                    onClick={turnPage}
                    className={`group relative inline-flex items-center gap-2 py-1 text-xs font-medium transition-colors ${mutedColor} hover:${headingColor}`}
                  >
                    <ArrowsClockwise size={14} weight="light" />
                    <span>Turn Page</span>
                    <SumiBrushUnderline
                      color={isDeep ? "#a8e6d8" : "#0c4f45"}
                    />
                  </button>
                )}
              </div>

              <span className={`text-xs ${mutedColor}`}>
                {isOpen ? activeSpread.title : "Select folio to open"}
              </span>
            </div>
          </div>

          {showStrips && bookmarks.length > 0 && (
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
                {bookmarks.slice(0, 4).map((mark, idx) => (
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
                      tone={tone}
                      revealStyle={revealStyle}
                      revealIndex={idx}
                      onClick={() => onInspect(mark)}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
