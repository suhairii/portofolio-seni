import type { CSSProperties } from "react";

/**
 * Normalizes any rotation angle in degrees into (-180, 180].
 * Returns 0 for invalid or zero angles.
 */
export function normalizeRotationDeg(value?: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  let wrapped = Math.round(value) % 360;
  if (wrapped > 180) wrapped -= 360;
  if (wrapped <= -180) wrapped += 360;
  return wrapped === -0 ? 0 : wrapped;
}

/**
 * Computes an uncropped CSS transform for rotated artwork images inside a
 * square frame. At 0, +/-90, and 180 degrees scale stays 1.0 (full crisp size);
 * at diagonal angles it smoothly scales down to 1 / (|cos| + |sin|) so corners
 * never clip against the book margin.
 */
export function getArtworkRotationStyle(rotation?: number): CSSProperties {
  const deg = normalizeRotationDeg(rotation);
  if (deg === 0) return {};
  const rad = (Math.abs(deg) * Math.PI) / 180;
  const bound = Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad));
  const scale = bound > 1.001 ? Number((1 / bound).toFixed(4)) : 1;
  return {
    transform:
      scale < 1 ? `rotate(${deg}deg) scale(${scale})` : `rotate(${deg}deg)`,
  };
}
