"use client";

import { motion, useScroll, useSpring, useReducedMotion } from "motion/react";

/**
 * Razor-thin 2px sea-emerald-to-amber scroll progress hairline along top edge.
 * Pure GPU scaleX, zero layout work.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 30,
    restDelta: 0.001,
  });
  const reduce = useReducedMotion();

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#177a6b] via-[#4fa698] to-[#e48a3b]"
    />
  );
}
