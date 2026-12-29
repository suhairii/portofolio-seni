"use client";

import { useState, useRef, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useTransform,
  animate,
} from "motion/react";
import {
  CaretLeft,
  CaretRight,
  Sparkle,
  BookOpen,
  Stack,
  Waves,
} from "@phosphor-icons/react";
import type {
  Artwork,
  RevealAnimation,
  SlideAnimation,
} from "@/data/artworks";
import {
  getSlideMotionConfig,
  getSlidePresetLabel,
  REVEAL_ANIMATION_PRESETS,
  SLIDE_ANIMATION_PRESETS,
  SLIDE_PRESET_GROUPS,
  type SlidePresetGroup,
} from "@/lib/animations";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";
import {
  FlexiblePaperLeaf,
  SUPPLE_PAPER_EASE,
} from "@/components/ui/PhysicalBookStage";

interface AnimationPreviewPickerProps {
  slideAnimation: SlideAnimation;
  revealAnimation: RevealAnimation;
  sampleArtworks: Artwork[];
  showSlidePicker?: boolean;
  showRevealPicker?: boolean;
  onChangeSlide: (next: SlideAnimation) => void;
  onChangeReveal: (next: RevealAnimation) => void;
}

interface MiniSlide {
  id: string;
  title: string;
  series: string;
  year: string;
  image: string;
  rotation?: number;
}

interface MiniFlight {
  id: number;
  fromIdx: number;
  toIdx: number;
  dir: 1 | -1;
}

function MiniLeftCottonPage({
  slide,
  label,
  index,
  total,
}: {
  slide: MiniSlide;
  label: string;
  index: number;
  total: number;
}) {
  return (
    <div className="book-paper-surface relative flex h-full w-full flex-col justify-between overflow-hidden p-3.5 pr-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6"
        style={{
          background:
            "linear-gradient(270deg, rgba(12,38,34,0.20) 0%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.07] mix-blend-multiply"
      />
      <div className="relative z-10">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#136d5f]/10 px-2 py-0.5 text-[9px] font-semibold text-[#136d5f]">
          <BookOpen size={10} weight="light" />
          {label}
        </span>
        <p className="mt-2 truncate font-display text-base font-medium text-[#15312c]">
          {slide.title}
        </p>
        <p className="truncate text-[10px] text-[#486d65]">
          {slide.series} · {slide.year}
        </p>
      </div>
      <p className="relative z-10 font-mono text-[9px] text-[#5c7872]">
        PAGE 0{index + 1} / 0{total}
      </p>
    </div>
  );
}

function MiniRightCottonPage({
  slide,
  pageNumber,
}: {
  slide: MiniSlide;
  pageNumber: number;
}) {
  const deg = normalizeRotationDeg(slide.rotation);
  const isRotated = deg !== 0;

  return (
    <div className="book-paper-surface relative flex h-full w-full flex-col justify-between overflow-hidden p-3 pl-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-6"
        style={{
          background:
            "linear-gradient(90deg, rgba(12,38,34,0.18) 0%, rgba(255,255,255,0.22) 25%, transparent 100%)",
        }}
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[8px] tracking-[0.14em] text-[#5c7872]">
        <span>{slide.year}</span>
        <span>PAGE 0{pageNumber}</span>
      </div>
      <div className="relative my-1.5 flex min-h-0 flex-1 items-center justify-center">
        {slide.image ? (
          <div
            className="flex h-full w-full items-center justify-center"
            style={isRotated ? getArtworkRotationStyle(deg) : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={slide.title}
              draggable={false}
              className="max-h-full max-w-full object-contain mix-blend-multiply contrast-[1.03]"
            />
          </div>
        ) : null}
      </div>
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.075] mix-blend-multiply"
      />
    </div>
  );
}

export function AnimationPreviewPicker({
  slideAnimation,
  revealAnimation,
  sampleArtworks,
  showSlidePicker = true,
  showRevealPicker = true,
  onChangeSlide,
  onChangeReveal,
}: AnimationPreviewPickerProps) {
  const reduce = useReducedMotion();
  const [demoIdx, setDemoIdx] = useState(0);
  const [demoDir, setDemoDir] = useState<1 | -1>(1);
  const [activeGroup, setActiveGroup] = useState<"all" | SlidePresetGroup>(
    "all"
  );
  const [miniFlight, setMiniFlight] = useState<MiniFlight | null>(null);

  const flightCounterRef = useRef(0);
  const activeIdRef = useRef(0);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);

  const flipAngle = useMotionValue(0);
  const flipDirVal = useMotionValue(1);
  const sheetXProgress = useMotionValue(0);

  const leftShadow = useTransform(
    flipAngle,
    [-180, -135, -90, 0],
    [0.48, 0.3, 0, 0]
  );
  const rightShadow = useTransform(
    flipAngle,
    [-180, -90, -45, 0],
    [0, 0, 0.3, 0.48]
  );
  const sheetX = useTransform(sheetXProgress, [0, 1], ["0%", "-106%"]);

  useEffect(() => {
    return () => {
      animRef.current?.stop();
    };
  }, []);

  const demoSlides: MiniSlide[] =
    sampleArtworks.length >= 2
      ? sampleArtworks.slice(0, 6).map((a, idx) => ({
          id: a.id,
          title: a.title,
          series: a.series || `Page 0${idx + 1}`,
          year: a.year,
          image: a.image,
          rotation: a.rotation,
        }))
      : [
          {
            id: "sample-1",
            title: "Exhibition Page 01",
            series: "Traditional Arts",
            year: "2025",
            image: sampleArtworks[0]?.image || "",
            rotation: sampleArtworks[0]?.rotation,
          },
          {
            id: "sample-2",
            title: "Exhibition Page 02",
            series: "Digital Arts",
            year: "2025",
            image: sampleArtworks[0]?.image || "",
            rotation: sampleArtworks[0]?.rotation,
          },
        ];

  const activeSlide = demoSlides[demoIdx % demoSlides.length];
  const slideMotion = getSlideMotionConfig(
    slideAnimation,
    demoDir,
    Boolean(reduce)
  );

  const activeMeta = SLIDE_ANIMATION_PRESETS.find(
    (p) => p.id === slideAnimation
  );
  const isBookStyle = activeMeta?.group === "book";
  const usesPhysicalPaperDemo =
    !reduce &&
    (slideAnimation === "book-turn" ||
      slideAnimation === "book-fold" ||
      slideAnimation === "book-sheet");

  const visiblePresets =
    activeGroup === "all"
      ? SLIDE_ANIMATION_PRESETS
      : SLIDE_ANIMATION_PRESETS.filter((p) => p.group === activeGroup);

  const triggerDemo = (dir: 1 | -1, forcedAnim?: SlideAnimation) => {
    const mode = forcedAnim ?? slideAnimation;
    const baseIdx = miniFlight ? miniFlight.toIdx : demoIdx;
    const nextIdx = (baseIdx + dir + demoSlides.length) % demoSlides.length;
    setDemoDir(dir);

    const shouldUsePaper =
      !reduce &&
      (mode === "book-turn" || mode === "book-fold" || mode === "book-sheet");

    if (!shouldUsePaper) {
      animRef.current?.stop();
      activeIdRef.current += 1;
      setMiniFlight(null);
      setDemoIdx(nextIdx);
      return;
    }

    animRef.current?.stop();
    flightCounterRef.current += 1;
    const id = flightCounterRef.current;
    activeIdRef.current = id;
    flipDirVal.set(dir);
    setMiniFlight({ id, fromIdx: baseIdx, toIdx: nextIdx, dir });

    if (mode === "book-sheet") {
      sheetXProgress.set(dir === 1 ? 0 : 1);
      animRef.current = animate(sheetXProgress, dir === 1 ? 1 : 0, {
        duration: 0.68,
        ease: SUPPLE_PAPER_EASE,
        onComplete: () => {
          if (activeIdRef.current !== id) return;
          setDemoIdx(nextIdx);
          setMiniFlight(null);
        },
      });
    } else {
      flipAngle.set(dir === 1 ? 0 : -180);
      animRef.current = animate(flipAngle, dir === 1 ? -180 : 0, {
        duration: mode === "book-fold" ? 0.82 : 0.92,
        ease: SUPPLE_PAPER_EASE,
        onComplete: () => {
          if (activeIdRef.current !== id) return;
          setDemoIdx(nextIdx);
          setMiniFlight(null);
        },
      });
    }
  };

  const presetLabel = getSlidePresetLabel(slideAnimation);
  const fromSlide = miniFlight
    ? demoSlides[miniFlight.fromIdx % demoSlides.length]
    : activeSlide;
  const toSlide = miniFlight
    ? demoSlides[miniFlight.toIdx % demoSlides.length]
    : activeSlide;
  const isFwd = miniFlight?.dir === 1;

  return (
    <div className="space-y-4 rounded-xl border border-[#082e29]/12 bg-[#edf7f4]/80 p-4">
      {showSlidePicker && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082e29]">
                <Sparkle size={13} weight="fill" className="text-[#136d5f]" />
                <span>Artwork Swap &amp; Page-Turn Animations (12 Models)</span>
              </p>
              <p className="text-[11px] text-[#38665f]">
                Plays whenever visitors drag, swipe, or click arrows to flip between pages (4 supple Paper &amp; Book turns, 4 3D Cards, 4 Ocean reveals).
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => triggerDemo(-1)}
                aria-label="Preview flip left"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/16 bg-white text-[#082e29] hover:border-[#136d5f]"
              >
                <CaretLeft size={12} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => triggerDemo(1)}
                className="inline-flex items-center gap-1 rounded-full bg-[#136d5f] px-3 py-1 text-[10px] font-semibold text-white hover:bg-[#0e574c]"
              >
                <span>Test Flip</span>
                <CaretRight size={11} weight="bold" />
              </button>
            </div>
          </div>

          {/* Interactive Live Visual Spread Stage */}
          <div
            className="relative mt-3 overflow-hidden rounded-xl border border-[#082e29]/14 px-4 py-5"
            style={{
              perspective: 1400,
              background:
                "linear-gradient(135deg, #cde7df 0%, #e6f5f0 50%, #c4e3da 100%)",
            }}
          >
            {usesPhysicalPaperDemo ? (
              /* REAL SUPPLE 3-SEGMENT FLEXIBLE MINI PAPER FLIP PREVIEW */
              <div className="mx-auto max-w-md rounded-[6px] bg-gradient-to-br from-[#124c44] to-[#0e3e37] p-1.5 shadow-lg">
                <div className="flex items-stretch">
                  <div
                    aria-hidden="true"
                    className="book-stack-left w-1.5 shrink-0 rounded-l-[2px]"
                  />
                  <div
                    className="book-paper-surface relative h-40 flex-1 rounded-[2px] sm:h-44"
                    style={{
                      perspective: "1100px",
                      overflow:
                        slideAnimation === "book-sheet" ? "hidden" : "visible",
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px -translate-x-1/2 bg-[#0e2d27]/20"
                    />

                    {/* Static Solid Underlay */}
                    <div className="grid h-full w-full grid-cols-2 overflow-hidden rounded-[2px]">
                      {!miniFlight ? (
                        <>
                          <MiniLeftCottonPage
                            slide={activeSlide}
                            label={presetLabel}
                            index={demoIdx % demoSlides.length}
                            total={demoSlides.length}
                          />
                          <MiniRightCottonPage
                            slide={activeSlide}
                            pageNumber={(demoIdx % demoSlides.length) + 1}
                          />
                        </>
                      ) : slideAnimation === "book-sheet" ? (
                        <>
                          <MiniLeftCottonPage
                            slide={isFwd ? toSlide : fromSlide}
                            label={presetLabel}
                            index={
                              (isFwd ? miniFlight.toIdx : miniFlight.fromIdx) %
                              demoSlides.length
                            }
                            total={demoSlides.length}
                          />
                          <MiniRightCottonPage
                            slide={isFwd ? toSlide : fromSlide}
                            pageNumber={
                              ((isFwd ? miniFlight.toIdx : miniFlight.fromIdx) %
                                demoSlides.length) +
                              1
                            }
                          />
                        </>
                      ) : (
                        <>
                          <div className="relative h-full">
                            <MiniLeftCottonPage
                              slide={isFwd ? fromSlide : toSlide}
                              label={presetLabel}
                              index={
                                (isFwd
                                  ? miniFlight.fromIdx
                                  : miniFlight.toIdx) % demoSlides.length
                              }
                              total={demoSlides.length}
                            />
                            <motion.div
                              aria-hidden="true"
                              style={{
                                opacity: leftShadow,
                                background:
                                  "linear-gradient(270deg, rgba(10,32,28,0.45) 0%, transparent 100%)",
                              }}
                              className="pointer-events-none absolute inset-0 z-20"
                            />
                          </div>
                          <div className="relative h-full">
                            <MiniRightCottonPage
                              slide={isFwd ? toSlide : fromSlide}
                              pageNumber={
                                ((isFwd
                                  ? miniFlight.toIdx
                                  : miniFlight.fromIdx) %
                                  demoSlides.length) +
                                1
                              }
                            />
                            <motion.div
                              aria-hidden="true"
                              style={{
                                opacity: rightShadow,
                                background:
                                  "linear-gradient(90deg, rgba(10,32,28,0.45) 0%, transparent 100%)",
                              }}
                              className="pointer-events-none absolute inset-0 z-20"
                            />
                          </div>
                        </>
                      )}
                    </div>

                    {/* Supple 3-Segment Flexible Paper Leaf Overlay */}
                    {miniFlight &&
                      (slideAnimation === "book-sheet" ? (
                        <motion.div
                          key={`mini-sheet-${miniFlight.id}`}
                          style={{ x: sheetX }}
                          className="pointer-events-none absolute inset-0 z-30 grid grid-cols-2 overflow-hidden rounded-[2px] shadow-xl"
                        >
                          <MiniLeftCottonPage
                            slide={isFwd ? fromSlide : toSlide}
                            label={presetLabel}
                            index={
                              (isFwd ? miniFlight.fromIdx : miniFlight.toIdx) %
                              demoSlides.length
                            }
                            total={demoSlides.length}
                          />
                          <MiniRightCottonPage
                            slide={isFwd ? fromSlide : toSlide}
                            pageNumber={
                              ((isFwd ? miniFlight.fromIdx : miniFlight.toIdx) %
                                demoSlides.length) +
                              1
                            }
                          />
                        </motion.div>
                      ) : (
                        <FlexiblePaperLeaf
                          key={`mini-flex-${miniFlight.id}`}
                          flipAngle={flipAngle}
                          flipDir={flipDirVal}
                          maxAngle={-180}
                          anchorLeft="50%"
                          totalWidthClass="w-[16.6667%]"
                          flexIntensity={
                            slideAnimation === "book-fold" ? 1.25 : 1
                          }
                          frontFace={
                            <MiniRightCottonPage
                              slide={isFwd ? fromSlide : toSlide}
                              pageNumber={
                                ((isFwd
                                  ? miniFlight.fromIdx
                                  : miniFlight.toIdx) %
                                  demoSlides.length) +
                                1
                              }
                            />
                          }
                          backFace={
                            <MiniLeftCottonPage
                              slide={isFwd ? toSlide : fromSlide}
                              label={presetLabel}
                              index={
                                (isFwd
                                  ? miniFlight.toIdx
                                  : miniFlight.fromIdx) % demoSlides.length
                              }
                              total={demoSlides.length}
                            />
                          }
                        />
                      ))}
                  </div>
                  <div
                    aria-hidden="true"
                    className="book-stack-right w-1.5 shrink-0 rounded-r-[2px]"
                  />
                </div>
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${slideAnimation}-${demoIdx}`}
                  style={{ transformOrigin: slideMotion.transformOrigin }}
                  initial={slideMotion.initial}
                  animate={slideMotion.animate}
                  exit={slideMotion.exit}
                  transition={slideMotion.transition}
                  className={`relative mx-auto max-w-md overflow-hidden rounded-md shadow-md ${
                    isBookStyle
                      ? "border-2 border-[#165c52] bg-[#f9f7f2]"
                      : "border border-[#082e29]/12 bg-white/95"
                  }`}
                >
                  {isBookStyle && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-6 -translate-x-1/2"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent 0%, rgba(8,46,41,0.12) 45%, rgba(8,46,41,0.24) 50%, rgba(255,255,255,0.45) 56%, transparent 100%)",
                      }}
                    />
                  )}

                  <div className="grid grid-cols-12 items-center">
                    <div className="col-span-6 p-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e2f3ec] px-2 py-0.5 text-[9px] font-semibold text-[#136d5f]">
                        {isBookStyle ? (
                          <BookOpen size={10} weight="light" />
                        ) : activeMeta?.group === "cards" ? (
                          <Stack size={10} weight="light" />
                        ) : (
                          <Waves size={10} weight="light" />
                        )}
                        {presetLabel}
                      </span>
                      <p className="mt-2 truncate font-display text-base font-medium text-[#082e29]">
                        {activeSlide.title}
                      </p>
                      <p className="truncate text-[10px] text-[#3b6a62]">
                        {activeSlide.series} · {activeSlide.year}
                      </p>
                      <p className="mt-2 font-mono text-[9px] text-[#55827a]">
                        PAGE 0{(demoIdx % demoSlides.length) + 1} / 0
                        {demoSlides.length}
                      </p>
                    </div>

                    <div className="col-span-6 h-32 bg-[#f9f7f2] p-2">
                      <div className="flex h-full w-full items-center justify-center overflow-hidden">
                        {activeSlide.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={activeSlide.image}
                            alt={activeSlide.title}
                            style={getArtworkRotationStyle(
                              activeSlide.rotation
                            )}
                            className="max-h-full max-w-full object-contain mix-blend-multiply"
                          />
                        ) : null}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          {/* Preset Category Tabs */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {SLIDE_PRESET_GROUPS.map((grp) => {
              const selected = activeGroup === grp.id;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setActiveGroup(grp.id)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                    selected
                      ? "bg-[#082e29] text-[#f8fcfa]"
                      : "bg-white/80 text-[#245750] hover:bg-white"
                  }`}
                >
                  {grp.label}
                </button>
              );
            })}
          </div>

          {/* Selectable Slide Preset Grid */}
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {visiblePresets.map((preset) => {
              const active = slideAnimation === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onChangeSlide(preset.id);
                    triggerDemo(1, preset.id);
                  }}
                  className={`rounded-lg border p-2.5 text-left transition-colors ${
                    active
                      ? "border-[#136d5f] bg-white shadow-xs"
                      : "border-[#082e29]/10 bg-white/65 hover:border-[#136d5f]/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#082e29]">
                      {preset.label}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-medium ${
                        preset.group === "book"
                          ? "bg-[#e48a3b]/15 text-[#9e5311]"
                          : preset.group === "cards"
                          ? "bg-[#136d5f]/12 text-[#136d5f]"
                          : "bg-[#082e29]/10 text-[#245750]"
                      }`}
                    >
                      {preset.group === "book"
                        ? "Book"
                        : preset.group === "cards"
                        ? "3D / Deck"
                        : "Ocean"}
                    </span>
                  </div>
                  <span className="mt-0.5 block text-[10px] leading-snug text-[#3b6a62]">
                    {preset.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showRevealPicker && (
        <div
          className={
            showSlidePicker ? "border-t border-[#082e29]/10 pt-3.5" : ""
          }
        >
          <p className="text-xs font-semibold text-[#082e29]">
            Scroll-In Card Reveal Animation
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {REVEAL_ANIMATION_PRESETS.map((preset) => {
              const active = revealAnimation === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeReveal(preset.id)}
                  title={preset.shortDesc}
                  className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[#136d5f] text-white"
                      : "border border-[#082e29]/14 bg-white text-[#245750] hover:border-[#136d5f]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
