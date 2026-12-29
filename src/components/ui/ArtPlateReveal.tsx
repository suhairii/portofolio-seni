"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { isExternalUnoptimizedUrl } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";

interface ArtPlateRevealProps {
  src: string;
  alt: string;
  title: string;
  meta?: string;
  aspectClass: string;
  sizes: string;
  priority?: boolean;
  delay?: number;
  titleClassName?: string;
  softShadow?: boolean;
  tone?: "light" | "deep";
  onClick: () => void;
}

/**
 * Awwwards-grade museum artwork entrance component with adaptive depth contrast.
 * Supports tone="light" for upper sunlit waters and tone="deep" for deep ocean zones.
 */
export function ArtPlateReveal({
  src,
  alt,
  title,
  meta,
  aspectClass,
  sizes,
  priority = false,
  delay = 0,
  titleClassName = "text-xl sm:text-2xl",
  softShadow = false,
  tone = "light",
  onClick,
}: ArtPlateRevealProps) {
  const reduce = useReducedMotion();
  const isDeep = tone === "deep";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-sun)]"
    >
      {/* Curtain-unveiled archival frame */}
      <motion.div
        initial={
          reduce
            ? false
            : {
                opacity: 0,
                y: 20,
                clipPath: "inset(8% 0% 0% 0%)",
              }
        }
        whileInView={{
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
        }}
        viewport={{ once: true, amount: "some" }}
        transition={{
          duration: 0.9,
          delay: reduce ? 0 : delay,
          ease: EASE_OCEAN,
        }}
        className={`relative w-full overflow-hidden rounded-[2px] bg-[var(--sea-paper)] will-change-transform ${aspectClass} ${
          softShadow ? "art-plate-soft" : "art-plate"
        }`}
      >
        {/* Inner image counter-zoom (1.09 -> 1.0) on reveal + silky hover scale */}
        <motion.div
          initial={reduce ? false : { scale: 1.09 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{
            duration: 1.15,
            delay: reduce ? 0 : delay,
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
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.032]"
          />
        </motion.div>

        {/* Whisper-thin sunlit sheen sweep on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
        />
      </motion.div>

      {/* Masked typography slide-up with adaptive ocean-depth contrast */}
      <div className="mt-3 flex items-baseline justify-between gap-3 overflow-hidden">
        <motion.span
          initial={reduce ? false : { y: "100%", opacity: 0 }}
          whileInView={{ y: "0%", opacity: 1 }}
          viewport={{ once: true, amount: "some" }}
          transition={{
            duration: 0.7,
            delay: reduce ? 0 : delay + 0.12,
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
            initial={reduce ? false : { y: "100%", opacity: 0 }}
            whileInView={{ y: "0%", opacity: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.7,
              delay: reduce ? 0 : delay + 0.16,
              ease: EASE_OCEAN,
            }}
            className={`shrink-0 text-xs ${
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
