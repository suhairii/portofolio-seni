"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface Bristle {
  offset: number; // -1..1 across stroke width
  widthRatio: number;
  alphaScale: number;
  dryStart: number; // 0..1 where feibai dry-brush gap begins
  jitterFreq: number;
  jitterAmp: number;
  gapPhase: number;
}

interface SumiSweep {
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

// Deep Sea-Pine Sumi ink paired with celadon watercolor bleed
const SUMI_SWATCHES = [
  { ink: "11, 74, 65", wash: "72, 166, 150" }, // Deep Sea-Pine Sumi
  { ink: "19, 106, 93", wash: "102, 188, 172" }, // Rich Sea-Emerald Sumi
  { ink: "8, 56, 49", wash: "56, 146, 132" }, // Charcoal Sea-Sumi
  { ink: "26, 128, 112", wash: "126, 206, 192" }, // Translucent Jade Wash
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

/**
 * Generates 38 clustered horsehair bristles with authentic feibai (dry-brush)
 * white paper gaps between tufts and jagged frayed edges.
 */
function makeSumiBristles(seed: number): Bristle[] {
  const count = 38;
  return Array.from({ length: count }, (_, i) => {
    const r1 = Math.abs(Math.sin((i + 1) * 17.31 + seed * 9.7));
    const r2 = Math.abs(Math.sin((i + 1) * 41.83 + seed * 15.3));
    const r3 = Math.abs(Math.sin((i + 1) * 73.19 + seed * 4.1));

    // Group bristles into organic tufts by slightly warping uniform spacing
    const raw = -1 + (2 * i) / (count - 1);
    const tuftWarp = Math.sin(raw * Math.PI * 3.5 + seed) * 0.065;
    const offset = Math.max(-1, Math.min(1, raw + tuftWarp));
    const edgeDist = Math.abs(offset);

    // Deliberate dry-brush paper gaps in mid-outer filaments (signature Tsushima feibai)
    const isDryTuft = r3 > 0.72 && edgeDist > 0.25;

    return {
      offset,
      widthRatio: isDryTuft ? 0.018 + r2 * 0.025 : 0.032 + r2 * 0.052,
      alphaScale: isDryTuft
        ? 0.28 + r1 * 0.3
        : (1 - edgeDist * 0.45) * (0.62 + r1 * 0.48),
      dryStart:
        edgeDist > 0.62
          ? 0.36 + r2 * 0.46
          : isDryTuft
          ? 0.48 + r1 * 0.35
          : 0.76 + r2 * 0.24,
      jitterFreq: 7 + r1 * 14,
      jitterAmp: 0.015 + edgeDist * 0.032,
      gapPhase: r3 * Math.PI * 6,
    };
  });
}

function createSumiSweep(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  baseWidth: number,
  swatchIdx: number,
  speed = 1.05,
  alpha = 0.2
): SumiSweep {
  const swatch = SUMI_SWATCHES[swatchIdx % SUMI_SWATCHES.length];
  return {
    p0,
    p1,
    p2,
    p3,
    baseWidth,
    inkColor: swatch.ink,
    washColor: swatch.wash,
    alpha,
    progress: 0,
    prevProgress: 0,
    speed,
    bristles: makeSumiBristles(swatchIdx * 13 + Math.round(baseWidth)),
  };
}

/**
 * Ghost of Tsushima inspired Sumi-e Map Brush Reveal Canvas.
 * Broad, bold, decisive diagonal brush wipes with feibai dry-brush gaps
 * and watery sea-green ink halos. Runs on opening (Main Menu -> Map feel),
 * when scrolling into each region, or on open background click.
 * Zero WebGL, zero round dots, auto-pauses RAF at 0% idle CPU.
 */
export function TsushimaBrushCanvas() {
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

    const activeSweeps: SumiSweep[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let lastRegion = -1;
    let sweepCounter = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    // Decisive Tsushima Sumi-e pressure profile:
    // sharp heavy heel landing -> broad expressive slash -> frayed tapered lift
    const pressureAt = (t: number) => {
      if (t < 0.08) return 0.42 + 0.58 * Math.sin((t / 0.08) * (Math.PI / 2));
      if (t > 0.58) {
        const u = (t - 0.58) / 0.42;
        return Math.max(0.03, Math.pow(1 - u, 1.7));
      }
      return 0.96 + 0.1 * Math.sin(t * Math.PI * 5);
    };

    const paintSweepSegment = (s: SumiSweep, fromT: number, toT: number) => {
      const steps = Math.max(2, Math.ceil((toT - fromT) * 110));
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

        // 1. Wide watery celadon bleed soaking softly around the Sumi-e stroke
        ctx.strokeStyle = `rgba(${s.washColor}, ${s.alpha * 0.16 * press})`;
        ctx.lineWidth = s.baseWidth * press * 1.38;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // 2. 38 clustered horsehair bristle filaments with authentic feibai dry-brush streaks
        for (const bristle of s.bristles) {
          if (tm > bristle.dryStart) continue;

          // Subtle dry-brush interruption mid-stroke for authentic parchment peek-through
          const feibaiWave = Math.sin(tm * bristle.jitterFreq + bristle.gapPhase);
          if (Math.abs(bristle.offset) > 0.52 && tm > 0.42 && feibaiWave < -0.58) {
            continue;
          }

          const dryFade =
            tm > bristle.dryStart - 0.16
              ? Math.max(0, (bristle.dryStart - tm) / 0.16)
              : 1;

          const wobble =
            Math.sin(tm * bristle.jitterFreq + bristle.gapPhase) *
            bristle.jitterAmp *
            s.baseWidth;
          const off = bristle.offset * halfW + wobble;

          ctx.strokeStyle = `rgba(${s.inkColor}, ${
            s.alpha * 0.44 * bristle.alphaScale * dryFade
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

      // Subtle atmospheric ink evaporation ONLY while new sweeps actively paint,
      // keeping the sea-green washi map luminous without muddying up
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0, 0, 0, ${0.14 * dt})`;
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.restore();

      for (let i = activeSweeps.length - 1; i >= 0; i--) {
        const s = activeSweeps[i];
        s.prevProgress = s.progress;
        // Fast decisive Tsushima slash decelerating gracefully into tapered tail
        const kineticVel =
          s.speed * (1.72 * Math.pow(Math.max(0.02, 1 - s.progress), 0.72) + 0.24);
        s.progress = Math.min(1, s.progress + kineticVel * dt);
        paintSweepSegment(s, s.prevProgress, s.progress);
        if (s.progress >= 1) {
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

    const slashMapRegion = (
      mode: "diag-up" | "diag-down" | "wide-rtl" | "wide-ltr",
      yRatio = 0.45
    ) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const broad = Math.min(210, Math.max(120, vw * 0.145));
      const idx = sweepCounter++;

      let sweep: SumiSweep;
      if (mode === "diag-up") {
        sweep = createSumiSweep(
          { x: -vw * 0.08, y: vh * (yRatio + 0.28) },
          { x: vw * 0.28, y: vh * (yRatio + 0.06) },
          { x: vw * 0.68, y: vh * (yRatio - 0.12) },
          { x: vw * 1.1, y: vh * (yRatio - 0.22) },
          broad,
          idx,
          1.15,
          0.21
        );
      } else if (mode === "diag-down") {
        sweep = createSumiSweep(
          { x: vw * 1.08, y: vh * (yRatio - 0.2) },
          { x: vw * 0.68, y: vh * (yRatio - 0.04) },
          { x: vw * 0.3, y: vh * (yRatio + 0.14) },
          { x: -vw * 0.08, y: vh * (yRatio + 0.24) },
          broad * 0.92,
          idx,
          1.08,
          0.19
        );
      } else if (mode === "wide-rtl") {
        sweep = createSumiSweep(
          { x: vw * 1.1, y: vh * (yRatio - 0.08) },
          { x: vw * 0.7, y: vh * (yRatio + 0.09) },
          { x: vw * 0.3, y: vh * (yRatio - 0.07) },
          { x: -vw * 0.08, y: vh * (yRatio + 0.05) },
          broad * 0.88,
          idx,
          1.02,
          0.18
        );
      } else {
        sweep = createSumiSweep(
          { x: -vw * 0.1, y: vh * (yRatio + 0.06) },
          { x: vw * 0.3, y: vh * (yRatio - 0.1) },
          { x: vw * 0.7, y: vh * (yRatio + 0.08) },
          { x: vw * 1.1, y: vh * (yRatio - 0.06) },
          broad * 0.94,
          idx,
          1.05,
          0.18
        );
      }

      activeSweeps.push(sweep);
      startLoop();
    };

    // Signature Ghost of Tsushima "Main Menu -> Map" opening diagonal Sumi-e brush reveal
    slashMapRegion("diag-up", 0.44);
    const t1 = window.setTimeout(() => slashMapRegion("diag-down", 0.66), 280);

    // Region-unlock brush wipes triggered cleanly as user scrolls into each map section
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[id]")
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = sections.indexOf(entry.target as HTMLElement);
          if (idx === lastRegion) return;
          lastRegion = idx;

          if (idx === 0) return; // Hero already revealed on load
          if (idx === 1) {
            slashMapRegion("wide-rtl", 0.42);
            window.setTimeout(() => slashMapRegion("diag-up", 0.74), 260);
          } else if (idx === 2) {
            slashMapRegion("diag-up", 0.46);
            window.setTimeout(() => slashMapRegion("wide-rtl", 0.72), 260);
          } else {
            slashMapRegion("diag-down", 0.4);
            window.setTimeout(() => slashMapRegion("wide-ltr", 0.74), 260);
          }
        });
      },
      { threshold: 0.22 }
    );

    sections.forEach((sec) => observer.observe(sec));

    // Clicking empty background slashes a decisive calligraphic brush mark
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a, [role='dialog']")) return;
      const vw = window.innerWidth;
      const dir = e.clientX < vw * 0.55 ? 1 : -1;
      const span = Math.min(540, vw * 0.48);
      const sx = e.clientX - dir * 55;
      const sy = e.clientY + 20;
      activeSweeps.push(
        createSumiSweep(
          { x: sx, y: sy },
          { x: sx + dir * span * 0.34, y: sy - 46 },
          { x: sx + dir * span * 0.7, y: sy + 14 },
          { x: sx + dir * span, y: sy - 32 },
          112,
          sweepCounter++,
          1.45,
          0.22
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
