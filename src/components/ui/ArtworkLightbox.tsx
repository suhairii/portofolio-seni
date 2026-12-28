"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  X,
  CaretLeft,
  CaretRight,
  MagnifyingGlassPlus,
  MagnifyingGlassMinus,
} from "@phosphor-icons/react";
import type { Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";

interface ArtworkLightboxProps {
  artwork: Artwork | null;
  artworks: Artwork[];
  onClose: () => void;
  onSelect: (art: Artwork) => void;
}

export function ArtworkLightbox({
  artwork,
  artworks,
  onClose,
  onSelect,
}: ArtworkLightboxProps) {
  const [zoomed, setZoomed] = useState(false);
  const reduce = useReducedMotion();

  const currentIndex = artwork
    ? artworks.findIndex((item) => item.id === artwork.id)
    : -1;

  const goPrev = useCallback(() => {
    if (currentIndex < 0) return;
    const prevIdx = (currentIndex - 1 + artworks.length) % artworks.length;
    setZoomed(false);
    onSelect(artworks[prevIdx]);
  }, [artworks, currentIndex, onSelect]);

  const goNext = useCallback(() => {
    if (currentIndex < 0) return;
    const nextIdx = (currentIndex + 1) % artworks.length;
    setZoomed(false);
    onSelect(artworks[nextIdx]);
  }, [artworks, currentIndex, onSelect]);

  useEffect(() => {
    if (!artwork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [artwork, onClose, goPrev, goNext]);

  useEffect(() => {
    setZoomed(false);
  }, [artwork?.id]);

  return (
    <AnimatePresence>
      {artwork && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={artwork.title}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE_OCEAN }}
          className="fixed inset-0 z-50 flex flex-col bg-[color-mix(in_srgb,var(--ocean-canvas)_94%,transparent)] backdrop-blur-xl"
          onClick={onClose}
        >
          {/* Top toolbar */}
          <div
            className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 py-5 sm:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-sm text-[var(--ocean-muted)]">
              <span className="font-medium text-[var(--ocean-ink)]">
                {artwork.series}
              </span>
              <span className="mx-2 opacity-50">/</span>
              <span>{artwork.year}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "Zoom out artwork" : "Zoom in artwork"}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface)] px-4 text-xs font-medium text-[var(--ocean-ink)] transition-colors hover:border-[var(--accent-sun)] active:scale-[0.98]"
              >
                {zoomed ? (
                  <>
                    <MagnifyingGlassMinus size={16} weight="light" />
                    <span>Fit</span>
                  </>
                ) : (
                  <>
                    <MagnifyingGlassPlus size={16} weight="light" />
                    <span>Zoom</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspection view"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface)] text-[var(--ocean-ink)] transition-colors hover:border-[var(--accent-sun)] active:scale-[0.98]"
              >
                <X size={18} weight="light" />
              </button>
            </div>
          </div>

          {/* Artwork stage */}
          <div
            className="relative mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col items-center justify-center gap-6 px-6 pb-8 lg:flex-row lg:gap-12 lg:px-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-sm">
              <motion.div
                key={artwork.id}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: zoomed ? 1.55 : 1 }}
                transition={{ duration: 0.45, ease: EASE_OCEAN }}
                onClick={() => setZoomed((z) => !z)}
                className={`relative max-h-[68dvh] w-full max-w-[920px] overflow-hidden rounded-sm plate-shadow ${
                  zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                }`}
              >
                <Image
                  src={artwork.image}
                  alt={artwork.title}
                  width={1600}
                  height={1100}
                  sizes="(max-width: 1024px) 92vw, 68vw"
                  className="max-h-[68dvh] w-auto mx-auto object-contain"
                  priority
                />
              </motion.div>
            </div>

            {/* Archival notes sidebar */}
            <aside className="flex w-full max-w-md flex-col gap-5 lg:w-[340px] lg:shrink-0">
              <div>
                <h2 className="font-display text-3xl font-medium leading-[1.1] text-[var(--ocean-ink)] sm:text-4xl">
                  {artwork.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ocean-muted)]">
                  {artwork.description}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-4 border-t border-[var(--ocean-border)] pt-4 text-xs">
                <div>
                  <dt className="text-[var(--ocean-muted)]">Medium</dt>
                  <dd className="mt-1 font-medium text-[var(--ocean-ink)]">
                    {artwork.medium}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--ocean-muted)]">Dimensions</dt>
                  <dd className="mt-1 font-medium text-[var(--ocean-ink)]">
                    {artwork.dimensions}
                  </dd>
                </div>
              </dl>

              {/* Extracted pigment swatches */}
              <div className="border-t border-[var(--ocean-border)] pt-4">
                <p className="text-xs text-[var(--ocean-muted)]">Pigment Palette</p>
                <div className="mt-2.5 flex items-center gap-2.5">
                  {artwork.palette.map((hex) => (
                    <div
                      key={hex}
                      className="h-7 w-7 rounded-full border border-[var(--ocean-border)]"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              {/* Prev / Next */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface)] px-4 text-xs font-medium text-[var(--ocean-ink)] transition-colors hover:border-[var(--accent-sun)] active:scale-[0.98]"
                >
                  <CaretLeft size={15} weight="light" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface)] px-4 text-xs font-medium text-[var(--ocean-ink)] transition-colors hover:border-[var(--accent-sun)] active:scale-[0.98]"
                >
                  <span>Next</span>
                  <CaretRight size={15} weight="light" />
                </button>
              </div>
            </aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
