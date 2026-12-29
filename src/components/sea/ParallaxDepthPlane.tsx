"use client";

import type { ReactNode } from "react";
import {
  motion,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";

export type DepthTier = "abyss" | "far" | "mid" | "near";

const DEPTH_Y_RANGE: Record<DepthTier, [number, number]> = {
  abyss: [32, -32],
  far: [72, -72],
  mid: [145, -145],
  near: [245, -245],
};

const DEPTH_X_AMP: Record<DepthTier, number> = {
  abyss: 0,
  far: 6,
  mid: 14,
  near: 24,
};

interface ParallaxDepthPlaneProps {
  progress: MotionValue<number>;
  depth: DepthTier;
  /** Optional subtle lateral underwater current drift (-1 = left, 0 = none, 1 = right) */
  driftDir?: -1 | 0 | 1;
  /** Override vertical parallax pixel range (e.g. grounded seabed rising flush to 0) */
  customRange?: [number, number];
  className?: string;
  children: ReactNode;
}

/**
 * Enhanced GPU-only 4-plane atmospheric underwater parallax wrapper
 * (Abyss / Far / Mid / Near) with vertical scroll velocity separation
 * and subtle lateral ocean-current drift. Zero heavy blur filters.
 */
export function ParallaxDepthPlane({
  progress,
  depth,
  driftDir = 0,
  customRange,
  className = "",
  children,
}: ParallaxDepthPlaneProps) {
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], customRange ?? DEPTH_Y_RANGE[depth]);
  const ampX = DEPTH_X_AMP[depth] * driftDir;
  const x = useTransform(progress, [0, 1], [-ampX, ampX]);

  return (
    <motion.div
      style={reduce ? undefined : ampX !== 0 ? { y, x } : { y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
