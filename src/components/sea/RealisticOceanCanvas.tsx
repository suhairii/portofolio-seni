"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

interface RealisticOceanCanvasProps {
  /** Normalized vertical waterline position (0..1) */
  waterlineRatio: number;
  /** Normalized bottle underwater focal center (0..1) for rising bubble streams */
  bottleFocusX: number;
  bottleFocusY: number;
  /** Normalized horizontal sun gleam center on horizon (0..1) */
  sunGlitterX: number;
  className?: string;
}

interface MicroBubble {
  x: number;
  y: number;
  r: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
  nearBottle: boolean;
}

interface HorizonSparkle {
  x: number;
  yOffset: number;
  baseSize: number;
  phase: number;
  speed: number;
  peakAlpha: number;
}

/**
 * V31 Lightweight 60fps Optical Water Realism Overlay (0% WebGL):
 * - Horizon Solar Glitter: natural sparkling sunlight flecks across the sunlit sea horizon.
 * - Glassy Waterline Meniscus Shimmer: subtle travelling optical light glint tracing the split-shot surface.
 * - Underwater Volumetric Caustic Rays: soft sunlit shafts swaying below the waterline.
 * - Rising Refractive Micro-Bubbles: 48 tiny glass-like bubbles ascending from beneath the bottle
 *   and across the submerged depth, fading cleanly upon reaching the surface meniscus.
 * - Automatically pauses via IntersectionObserver & document visibilitychange for 0% idle CPU.
 */
export function RealisticOceanCanvas({
  waterlineRatio,
  bottleFocusX,
  bottleFocusY,
  sunGlitterX,
  className = "",
}: RealisticOceanCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let visible = true;
    let startTime = performance.now();

    const bubbles: MicroBubble[] = [];
    const sparkles: HorizonSparkle[] = [];

    const seedParticles = () => {
      bubbles.length = 0;
      sparkles.length = 0;

      // 48 refractive rising micro-bubbles (dense near submerged bottle + natural scatter)
      for (let i = 0; i < 48; i++) {
        const nearBottle = i < 24;
        const bx = nearBottle
          ? bottleFocusX + (Math.random() - 0.5) * 0.32
          : 0.06 + Math.random() * 0.88;
        const by =
          waterlineRatio +
          0.03 +
          Math.random() * Math.max(0.18, 0.96 - waterlineRatio);

        bubbles.push({
          x: Math.max(0.02, Math.min(0.98, bx)),
          y: Math.min(0.97, by),
          r: nearBottle ? 1.2 + Math.random() * 3.8 : 1.0 + Math.random() * 3.2,
          speed: 0.012 + Math.random() * 0.026,
          swayAmp: 0.002 + Math.random() * 0.0055,
          swayFreq: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.32 + Math.random() * 0.44,
          nearBottle,
        });
      }

      // 44 glistening solar sparkles along the distant ocean horizon & meniscus
      for (let i = 0; i < 44; i++) {
        const spread = i < 26 ? 0.36 : 0.88;
        const center = i < 26 ? sunGlitterX : 0.48;
        const sx = center + (Math.random() - 0.5) * spread;
        sparkles.push({
          x: Math.max(0.02, Math.min(0.98, sx)),
          yOffset: (Math.random() - 0.5) * 0.028,
          baseSize: 1.2 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 2.2,
          peakAlpha: 0.38 + Math.random() * 0.48,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    seedParticles();
    resize();

    const waterYAt = (nx: number, t: number) => {
      const base = height * waterlineRatio;
      const swell1 = Math.sin(nx * Math.PI * 2.4 + t * 0.65) * (height * 0.011);
      const swell2 = Math.cos(nx * Math.PI * 4.2 - t * 0.48) * (height * 0.005);
      return base + swell1 + swell2;
    };

    const drawFrame = (now: number, dtSec: number) => {
      if (width <= 0 || height <= 0) return;
      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      // 1. VOLUMETRIC UNDERWATER CAUSTIC LIGHT RAYS (strictly below the split-shot waterline)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, waterYAt(0, t));
      const steps = 28;
      for (let i = 1; i <= steps; i++) {
        const nx = i / steps;
        ctx.lineTo(nx * width, waterYAt(nx, t));
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.clip();

      ctx.globalCompositeOperation = "screen";
      const rays = [
        { x: 0.16, w: 0.11, slant: 0.16, op: 0.085, phase: 0.2 },
        { x: 0.31, w: 0.15, slant: 0.19, op: 0.11, phase: 1.5 },
        { x: 0.47, w: 0.13, slant: 0.17, op: 0.1, phase: 2.8 },
        { x: 0.63, w: 0.14, slant: 0.15, op: 0.08, phase: 4.1 },
        { x: 0.82, w: 0.1, slant: 0.13, op: 0.06, phase: 5.2 },
      ];

      const waterTop = height * (waterlineRatio - 0.02);
      const waterSpan = height - waterTop;

      for (const ray of rays) {
        const sway = Math.sin(t * 0.42 + ray.phase) * (width * 0.018);
        const pulse = 0.72 + 0.28 * Math.sin(t * 0.58 + ray.phase * 1.3);
        const rx = ray.x * width + sway;
        const rw = ray.w * width;
        const dx = ray.slant * width;

        const grad = ctx.createLinearGradient(
          rx,
          waterTop,
          rx + dx,
          waterTop + waterSpan * 0.92
        );
        grad.addColorStop(0, `rgba(218, 248, 255, ${(ray.op * pulse).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(154, 228, 248, ${(ray.op * 0.55 * pulse).toFixed(3)})`);
        grad.addColorStop(1, "rgba(120, 210, 238, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - rw * 0.4, waterTop);
        ctx.lineTo(rx + rw * 0.4, waterTop);
        ctx.lineTo(rx + dx + rw * 0.85, height);
        ctx.lineTo(rx + dx - rw * 0.65, height);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. SUBTLE TRAVELLING MENISCUS OPTICAL GLINT ALONG THE WATERLINE
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const glintCenter = (0.5 + 0.34 * Math.sin(t * 0.28)) * width;
      const glintGrad = ctx.createLinearGradient(
        glintCenter - width * 0.24,
        0,
        glintCenter + width * 0.24,
        0
      );
      glintGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
      glintGrad.addColorStop(0.5, "rgba(232, 252, 255, 0.34)");
      glintGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.strokeStyle = glintGrad;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const nx = i / steps;
        const px = nx * width;
        const py = waterYAt(nx, t);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // 3. SPARKLING HORIZON SUN GLITTER FLECKS
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (const sp of sparkles) {
        const twinkle = Math.pow(0.5 + 0.5 * Math.sin(t * sp.speed + sp.phase), 3);
        const alpha = sp.peakAlpha * twinkle;
        if (alpha < 0.04) continue;
        const sx = sp.x * width;
        const sy = height * (waterlineRatio - 0.014 + sp.yOffset);
        const rx = sp.baseSize * (1.8 + twinkle * 1.4);
        const ry = sp.baseSize * 0.45;

        ctx.fillStyle = `rgba(255, 253, 240, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 4. 48 PHOTOREALISTIC RISING REFRACTIVE MICRO-BUBBLES
      ctx.save();
      for (const b of bubbles) {
        if (!reduce && dtSec > 0) {
          b.y -= b.speed * dtSec;
          const surfaceNorm = waterYAt(b.x, t) / height;
          if (b.y < surfaceNorm + 0.012) {
            b.y = b.nearBottle
              ? Math.min(0.96, bottleFocusY + 0.14 + Math.random() * 0.22)
              : 0.88 + Math.random() * 0.1;
            b.x = b.nearBottle
              ? bottleFocusX + (Math.random() - 0.5) * 0.3
              : 0.05 + Math.random() * 0.9;
            b.x = Math.max(0.02, Math.min(0.98, b.x));
          }
        }

        const surfaceY = waterYAt(b.x, t);
        const px =
          (b.x + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp) * width;
        const py = b.y * height;
        if (py <= surfaceY + 4) continue;

        // Soft fade-in at bottom & soft fade-out approaching meniscus
        const distFromSurface = (py - surfaceY) / (height * 0.1);
        const distFromBottom = (height - py) / (height * 0.14);
        const edgeFade = Math.max(
          0,
          Math.min(1, Math.min(distFromSurface, distFromBottom))
        );
        const alpha = b.alpha * edgeFade;
        if (alpha < 0.03) continue;

        // Outer subtle translucent glass sphere rim
        const sphereGrad = ctx.createRadialGradient(
          px - b.r * 0.32,
          py - b.r * 0.32,
          b.r * 0.1,
          px,
          py,
          b.r
        );
        sphereGrad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`);
        sphereGrad.addColorStop(0.55, `rgba(182, 238, 252, ${(alpha * 0.22).toFixed(3)})`);
        sphereGrad.addColorStop(1, `rgba(232, 252, 255, ${(alpha * 0.72).toFixed(3)})`);

        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(px, py, b.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(238, 252, 255, ${(alpha * 0.65).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.stroke();

        // Crisp top-left window highlight dot
        if (b.r >= 2) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.95).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(
            px - b.r * 0.34,
            py - b.r * 0.34,
            Math.max(0.55, b.r * 0.24),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
      ctx.restore();
    };

    let lastTime = performance.now();

    const loop = (now: number) => {
      if (!visible || document.hidden) {
        rafId = null;
        return;
      }
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTime) * 0.001));
      lastTime = now;
      drawFrame(now, dtSec);
      if (!reduce) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId !== null) return;
      lastTime = performance.now();
      if (reduce) {
        drawFrame(lastTime, 0);
      } else {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) drawFrame(performance.now(), 0);
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible && !document.hidden) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else if (visible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startTime = performance.now();
    startLoop();

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [waterlineRatio, bottleFocusX, bottleFocusY, sunGlitterX, reduce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
