"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  isExternalUnoptimizedUrl,
  type RevealAnimation,
} from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import { getRevealMotionProps } from "@/lib/animations";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";

interface ArtPlateRevealProps {
  src: string;
  alt: string;
  title: string;
  meta?: string;
  aspectClass: string;
  sizes: string;
  rotation?: number;
  priority?: boolean;
  delay?: number;
  titleClassName?: string;
  softShadow?: boolean;
  tone?: "light" | "deep";
  revealStyle?: RevealAnimation;
  revealIndex?: number;
  onClick: () => void;
}

/**
 * Museum artwork entrance plate with adaptive ocean-depth contrast
 * and user-selectable scroll-reveal choreography.
 */
export function ArtPlateReveal({
  src,
  alt,
  title,
  meta,
  aspectClass,
  sizes,
  rotation,
  priority = false,
  delay = 0,
  titleClassName = "typo-art-title",
  softShadow = false,
  tone = "light",
  revealStyle = "curtain",
  revealIndex = 0,
  onClick,
}: ArtPlateRevealProps) {
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";
  const reveal = getRevealMotionProps(revealStyle, revealIndex, Boolean(reduce));
  const skipMotion = Boolean(reduce) || revealStyle === "none";
  const rotationDeg = normalizeRotationDeg(rotation);
  const isRotated = rotationDeg !== 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sun)]"
    >
      <motion.div
        initial={reveal.initial}
        whileInView={reveal.whileInView}
        viewport={{ once: true, amount: "some" }}
        transition={{
          duration: reveal.duration,
          delay: skipMotion ? 0 : delay,
          ease: EASE_OCEAN,
        }}
        className={`relative w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] will-change-transform ${aspectClass} ${
          softShadow ? "art-plate-soft" : "art-plate"
        }`}
      >
        <motion.div
          initial={
            skipMotion || !reveal.counterZoom ? false : { scale: 1.09 }
          }
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{
            duration: 1.15,
            delay: skipMotion ? 0 : delay,
            ease: EASE_OCEAN,
          }}
          className="relative h-full w-full will-change-transform"
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            unoptimized={isExternalUnoptimizedUrl(src)}
            style={isRotated ? getArtworkRotationStyle(rotationDeg) : undefined}
            className={`${
              isRotated ? "object-contain" : "object-cover"
            } transition-transform duration-700 ease-out group-hover:scale-[1.032]`}
          />
        </motion.div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
        />
      </motion.div>

      <div className="mt-3 flex items-baseline justify-between gap-3 overflow-hidden">
        <motion.span
          initial={skipMotion ? false : { y: "100%", opacity: 0 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{
            duration: 0.7,
            delay: skipMotion ? 0 : delay + 0.12,
            ease: EASE_OCEAN,
          }}
          className={`inline-block font-display font-medium leading-snug transition-transform duration-300 ease-out group-hover:translate-x-1 ${
            isDeep
              ? "text-[#eff8f5] group-hover:text-[#f5be79]"
              : "text-[var(--sea-ink)] group-hover:text-[var(--sea-emerald)]"
          } ${titleClassName}`}
        >
          {title}
        </motion.span>

        {meta && (
          <motion.span
            initial={skipMotion ? false : { y: "100%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.7,
              delay: skipMotion ? 0 : delay + 0.16,
              ease: EASE_OCEAN,
            }}
            className={`typo-art-meta shrink-0 ${
              isDeep ? "text-[#c4e4db]" : "text-[var(--sea-muted)]"
            }`}
          >
            {meta}
          </motion.span>
        )}
      </div>
    </button>
  );
}
