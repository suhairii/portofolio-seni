"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface LiquidStroke {
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
  maxWidth: number;
  inkRgb: string;
  washRgb: string;
  age: number;
  drawDuration: number;
  holdDuration: number;
  fadeDuration: number;
  seed: number;
}

const LIGHT_SWATCHES = [
  { ink: "12, 82, 72", wash: "64, 158, 144" },
  { ink: "19, 108, 95", wash: "92, 182, 168" },
];

const DEEP_SWATCHES = [
  { ink: "212, 245, 236", wash: "136, 212, 198" },
  { ink: "242, 184, 118", wash: "178, 228, 216" },
];

function cubicPoint(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return {
    x: uu * u * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + tt * t * p3.x,
    y: uu * u * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + tt * t * p3.y,
  };
}

function cubicNormal(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
  const u = 1 - t;
  const tx = 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const ty = 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  const len = Math.hypot(tx, ty) || 1;
  return { x: -ty / len, y: tx / len };
}

/**
 * Silky calligraphic width envelope:
 * rounded brush touch -> slender fluid waist -> razor-tapered fine tip.
 */
function calligraphyWidth(t: number, seed: number): number {
  if (t <= 0) return 0.02;
  if (t < 0.14) {
    return 0.08 + 0.92 * Math.sin((t / 0.14) * (Math.PI / 2));
  }
  const tail = Math.pow(Math.max(0, 1 - (t - 0.14) / 0.86), 1.65);
  const organic = 1 + 0.1 * Math.sin(t * Math.PI * 3.2 + seed);
  return Math.max(0.015, tail * organic);
}

/**
 * Draws a single continuous anti-aliased variable-width filled calligraphy ribbon.
 * Zero line-segment cracks, zero moire stripes, zero pixelation on Retina displays.
 */
function fillSmoothRibbon(
  ctx: CanvasRenderingContext2D,
  s: LiquidStroke,
  progress: number,
  widthScale: number,
  fillStyle: CanvasGradient | string
) {
  const samples = 56;
  const upper: Point[] = [];
  const lower: Point[] = [];

  for (let i = 0; i <= samples; i++) {
    const frac = i / samples;
    const t = frac * progress;
    const pt = cubicPoint(t, s.p0, s.p1, s.p2, s.p3);
    const n = cubicNormal(t, s.p0, s.p1, s.p2, s.p3);
    // Soft taper right at the live drawing tip so the brush tip always looks pointed
    const tipTaper = frac > 0.88 ? Math.max(0.02, (1 - frac) / 0.12) : 1;
    const halfW = s.maxWidth * 0.5 * widthScale * calligraphyWidth(t, s.seed) * tipTaper;

    upper.push({ x: pt.x + n.x * halfW, y: pt.y + n.y * halfW });
    lower.push({ x: pt.x - n.x * halfW, y: pt.y - n.y * halfW });
  }

  ctx.beginPath();
  ctx.moveTo(upper[0].x, upper[0].y);
  for (let i = 1; i < upper.length; i++) {
    const prev = upper[i - 1];
    const curr = upper[i];
    ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
  }
  const lastU = upper[upper.length - 1];
  ctx.lineTo(lastU.x, lastU.y);

  for (let i = lower.length - 1; i >= 1; i--) {
    const curr = lower[i];
    const next = lower[i - 1];
    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
  }
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

/**
 * Interactive TAP-ONLY Silky Liquid Calligraphy Canvas (Retina 2x DPR).
 * Zero automatic strokes on load or scroll. Only draws an ultra-smooth,
 * anti-aliased tapered watercolor brush stroke where the user taps/clicks
 * empty space, then smoothly dissolves and pauses RAF (0% idle CPU).
 */
export function TapBrushCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const strokes: LiquidStroke[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let counter = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const renderStroke = (s: LiquidStroke) => {
      const drawT = Math.min(1, s.age / s.drawDuration);
      // Fast calligraphic flick easing cleanly to tip
      const progress = 1 - Math.pow(1 - drawT, 2.8);

      const fadeStart = s.drawDuration + s.holdDuration;
      let lifeAlpha = 1;
      if (s.age > fadeStart) {
        const u = Math.min(1, (s.age - fadeStart) / s.fadeDuration);
        lifeAlpha = Math.pow(1 - u, 1.6);
      }
      if (lifeAlpha <= 0.004 || progress <= 0.01) return;

      const tip = cubicPoint(progress, s.p0, s.p1, s.p2, s.p3);

      // Smooth watercolor pigment gradient along the stroke
      const washGrad = ctx.createLinearGradient(s.p0.x, s.p0.y, tip.x, tip.y);
      washGrad.addColorStop(0, `rgba(${s.washRgb}, ${0.09 * lifeAlpha})`);
      washGrad.addColorStop(0.55, `rgba(${s.washRgb}, ${0.12 * lifeAlpha})`);
      washGrad.addColorStop(1, `rgba(${s.washRgb}, ${0.02 * lifeAlpha})`);

      const coreGrad = ctx.createLinearGradient(s.p0.x, s.p0.y, tip.x, tip.y);
      coreGrad.addColorStop(0, `rgba(${s.inkRgb}, ${0.22 * lifeAlpha})`);
      coreGrad.addColorStop(0.45, `rgba(${s.inkRgb}, ${0.18 * lifeAlpha})`);
      coreGrad.addColorStop(0.85, `rgba(${s.inkRgb}, ${0.09 * lifeAlpha})`);
      coreGrad.addColorStop(1, `rgba(${s.inkRgb}, 0)`);

      // 1. Soft outer water-bleed halo (zero CSS blur cost, silky on mobile)
      fillSmoothRibbon(ctx, s, progress, 1.85, washGrad);
      // 2. Mid translucent watercolor belly
      fillSmoothRibbon(ctx, s, progress, 1.32, washGrad);
      // 3. Crisp anti-aliased tapered Sumi-e ink core
      fillSmoothRibbon(ctx, s, progress, 0.92, coreGrad);

      // 4. Two whisper-thin smooth bristle filaments (round continuous strokes)
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const offsetRatio of [-0.26, 0.22]) {
        ctx.beginPath();
        const steps = 36;
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * progress;
          const pt = cubicPoint(t, s.p0, s.p1, s.p2, s.p3);
          const n = cubicNormal(t, s.p0, s.p1, s.p2, s.p3);
          const w = s.maxWidth * 0.42 * calligraphyWidth(t, s.seed) * offsetRatio;
          if (i === 0) ctx.moveTo(pt.x + n.x * w, pt.y + n.y * w);
          else ctx.lineTo(pt.x + n.x * w, pt.y + n.y * w);
        }
        ctx.strokeStyle = `rgba(${s.inkRgb}, ${0.14 * lifeAlpha})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = strokes.length - 1; i >= 0; i--) {
        const s = strokes[i];
        s.age += dt;
        const total = s.drawDuration + s.holdDuration + s.fadeDuration;
        if (s.age >= total) {
          strokes.splice(i, 1);
        } else {
          renderStroke(s);
        }
      }

      if (strokes.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafId = null;
        lastTime = 0;
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a, [role='dialog']")) return;

      const vw = window.innerWidth;
      const isMobile = vw < 640;
      const dir = e.clientX < vw * 0.55 ? 1 : -1;
      const span = isMobile
        ? Math.min(220, vw * 0.58)
        : Math.min(340, vw * 0.28);
      const lift = isMobile ? 22 : 34;

      const sx = e.clientX - dir * 16;
      const sy = e.clientY + 6;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const isDeepZone = window.scrollY / maxScroll > 0.62;
      const palette = isDeepZone ? DEEP_SWATCHES : LIGHT_SWATCHES;
      const swatch = palette[counter % palette.length];

      if (strokes.length >= 6) strokes.shift();

      strokes.push({
        p0: { x: sx, y: sy },
        p1: { x: sx + dir * span * 0.32, y: sy - lift },
        p2: { x: sx + dir * span * 0.68, y: sy + lift * 0.45 },
        p3: { x: sx + dir * span, y: sy - lift * 0.55 },
        maxWidth: isMobile ? 22 : 30,
        inkRgb: swatch.ink,
        washRgb: swatch.wash,
        age: 0,
        drawDuration: 0.52,
        holdDuration: 1.15,
        fadeDuration: 1.65,
        seed: counter * 3.7 + 1.2,
      });

      counter++;
      startLoop();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[25] h-full w-full"
    />
  );
}
