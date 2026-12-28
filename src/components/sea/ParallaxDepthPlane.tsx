"use client";

import type { ReactNode } from "react";
import {
  motion,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";

export type DepthTier = "far" | "mid" | "near";

const DEPTH_RANGE: Record<DepthTier, [number, number]> = {
  far: [26, -26],
  mid: [78, -78],
  near: [148, -148],
};

interface ParallaxDepthPlaneProps {
  progress: MotionValue<number>;
  depth: DepthTier;
  className?: string;
  children: ReactNode;
}

/**
 * GPU-only 3-plane atmospheric parallax wrapper (Far / Mid / Near).
 * Uses scale & translucency cues on children paired with differentiated
 * scroll velocity so distant and close sea creatures feel genuinely dimensional
 * with zero heavy CSS blur filters.
 */
export function ParallaxDepthPlane({
  progress,
  depth,
  className = "",
  children,
}: ParallaxDepthPlaneProps) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], DEPTH_RANGE[depth]);

  return (
    <motion.div
      style={reduce ? undefined : { y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
