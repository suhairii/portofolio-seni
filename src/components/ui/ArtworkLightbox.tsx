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
import { isExternalUnoptimizedUrl, type Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";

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
          transition={{ duration: 0.25, ease: EASE_OCEAN }}
          className="fixed inset-0 z-50 flex flex-col bg-[#eaf4fa]/96 backdrop-blur-md"
          onClick={onClose}
        >
          {/* Top toolbar */}
          <div
            className="mx-auto flex w-full max-w-[1380px] items-center justify-between px-6 py-5 sm:px-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-xs font-medium text-[var(--sea-muted)]">
              <span className="text-[var(--sea-ink)]">{artwork.series}</span>
              <span className="mx-2 opacity-50">/</span>
              <span>{artwork.year}</span>
            </div>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "Zoom out artwork" : "Zoom in artwork"}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sea-ink)] transition-opacity hover:opacity-70"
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
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--sea-line)] bg-[var(--sea-paper)] text-[var(--sea-ink)] transition-colors hover:border-[var(--sea-emerald)]"
              >
                <X size={17} weight="light" />
              </button>
            </div>
          </div>

          {/* Stage */}
          <div
            className="relative mx-auto flex min-h-0 w-full max-w-[1380px] flex-1 flex-col items-center justify-center gap-6 px-6 pb-8 lg:flex-row lg:gap-12 lg:px-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
              <motion.div
                key={artwork.id}
                initial={reduce ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: zoomed ? 1.48 : 1 }}
                transition={{ duration: 0.35, ease: EASE_OCEAN }}
                onClick={() => setZoomed((z) => !z)}
                className={`relative max-h-[70dvh] w-full max-w-[900px] overflow-hidden rounded-[2px] art-plate ${
                  zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                }`}
              >
                <Image
                  src={artwork.image}
                  alt={artwork.title}
                  width={1600}
                  height={1100}
                  sizes="(max-width: 1024px) 92vw, 66vw"
                  unoptimized={isExternalUnoptimizedUrl(artwork.image)}
                  style={
                    normalizeRotationDeg(artwork.rotation) !== 0
                      ? getArtworkRotationStyle(artwork.rotation)
                      : undefined
                  }
                  className="mx-auto max-h-[70dvh] w-auto object-contain"
                  priority
                />
              </motion.div>
            </div>

            <aside className="flex w-full max-w-md flex-col gap-5 lg:w-[310px] lg:shrink-0">
              <div>
                <h2 className="font-display text-3xl font-medium leading-[1.1] text-[var(--sea-ink)] sm:text-4xl">
                  {artwork.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--sea-muted)]">
                  {artwork.description}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-4 border-t border-[var(--sea-line)] pt-4 text-xs">
                <div>
                  <dt className="text-[var(--sea-muted)]">Medium</dt>
                  <dd className="mt-1 font-medium text-[var(--sea-ink)]">
                    {artwork.medium}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--sea-muted)]">Dimensions</dt>
                  <dd className="mt-1 font-medium text-[var(--sea-ink)]">
                    {artwork.dimensions}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-[var(--sea-line)] pt-4">
                <p className="text-xs text-[var(--sea-muted)]">Palette</p>
                <div className="mt-2.5 flex items-center gap-2.5">
                  {artwork.palette.map((hex, idx) => (
                    <div
                      key={`${hex}-${idx}`}
                      className="h-6 w-6 rounded-full border border-[var(--sea-line)]"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--sea-line)] pt-4 text-xs font-medium">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex items-center gap-1.5 text-[var(--sea-ink)] transition-opacity hover:opacity-70"
                >
                  <CaretLeft size={14} weight="light" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 text-[var(--sea-ink)] transition-opacity hover:opacity-70"
                >
                  <span>Next</span>
                  <CaretRight size={14} weight="light" />
                </button>
              </div>
            </aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
