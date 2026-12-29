"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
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

interface AnimationPreviewPickerProps {
  slideAnimation: SlideAnimation;
  revealAnimation: RevealAnimation;
  sampleArtworks: Artwork[];
  showSlidePicker?: boolean;
  showRevealPicker?: boolean;
  onChangeSlide: (next: SlideAnimation) => void;
  onChangeReveal: (next: RevealAnimation) => void;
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

  const demoSlides =
    sampleArtworks.length >= 2
      ? sampleArtworks.slice(0, 6).map((a, idx) => ({
          id: a.id,
          title: a.title,
          series: a.series || `Plate 0${idx + 1}`,
          year: a.year,
          image: a.image,
        }))
      : [
          {
            id: "sample-1",
            title: "Exhibition Plate 01",
            series: "Traditional Arts",
            year: "2025",
            image: sampleArtworks[0]?.image || "",
          },
          {
            id: "sample-2",
            title: "Exhibition Plate 02",
            series: "Digital Arts",
            year: "2025",
            image: sampleArtworks[0]?.image || "",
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

  const visiblePresets =
    activeGroup === "all"
      ? SLIDE_ANIMATION_PRESETS
      : SLIDE_ANIMATION_PRESETS.filter((p) => p.group === activeGroup);

  const triggerDemo = (dir: 1 | -1) => {
    setDemoDir(dir);
    setDemoIdx((prev) => (prev + dir + demoSlides.length) % demoSlides.length);
  };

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
                Plays whenever visitors swipe left/right or click arrows to flip between artworks (4 Book turns, 4 3D Cards, 4 Ocean reveals).
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => triggerDemo(-1)}
                aria-label="Preview slide left"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/16 bg-white text-[#082e29] hover:border-[#136d5f]"
              >
                <CaretLeft size={12} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => triggerDemo(1)}
                className="inline-flex items-center gap-1 rounded-full bg-[#136d5f] px-3 py-1 text-[10px] font-semibold text-white hover:bg-[#0e574c]"
              >
                <span>Test Slide</span>
                <CaretRight size={11} weight="bold" />
              </button>
            </div>
          </div>

          {/* Interactive Live Visual Spread Stage */}
          <div
            className="relative mt-3 overflow-hidden rounded-xl border border-[#082e29]/14 px-4 py-4"
            style={{
              perspective: 1200,
              background:
                "linear-gradient(135deg, #cde7df 0%, #e6f5f0 50%, #c4e3da 100%)",
            }}
          >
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
                    ? "border-2 border-[#165c52] bg-[#f8fcfa]"
                    : "border border-[#082e29]/12 bg-white/95"
                }`}
              >
                {/* Book Center Spine Crease visible on Book & Paper styles */}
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
                      {getSlidePresetLabel(slideAnimation)}
                    </span>
                    <p className="mt-2 truncate font-display text-base font-medium text-[#082e29]">
                      {activeSlide.title}
                    </p>
                    <p className="truncate text-[10px] text-[#3b6a62]">
                      {activeSlide.series} · {activeSlide.year}
                    </p>
                    <p className="mt-2 font-mono text-[9px] text-[#55827a]">
                      Slide 0{(demoIdx % demoSlides.length) + 1} / 0
                      {demoSlides.length}
                    </p>
                  </div>

                  <div className="col-span-6 h-28 bg-[#d4eae3] p-2">
                    <div className="h-full w-full overflow-hidden rounded-[2px] bg-white shadow-xs">
                      {activeSlide.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={activeSlide.image}
                          alt={activeSlide.title}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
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

          {/* Selectable Slide Preset Grid (4 per group, zero orphan cells) */}
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {visiblePresets.map((preset) => {
              const active = slideAnimation === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onChangeSlide(preset.id);
                    triggerDemo(1);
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
