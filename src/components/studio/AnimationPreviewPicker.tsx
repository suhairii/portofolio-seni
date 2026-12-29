"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight, Sparkle } from "@phosphor-icons/react";
import type {
  Artwork,
  RevealAnimation,
  SlideAnimation,
} from "@/data/artworks";
import {
  getSlideMotionConfig,
  REVEAL_ANIMATION_PRESETS,
  SLIDE_ANIMATION_PRESETS,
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

  const demoSlides =
    sampleArtworks.length >= 2
      ? sampleArtworks.slice(0, 4).map((a) => ({
          id: a.id,
          title: a.title,
          image: a.image,
        }))
      : [
          { id: "sample-1", title: "Plate 01", image: sampleArtworks[0]?.image || "" },
          { id: "sample-2", title: "Plate 02", image: sampleArtworks[0]?.image || "" },
        ];

  const activeSlide = demoSlides[demoIdx % demoSlides.length];
  const slideMotion = getSlideMotionConfig(
    slideAnimation,
    demoDir,
    Boolean(reduce)
  );

  const triggerDemo = (dir: 1 | -1) => {
    setDemoDir(dir);
    setDemoIdx((prev) => (prev + dir + demoSlides.length) % demoSlides.length);
  };

  return (
    <div className="space-y-4 rounded-xl border border-[#082e29]/12 bg-[#edf7f4]/75 p-4">
      {showSlidePicker && (
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082e29]">
                <Sparkle size={13} weight="fill" className="text-[#136d5f]" />
                <span>Side-Slide Transition Animation</span>
              </p>
              <p className="text-[11px] text-[#38665f]">
                Click any animation style to preview the sideways transition live.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => triggerDemo(-1)}
                aria-label="Test slide left"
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

          {/* Live Interactive Slide Preview Box */}
          <div
            className="mt-3 overflow-hidden rounded-lg border border-[#082e29]/12 bg-gradient-to-r from-[#d7ede6] via-[#e9f6f2] to-[#d7ede6] p-3"
            style={{ perspective: 900 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${slideAnimation}-${demoIdx}`}
                initial={slideMotion.initial}
                animate={slideMotion.animate}
                exit={slideMotion.exit}
                transition={slideMotion.transition}
                className="flex items-center gap-3 rounded-md bg-white/90 p-2.5 shadow-xs"
              >
                <div className="h-12 w-16 shrink-0 overflow-hidden rounded-[2px] bg-[#cfe6df]">
                  {activeSlide.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeSlide.image}
                      alt={activeSlide.title}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-medium text-[#082e29]">
                    {activeSlide.title}
                  </p>
                  <p className="text-[10px] text-[#38665f]">
                    Active transition:{" "}
                    <strong className="text-[#136d5f]">
                      {
                        SLIDE_ANIMATION_PRESETS.find(
                          (p) => p.id === slideAnimation
                        )?.label
                      }
                    </strong>
                  </p>
                </div>
                <span className="font-mono text-[10px] text-[#3b6a62]">
                  0{(demoIdx % demoSlides.length) + 1} / 0{demoSlides.length}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 6 Selectable Slide Preset Cards */}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SLIDE_ANIMATION_PRESETS.map((preset) => {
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
                  <span className="block text-[11px] font-semibold text-[#082e29]">
                    {preset.label}
                  </span>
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
