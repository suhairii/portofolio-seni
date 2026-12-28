"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface Bristle {
  offset: number; // -1 to 1 across brush width
  widthRatio: number;
  alphaScale: number;
  dryStart: number; // 0..1 where dry-brush feibai gap starts
}

interface BrushSweep {
  p0: Point;
  p1: Point;
  p2: Point;
  p3: Point;
  baseWidth: number;
  color: string;
  washColor: string;
  alpha: number;
  progress: number;
  prevProgress: number;
  speed: number;
  bristles: Bristle[];
  done: boolean;
}

const BRUSH_PALETTE = [
  { color: "22, 124, 108", wash: "104, 188, 172" }, // Sea-emerald brush ink
  { color: "38, 148, 132", wash: "126, 204, 189" }, // Celadon jade brush
  { color: "14, 96, 84", wash: "78, 164, 150" }, // Deep coastal pine ink
  { color: "68, 168, 152", wash: "152, 218, 206" }, // Pale watery mist brush
];

function cubicBezier(
  t: number,
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point
): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function cubicTangent(
  t: number,
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point
): Point {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (p1.x - p0.x) +
      6 * u * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x),
    y:
      3 * u * u * (p1.y - p0.y) +
      6 * u * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y),
  };
}

function makeBristles(count: number, seed: number): Bristle[] {
  return Array.from({ length: count }, (_, i) => {
    const r1 = Math.abs(Math.sin((i + 1) * 19.37 + seed * 7.13));
    const r2 = Math.abs(Math.sin((i + 1) * 43.11 + seed * 13.7));
    const offset = -1 + (2 * i) / (count - 1) + (r1 - 0.5) * 0.08;
    // Outer bristles dry out earlier, producing authentic Chinese feibai dry-brush streaks
    const edgeFactor = Math.abs(offset);
    return {
      offset,
      widthRatio: 0.045 + r2 * 0.065,
      alphaScale: (1 - edgeFactor * 0.52) * (0.55 + r1 * 0.55),
      dryStart: edgeFactor > 0.65 ? 0.52 + r2 * 0.35 : 0.82 + r2 * 0.18,
    };
  });
}

function createSweep(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  baseWidth: number,
  paletteIdx: number,
  speed = 0.58
): BrushSweep {
  const swatch = BRUSH_PALETTE[paletteIdx % BRUSH_PALETTE.length];
  return {
    p0,
    p1,
    p2,
    p3,
    baseWidth,
    color: swatch.color,
    washColor: swatch.wash,
    alpha: 0.15,
    progress: 0,
    prevProgress: 0,
    speed,
    bristles: makeBristles(22, paletteIdx * 11 + baseWidth),
    done: false,
  };
}

/**
 * Calligraphic Chinese Watercolor Brush Sweep Canvas.
 * Paints real sweeping multi-bristle ink strokes with soft watery edge washes
 * across the sea-green Xuan paper on load, when scrolling into each section,
 * or when dragging gently across open background space.
 * Zero dots/blobs, zero WebGL, auto-pauses when sweeps finish (0% idle CPU).
 */
export function BrushWashCanvas() {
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

    const activeSweeps: BrushSweep[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let lastSectionIndex = -1;
    let sweepCounter = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Organic calligraphy pressure curve: clean brush touch -> lush wide body -> tapered tail
    const pressureAt = (t: number) => {
      if (t < 0.12) return 0.25 + 0.75 * Math.sin((t / 0.12) * (Math.PI / 2));
      if (t > 0.68) {
        const u = (t - 0.68) / 0.32;
        return Math.max(0.04, Math.pow(1 - u, 1.55));
      }
      return 0.92 + 0.14 * Math.sin(t * Math.PI * 3);
    };

    const paintSweepSegment = (s: BrushSweep, fromT: number, toT: number) => {
      const steps = Math.max(2, Math.ceil((toT - fromT) * 90));
      for (let step = 0; step < steps; step++) {
        const t0 = fromT + ((toT - fromT) * step) / steps;
        const t1 = fromT + ((toT - fromT) * (step + 1)) / steps;
        const tm = (t0 + t1) * 0.5;

        const a = cubicBezier(t0, s.p0, s.p1, s.p2, s.p3);
        const b = cubicBezier(t1, s.p0, s.p1, s.p2, s.p3);
        const tan = cubicTangent(tm, s.p0, s.p1, s.p2, s.p3);
        const len = Math.hypot(tan.x, tan.y) || 1;
        // Normal perpendicular to brush travel direction
        const nx = -tan.y / len;
        const ny = tan.x / len;

        const press = pressureAt(tm);
        const halfW = s.baseWidth * press * 0.5;

        // 1. Soft watery ink bleed spreading slightly outside the wet brush stroke
        ctx.save();
        ctx.strokeStyle = `rgba(${s.washColor}, ${s.alpha * 0.22 * press})`;
        ctx.lineWidth = s.baseWidth * press * 1.48;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // 2. Translucent watercolor ribbon core
        ctx.strokeStyle = `rgba(${s.color}, ${s.alpha * 0.2 * press})`;
        ctx.lineWidth = s.baseWidth * press * 0.85;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // 3. Individual horsehair bristle streaks (authentic Chinese brush texture)
        for (const bristle of s.bristles) {
          if (tm > bristle.dryStart) continue;
          const dryFade =
            tm > bristle.dryStart - 0.14
              ? Math.max(0, (bristle.dryStart - tm) / 0.14)
              : 1;
          const off = bristle.offset * halfW;
          ctx.strokeStyle = `rgba(${s.color}, ${
            s.alpha * 0.52 * bristle.alphaScale * dryFade
          })`;
          ctx.lineWidth = Math.max(1.1, s.baseWidth * bristle.widthRatio * press);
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

      // Very gentle evaporation only while new strokes are actively painting,
      // keeping the paper bright and luminous without muddying up
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0, 0, 0, ${0.09 * dt})`;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.restore();

      for (let i = activeSweeps.length - 1; i >= 0; i--) {
        const s = activeSweeps[i];
        s.prevProgress = s.progress;
        // Eased brush glide velocity
        const velocity = s.speed * (0.45 + 0.85 * Math.sin(s.progress * Math.PI));
        s.progress = Math.min(1, s.progress + velocity * dt);
        paintSweepSegment(s, s.prevProgress, s.progress);
        if (s.progress >= 1) {
          s.done = true;
          activeSweeps.splice(i, 1);
        }
      }

      if (activeSweeps.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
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

    const triggerBrushSweep = (direction: "ltr" | "rtl", yRatio: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const yBase = vh * yRatio;
      const idx = sweepCounter++;

      const sweep =
        direction === "ltr"
          ? createSweep(
              { x: -vw * 0.08, y: yBase + vh * 0.06 },
              { x: vw * 0.28, y: yBase - vh * 0.12 },
              { x: vw * 0.66, y: yBase + vh * 0.1 },
              { x: vw * 1.06, y: yBase - vh * 0.05 },
              Math.min(108, Math.max(62, vw * 0.072)),
              idx,
              0.62
            )
          : createSweep(
              { x: vw * 1.08, y: yBase - vh * 0.04 },
              { x: vw * 0.72, y: yBase + vh * 0.12 },
              { x: vw * 0.34, y: yBase - vh * 0.1 },
              { x: -vw * 0.06, y: yBase + vh * 0.06 },
              Math.min(96, Math.max(56, vw * 0.064)),
              idx,
              0.58
            );

      activeSweeps.push(sweep);
      startLoop();
    };

    // Opening calligraphic brush sweeps painting the Hero canvas on arrival
    triggerBrushSweep("ltr", 0.32);
    const t1 = window.setTimeout(() => triggerBrushSweep("rtl", 0.74), 520);

    // Trigger fresh sweeping brush washes when scrolling into each section
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[id]")
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = sections.indexOf(entry.target as HTMLElement);
          if (idx === lastSectionIndex) return;
          lastSectionIndex = idx;

          if (idx === 0) {
            triggerBrushSweep("ltr", 0.34);
          } else if (idx % 2 === 1) {
            triggerBrushSweep("rtl", 0.38);
            window.setTimeout(() => triggerBrushSweep("ltr", 0.76), 340);
          } else {
            triggerBrushSweep("ltr", 0.3);
            window.setTimeout(() => triggerBrushSweep("rtl", 0.68), 340);
          }
        });
      },
      { threshold: 0.22 }
    );

    sections.forEach((sec) => observer.observe(sec));

    // Clicking empty background sweeps a short calligraphic brush flourish from click point
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a, [role='dialog']")) return;
      const vw = window.innerWidth;
      const dir = e.clientX < vw * 0.5 ? 1 : -1;
      const span = Math.min(460, vw * 0.42);
      const sx = e.clientX - dir * 40;
      const sy = e.clientY;
      activeSweeps.push(
        createSweep(
          { x: sx, y: sy + 14 },
          { x: sx + dir * span * 0.35, y: sy - 42 },
          { x: sx + dir * span * 0.72, y: sy + 28 },
          { x: sx + dir * span, y: sy - 16 },
          68,
          sweepCounter++,
          0.92
        )
      );
      startLoop();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      window.clearTimeout(t1);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
