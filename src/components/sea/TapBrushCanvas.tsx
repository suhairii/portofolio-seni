"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface Bristle {
  offset: number;
  widthRatio: number;
  alphaScale: number;
  dryStart: number;
  jitterFreq: number;
  jitterAmp: number;
  gapPhase: number;
}

interface TapSlash {
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
  baseWidth: number;
  inkColor: string;
  washColor: string;
  alpha: number;
  progress: number;
  prevProgress: number;
  speed: number;
  bristles: Bristle[];
}

const TAP_SWATCHES = [
  { ink: "11, 74, 65", wash: "72, 166, 150" },
  { ink: "19, 106, 93", wash: "102, 188, 172" },
  { ink: "13, 88, 77", wash: "86, 176, 160" },
];

function cubicBezier(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
}

function cubicTangent(t: number, p0: Point, p1: Point, p2: Point, p3: Point): Point {
  const u = 1 - t;
  return {
    x: 3 * u * u * (p1.x - p0.x) + 6 * u * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x),
    y: 3 * u * u * (p1.y - p0.y) + 6 * u * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y),
  };
}

function makeBristles(seed: number): Bristle[] {
  const count = 32;
  return Array.from({ length: count }, (_, i) => {
    const r1 = Math.abs(Math.sin((i + 1) * 17.31 + seed * 9.7));
    const r2 = Math.abs(Math.sin((i + 1) * 41.83 + seed * 15.3));
    const r3 = Math.abs(Math.sin((i + 1) * 73.19 + seed * 4.1));
    const raw = -1 + (2 * i) / (count - 1);
    const offset = Math.max(-1, Math.min(1, raw + Math.sin(raw * Math.PI * 3.5 + seed) * 0.06));
    const edgeDist = Math.abs(offset);
    return {
      offset,
      widthRatio: 0.028 + r2 * 0.048,
      alphaScale: (1 - edgeDist * 0.45) * (0.58 + r1 * 0.48),
      dryStart: edgeDist > 0.6 ? 0.4 + r2 * 0.44 : 0.78 + r2 * 0.22,
      jitterFreq: 8 + r1 * 12,
      jitterAmp: 0.015 + edgeDist * 0.028,
      gapPhase: r3 * Math.PI * 6,
    };
  });
}

/**
 * Interactive TAP-ONLY Sumi-e Brush Stroke Canvas.
 * Draws ZERO strokes automatically on load or scroll (scroll paints the actual
 * background scenes via BrushPaintedBackground). Only when the user taps or
 * clicks open background space does a calligraphic Sumi-e slash appear, then
 * gently dissolves back into wet sea-paper (auto-pauses RAF at 0% idle CPU).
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

    const activeSlashes: TapSlash[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let fadeIdleTime = 0;
    let counter = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const pressureAt = (t: number) => {
      if (t < 0.09) return 0.4 + 0.6 * Math.sin((t / 0.09) * (Math.PI / 2));
      if (t > 0.56) return Math.max(0.03, Math.pow(1 - (t - 0.56) / 0.44, 1.7));
      return 0.95 + 0.08 * Math.sin(t * Math.PI * 4);
    };

    const paintSegment = (s: TapSlash, fromT: number, toT: number) => {
      const steps = Math.max(2, Math.ceil((toT - fromT) * 95));
      for (let step = 0; step < steps; step++) {
        const t0 = fromT + ((toT - fromT) * step) / steps;
        const t1 = fromT + ((toT - fromT) * (step + 1)) / steps;
        const tm = (t0 + t1) * 0.5;
        const a = cubicBezier(t0, s.p0, s.p1, s.p2, s.p3);
        const b = cubicBezier(t1, s.p0, s.p1, s.p2, s.p3);
        const tan = cubicTangent(tm, s.p0, s.p1, s.p2, s.p3);
        const len = Math.hypot(tan.x, tan.y) || 1;
        const nx = -tan.y / len;
        const ny = tan.x / len;
        const press = pressureAt(tm);
        const halfW = s.baseWidth * press * 0.5;

        ctx.save();
        ctx.lineCap = "butt";

        ctx.strokeStyle = `rgba(${s.washColor}, ${s.alpha * 0.16 * press})`;
        ctx.lineWidth = s.baseWidth * press * 1.32;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        for (const bristle of s.bristles) {
          if (tm > bristle.dryStart) continue;
          const dryFade =
            tm > bristle.dryStart - 0.15
              ? Math.max(0, (bristle.dryStart - tm) / 0.15)
              : 1;
          const off =
            bristle.offset * halfW +
            Math.sin(tm * bristle.jitterFreq + bristle.gapPhase) *
              bristle.jitterAmp *
              s.baseWidth;
          ctx.strokeStyle = `rgba(${s.inkColor}, ${
            s.alpha * 0.45 * bristle.alphaScale * dryFade
          })`;
          ctx.lineWidth = Math.max(
            1,
            s.baseWidth * bristle.widthRatio * (0.4 + 0.6 * press)
          );
          ctx.beginPath();
          ctx.moveTo(a.x + nx * off, a.y + ny * off);
          ctx.lineTo(b.x + nx * off, b.y + ny * off);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;

      if (activeSlashes.length > 0) {
        fadeIdleTime = 0;
        for (let i = activeSlashes.length - 1; i >= 0; i--) {
          const s = activeSlashes[i];
          s.prevProgress = s.progress;
          const vel =
            s.speed * (1.7 * Math.pow(Math.max(0.02, 1 - s.progress), 0.72) + 0.25);
          s.progress = Math.min(1, s.progress + vel * dt);
          paintSegment(s, s.prevProgress, s.progress);
          if (s.progress >= 1) activeSlashes.splice(i, 1);
        }
      } else {
        // Gently dissolve tapped brush strokes back into the wet paper over ~3.2s, then stop RAF
        fadeIdleTime += dt;
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * dt})`;
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
        ctx.restore();

        if (fadeIdleTime > 3.6) {
          ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
          rafId = null;
          lastTime = 0;
          return;
        }
      }

      rafId = requestAnimationFrame(tick);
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
      const dir = e.clientX < vw * 0.55 ? 1 : -1;
      const span = Math.min(480, vw * 0.44);
      const sx = e.clientX - dir * 42;
      const sy = e.clientY + 14;
      const swatch = TAP_SWATCHES[counter % TAP_SWATCHES.length];
      activeSlashes.push({
        p0: { x: sx, y: sy },
        p1: { x: sx + dir * span * 0.34, y: sy - 42 },
        p2: { x: sx + dir * span * 0.68, y: sy + 18 },
        p3: { x: sx + dir * span, y: sy - 24 },
        baseWidth: 92,
        inkColor: swatch.ink,
        washColor: swatch.wash,
        alpha: 0.24,
        progress: 0,
        prevProgress: 0,
        speed: 1.5,
        bristles: makeBristles(counter * 11 + 7),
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
