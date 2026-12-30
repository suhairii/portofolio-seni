"use client";

/**
 * V38 Shared Seamless WebGL1 Silk Underwater Caustics Engine:
 * - Uses EXACTLY ONE (1) offscreen WebGL1 context (320x320 seamless tileable Voronoi ridge shader)
 *   for the entire application, preventing browser WebGL context-limit warnings regardless of book count.
 * - Produces razor-fine, anti-aliased, organically branching Y-junction sunlight filaments with
 *   microscopic chromatic dispersion (+-0.0042 UV: warm pearl-gold / luminous ivory / cool sea-cyan).
 * - Calm, meditative 60fps laminar drift; automatically sleeps at 0% GPU/CPU when all subscribers
 *   are offscreen (IntersectionObserver), when tab is hidden, or under prefers-reduced-motion.
 */

export const SHARED_CAUSTIC_SIZE = 320;

export interface CausticSubscriber {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  causticIndex: number;
  subtle: boolean;
  visible: boolean;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Seamless tileable dual-octave Voronoi ridge caustics with microscopic RGB chromatic dispersion
const FRAGMENT_SHADER_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

// Seamless periodic Worley F2 - F1 ridge distance -> razor-fine organic water caustic web
float voronoiCaustic(vec2 uv, float period, float t, float orbitAmp) {
  vec2 p = uv * period;
  vec2 ip = floor(p);
  vec2 fp = fract(p);

  float d1 = 8.0;
  float d2 = 8.0;

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 wrapped = mod(ip + neighbor + period, period);
      vec2 rnd = hash22(wrapped);
      // Calm, meditative sinusoidal drift (zero chaotic jumping!)
      vec2 pt = 0.5 + orbitAmp * sin(t + 6.2831853 * rnd);
      vec2 diff = neighbor + pt - fp;
      float dist = length(diff);
      if (dist < d1) {
        d2 = d1;
        d1 = dist;
      } else if (dist < d2) {
        d2 = dist;
      }
    }
  }

  float edge = d2 - d1;
  // Fine delicate silk filament profile with smooth anti-aliased falloff
  float fineLine = 1.0 - smoothstep(0.0, 0.135, edge);
  float softHalo = 1.0 - smoothstep(0.0, 0.30, edge);
  return pow(fineLine, 2.35) * 0.88 + pow(softHalo, 3.2) * 0.24;
}

float sampleCausticField(vec2 uv, float t) {
  // Primary fine sunlit water web (4.0 cells across -> ~2.3x finer than V37!)
  vec2 uvA = fract(uv + vec2(t * 0.018, t * 0.013));
  float cA = voronoiCaustic(uvA, 4.0, t * 0.46, 0.34);

  // Secondary whisper-fine ripple web counter-drifting slowly
  vec2 uvB = fract(uv + vec2(-t * 0.012, t * 0.016) + vec2(0.37, 0.61));
  float cB = voronoiCaustic(uvB, 6.0, t * 0.36 + 1.9, 0.30);

  // Combine smoothly: delicate crisp intersections + calm open water pockets
  float combined = cA * 0.72 + cB * 0.42 + (cA * cB) * 0.58;
  return clamp(combined, 0.0, 1.0);
}

void main() {
  // Microscopic chromatic dispersion (+-0.0042 UV -> ~1.3 sub-pixels on 320px tile!)
  vec2 disp = vec2(0.0042, 0.0030);
  float rField = sampleCausticField(v_uv + disp, u_time);
  float gField = sampleCausticField(v_uv, u_time);
  float bField = sampleCausticField(v_uv - disp, u_time);

  // Elegant warm pearl-gold rim | sunlit ivory core | cool sea-cyan rim
  vec3 warmGold = vec3(1.00, 0.90, 0.76);
  vec3 pureCore = vec3(0.96, 0.99, 1.00);
  vec3 coolCyan = vec3(0.68, 0.95, 1.00);

  vec3 color =
    warmGold * (rField * 0.52) +
    pureCore * (gField * 0.56) +
    coolCyan * (bField * 0.58);

  float peak = max(rField, max(gField, bField));
  // Soft S-curve alpha keeps water pockets 100% transparent & clean
  float alpha = smoothstep(0.03, 0.92, peak) * 0.76;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), alpha);
}
`;

class SharedSilkCausticsEngine {
  private glCanvas: HTMLCanvasElement | null = null;
  private gl: WebGLRenderingContext | null = null;
  private uTimeLoc: WebGLUniformLocation | null = null;
  private ready = false;
  private fallbackCanvas: HTMLCanvasElement | null = null;

  private subscribers = new Set<CausticSubscriber>();
  private rafId = 0;
  private startMs = 0;
  private reducedMotion = false;
  private visibilityBound = false;

  private initWebGL(): boolean {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return false;
    }
    if (this.ready && this.gl && !this.gl.isContextLost()) {
      return true;
    }

    const canvas = document.createElement("canvas");
    canvas.width = SHARED_CAUSTIC_SIZE;
    canvas.height = SHARED_CAUSTIC_SIZE;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "low-power",
    });

    if (!gl) {
      return false;
    }

    const compile = (type: number, src: string): WebGLShader | null => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    if (!prog) return false;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return false;
    }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    this.uTimeLoc = gl.getUniformLocation(prog, "u_time");
    this.glCanvas = canvas;
    this.gl = gl;
    this.ready = true;
    this.startMs = performance.now();

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.ready = false;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      this.initWebGL();
      this.ensureLoop();
    });

    return true;
  }

  private getFallbackCanvas(): HTMLCanvasElement {
    if (this.fallbackCanvas) return this.fallbackCanvas;
    const c = document.createElement("canvas");
    c.width = SHARED_CAUSTIC_SIZE;
    c.height = SHARED_CAUSTIC_SIZE;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      const arcs = [
        [24, 58, 92, 22, 168, 72, 248, 34, 316, 62],
        [10, 146, 84, 110, 152, 162, 232, 122, 310, 154],
        [36, 232, 108, 198, 186, 246, 260, 206, 314, 234],
      ];
      ctx.lineCap = "round";
      for (const a of arcs) {
        ctx.strokeStyle = "rgba(255, 232, 198, 0.22)";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(a[0] + 1.5, a[1] + 1.5);
        ctx.bezierCurveTo(a[2] + 1.5, a[3] + 1.5, a[4] + 1.5, a[5] + 1.5, a[6] + 1.5, a[7] + 1.5);
        ctx.stroke();

        ctx.strokeStyle = "rgba(182, 244, 255, 0.28)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(a[0] - 1.2, a[1] - 1.2);
        ctx.bezierCurveTo(a[2] - 1.2, a[3] - 1.2, a[4] - 1.2, a[5] - 1.2, a[6] - 1.2, a[7] - 1.2);
        ctx.stroke();

        ctx.strokeStyle = "rgba(246, 253, 255, 0.44)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.bezierCurveTo(a[2], a[3], a[4], a[5], a[6], a[7]);
        ctx.stroke();
      }
    }
    this.fallbackCanvas = c;
    return c;
  }

  private renderSourceFrame(timeSec: number): HTMLCanvasElement {
    if (this.initWebGL() && this.gl && this.glCanvas && this.uTimeLoc) {
      this.gl.viewport(0, 0, SHARED_CAUSTIC_SIZE, SHARED_CAUSTIC_SIZE);
      this.gl.clearColor(0, 0, 0, 0);
      this.gl.clear(this.gl.COLOR_BUFFER_BIT);
      this.gl.uniform1f(this.uTimeLoc, timeSec);
      this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
      return this.glCanvas;
    }
    return this.getFallbackCanvas();
  }

  private blitToSubscriber(source: HTMLCanvasElement, sub: CausticSubscriber) {
    const { canvas, ctx, causticIndex, subtle } = sub;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalAlpha = subtle ? 0.44 : 0.74;

    // Seamless tileable crop/offset per book so each volume has its own distinct sunlight pattern
    const shiftX = Math.round(((causticIndex * 107) % SHARED_CAUSTIC_SIZE));
    const shiftY = Math.round(((causticIndex * 73) % SHARED_CAUSTIC_SIZE));
    const mirrorX = causticIndex % 2 === 1;

    if (mirrorX) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }

    // Draw 2x2 seamless wrap from the periodic 320x320 tile onto the book canvas
    const drawW = w;
    const drawH = h;
    const ox = -((shiftX / SHARED_CAUSTIC_SIZE) * drawW);
    const oy = -((shiftY / SHARED_CAUSTIC_SIZE) * drawH);

    ctx.drawImage(source, ox, oy, drawW, drawH);
    ctx.drawImage(source, ox + drawW, oy, drawW, drawH);
    ctx.drawImage(source, ox, oy + drawH, drawW, drawH);
    ctx.drawImage(source, ox + drawW, oy + drawH, drawW, drawH);
    ctx.restore();
  }

  private hasVisibleSubscriber(): boolean {
    for (const sub of this.subscribers) {
      if (sub.visible) return true;
    }
    return false;
  }

  private tick = (now: number) => {
    if (this.reducedMotion || document.hidden || !this.hasVisibleSubscriber()) {
      this.rafId = 0;
      return;
    }

    // Calm, meditative ocean time progression (60fps silky-smooth!)
    const elapsedSec = 4.2 + (now - this.startMs) * 0.00055;
    const source = this.renderSourceFrame(elapsedSec);

    for (const sub of this.subscribers) {
      if (sub.visible) {
        this.blitToSubscriber(source, sub);
      }
    }

    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private ensureLoop() {
    if (typeof window === "undefined") return;
    if (this.reducedMotion) {
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      return;
    }
    if (!this.rafId && !document.hidden && this.hasVisibleSubscriber()) {
      this.rafId = window.requestAnimationFrame(this.tick);
    }
  }

  private bindVisibilityOnce() {
    if (this.visibilityBound || typeof document === "undefined") return;
    this.visibilityBound = true;
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        this.ensureLoop();
      }
    });
  }

  subscribe(sub: CausticSubscriber, reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
    this.bindVisibilityOnce();
    this.subscribers.add(sub);

    // Paint an immediate crisp frame so first render is never blank
    const source = this.renderSourceFrame(4.2);
    this.blitToSubscriber(source, sub);
    this.ensureLoop();
  }

  setVisible(sub: CausticSubscriber, visible: boolean) {
    sub.visible = visible;
    if (visible) {
      this.ensureLoop();
    }
  }

  unsubscribe(sub: CausticSubscriber) {
    this.subscribers.delete(sub);
    if (this.subscribers.size === 0 && this.rafId) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }
}

let singletonEngine: SharedSilkCausticsEngine | null = null;

export function getSharedCausticsEngine(): SharedSilkCausticsEngine {
  if (!singletonEngine) {
    singletonEngine = new SharedSilkCausticsEngine();
  }
  return singletonEngine;
}
