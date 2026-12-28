"use client";

import { useEffect, useRef } from "react";

interface InkDrop {
  x: number;
  y: number;
  maxRadius: number;
  age: number;
  duration: number;
  color: string;
  edgeColor: string;
  alpha: number;
  lobes: Array<{ angle: number; dist: number; scale: number }>;
}

const INK_PALETTE = [
  { color: "23, 122, 107", edge: "11, 74, 65" }, // Sea-emerald ink
  { color: "44, 146, 130", edge: "18, 96, 84" }, // Celadon jade ink
  { color: "14, 92, 82", edge: "8, 54, 48" }, // Deep pine ink
  { color: "102, 178, 164", edge: "35, 118, 105" }, // Soft mist wash
];

function createInkDrop(x: number, y: number, scale = 1): InkDrop {
  const swatch = INK_PALETTE[Math.floor(Math.random() * INK_PALETTE.length)];
  const lobeCount = 9;
  const lobes = Array.from({ length: lobeCount }, (_, i) => {
    const baseAngle = (Math.PI * 2 * i) / lobeCount;
    return {
      angle: baseAngle + (Math.random() - 0.5) * 0.45,
      dist: 0.28 + Math.random() * 0.48,
      scale: 0.52 + Math.random() * 0.48,
    };
  });

  return {
    x,
    y,
    maxRadius: (120 + Math.random() * 140) * scale,
    age: 0,
    duration: 3.4 + Math.random() * 2.2,
    color: swatch.color,
    edgeColor: swatch.edge,
    alpha: 0.14 + Math.random() * 0.08,
    lobes,
  };
}

/**
 * Featherweight 2D Canvas Chinese Ink-in-Water Diffusion backdrop.
 * Zero WebGL. Spawns soft organic ink drops when the page opens,
 * as the user scrolls past watercolor milestones, or on click.
 * Automatically stops requestAnimationFrame when no drops are animating.
 */
export function InkWashDiffusion() {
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

    const drops: InkDrop[] = [];
    let rafId: number | null = null;
    let lastTime = 0;
    let lastScrollBucket = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const drawDrop = (d: InkDrop) => {
      const t = Math.min(d.age / d.duration, 1);
      // Fast initial brush touch, slow organic water diffusion outward
      const easeOut = 1 - Math.pow(1 - t, 3.2);
      // Soft fade-out only in final 30% so old ink gracefully clears for fresh blooms
      const fade =
        t < 0.15
          ? t / 0.15
          : t > 0.68
          ? Math.max(0, 1 - (t - 0.68) / 0.32)
          : 1;

      const r = d.maxRadius * (0.18 + 0.82 * easeOut);
      const currentAlpha = d.alpha * fade;
      if (currentAlpha <= 0.002) return;

      // Central diffused ink heart
      const centerGrad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, r);
      centerGrad.addColorStop(0, `rgba(${d.color}, ${currentAlpha * 0.95})`);
      centerGrad.addColorStop(0.55, `rgba(${d.color}, ${currentAlpha * 0.55})`);
      centerGrad.addColorStop(0.86, `rgba(${d.edgeColor}, ${currentAlpha * 0.35})`);
      centerGrad.addColorStop(1, `rgba(${d.color}, 0)`);

      ctx.fillStyle = centerGrad;
      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Organic irregular diffusing watercolor lobes
      for (const lobe of d.lobes) {
        const lx = d.x + Math.cos(lobe.angle) * r * lobe.dist;
        const ly = d.y + Math.sin(lobe.angle) * r * lobe.dist;
        const lr = r * lobe.scale * 0.66;
        const lobeGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr);
        lobeGrad.addColorStop(0, `rgba(${d.color}, ${currentAlpha * 0.65})`);
        lobeGrad.addColorStop(0.72, `rgba(${d.edgeColor}, ${currentAlpha * 0.28})`);
        lobeGrad.addColorStop(1, `rgba(${d.color}, 0)`);

        ctx.fillStyle = lobeGrad;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0.016;
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = drops.length - 1; i >= 0; i--) {
        drops[i].age += dt;
        if (drops[i].age >= drops[i].duration) {
          drops.splice(i, 1);
        } else {
          drawDrop(drops[i]);
        }
      }

      if (drops.length > 0) {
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

    const spawn = (x: number, y: number, scale = 1) => {
      if (drops.length > 10) drops.shift();
      drops.push(createInkDrop(x, y, scale));
      startLoop();
    };

    // Initial poetic ink drops blooming on first visit
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawn(w * 0.18, h * 0.28, 1.25);
    const t1 = window.setTimeout(() => spawn(w * 0.82, h * 0.62, 1.1), 420);

    // Trigger ink blooms via IntersectionObserver milestones along scroll
    const milestones = Array.from(
      document.querySelectorAll<HTMLElement>("section[id]")
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (!entry.isIntersecting) return;
          const bucket = milestones.indexOf(entry.target as HTMLElement);
          if (bucket === lastScrollBucket) return;
          lastScrollBucket = bucket;

          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const side = (bucket + idx) % 2 === 0 ? 0.16 : 0.84;
          spawn(vw * side, vh * (0.28 + ((bucket * 17) % 40) / 100), 1.2);
          spawn(
            vw * (1 - side * 0.85),
            vh * (0.64 - ((bucket * 13) % 25) / 100),
            0.95
          );
        });
      },
      { threshold: 0.2 }
    );

    milestones.forEach((el) => observer.observe(el));

    // Gentle brush ink bloom if user clicks open background space
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest("button, a, [role='dialog']")) return;
      spawn(e.clientX, e.clientY, 0.9);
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
