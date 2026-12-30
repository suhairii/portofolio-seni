"use client";

/**
 * V39 Shared Seamless WebGL1 Whisper-Soft Chromatic Liquid Caustics Engine:
 * - Replaces Voronoi spiderweb cells with smooth, open, slender iterative liquid-wave caustics
 *   (the organic chromatic sunlight refraction style from V37, upgraded to 0px-pixelation GPU).
 * - Calm, meditative 60fps laminar drift (zero brutal jumping), whisper-soft opacity, and
 *   microscopic warm-peach / ivory / cool-cyan chromatic dispersion (+-0.0038 UV).
 * - Single shared offscreen WebGL1 context (320x320) with IntersectionObserver auto-sleep (0% CPU/GPU offscreen).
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

// Seamless 3*TAU periodic slender harmonic liquid-wave caustics with true prismatic chromatic dispersion
const FRAGMENT_SHADER_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;

const float TAU = 6.28318530718;

float liquidCaustic(vec2 uv, float t) {
  // Exact 3x seamless periodic domain (graceful slender flowing water arcs, zero closed spiderweb!)
  vec2 drift = vec2(t * 0.009, t * 0.006);
  vec2 p = fract(uv + drift) * (3.0 * TAU);
  vec2 i = p;
  float c = 1.0;

  for (int n = 0; n < 4; n++) {
    // Calm, unified slow harmonic progression (gentle living ripple, zero brutal jumping!)
    float tn = t * (0.30 + 0.055 * float(n));
    i = p + vec2(
      cos(tn - i.x) + sin(tn + i.y),
      sin(tn - i.y) + cos(tn + i.x)
    );
    float sx = sin(i.x + tn);
    float cy = cos(i.y + tn);
    sx = (abs(sx) < 0.0005) ? 0.0005 : sx;
    cy = (abs(cy) < 0.0005) ? 0.0005 : cy;
    float vx = 1.26 / sx;
    float vy = 1.26 / cy;
    c += 1.0 / length(vec2(vx, vy));
  }

  c *= 0.25;
  float ridge = clamp(1.16 - pow(c, 1.4), 0.0, 1.0);
  // Razor-slender luminous optical filament + delicate edge feathering (zero fat white blobs!)
  float slimCore = pow(ridge, 8.2);
  float softEdge = pow(ridge, 4.8) * 0.09;
  return clamp(slimCore * 1.18 + softEdge, 0.0, 1.0);
}

void main() {
  // Crisp optical chromatic dispersion (+-0.0085 UV -> ~2.7px smooth GPU prism split, 0px pixelation!)
  vec2 disp = vec2(0.0085, 0.0055);
  float rField = liquidCaustic(v_uv + disp, u_time);
  float gField = liquidCaustic(v_uv, u_time);
  float bField = liquidCaustic(v_uv - disp, u_time);

  // Separate prismatic fringe energy from bright center core so amber & cyan edges stay vivid (no white blowout)
  vec3 warmAmber = vec3(1.00, 0.72, 0.36);
  vec3 ivoryCore = vec3(1.00, 0.99, 0.96);
  vec3 aquaCyan  = vec3(0.28, 0.90, 1.00);

  float sharedCore = min(rField, min(gField, bField));
  float rFringe = max(0.0, rField - sharedCore * 0.52);
  float bFringe = max(0.0, bField - sharedCore * 0.52);

  vec3 color =
    ivoryCore * (gField * 0.60 + sharedCore * 0.36) +
    warmAmber * (rFringe * 0.90) +
    aquaCyan  * (bFringe * 0.92);

  float peak = max(rField, max(gField, bField));
  // Crisp, non-blinding slender chromatic sunlight
  float alpha = smoothstep(0.04, 0.88, peak) * 0.80;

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
        [18, 64, 96, 26, 174, 78, 254, 38],
        [44, 152, 120, 118, 204, 168, 294, 128],
      ];
      ctx.lineCap = "round";
      for (const a of arcs) {
        ctx.strokeStyle = "rgba(255, 224, 186, 0.16)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(a[0] + 1.4, a[1] + 1.2);
        ctx.bezierCurveTo(a[2] + 1.4, a[3] + 1.2, a[4] + 1.4, a[5] + 1.2, a[6] + 1.4, a[7] + 1.2);
        ctx.stroke();

        ctx.strokeStyle = "rgba(176, 242, 255, 0.18)";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(a[0] - 1.2, a[1] - 1.0);
        ctx.bezierCurveTo(a[2] - 1.2, a[3] - 1.0, a[4] - 1.2, a[5] - 1.0, a[6] - 1.2, a[7] - 1.0);
        ctx.stroke();

        ctx.strokeStyle = "rgba(248, 254, 255, 0.30)";
        ctx.lineWidth = 1.1;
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
    // Calibrated sweet-spot visibility (crisp slender chromatic filaments on bright sea-glass)
    ctx.globalAlpha = subtle ? 0.40 : 0.74;

    // Distinct seamless crop window per book so each volume shimmers independently
    const shiftX = Math.round((causticIndex * 109) % SHARED_CAUSTIC_SIZE);
    const shiftY = Math.round((causticIndex * 83) % SHARED_CAUSTIC_SIZE);
    const mirrorX = causticIndex % 2 === 1;

    if (mirrorX) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }

    // Preserve aspect ratio (1:1 tile drawn cleanly across top crown band without stretching!)
    const tileDraw = Math.max(w, h);
    const ox = -((shiftX / SHARED_CAUSTIC_SIZE) * tileDraw);
    const oy = -((shiftY / SHARED_CAUSTIC_SIZE) * tileDraw);

    ctx.drawImage(source, ox, oy, tileDraw, tileDraw);
    ctx.drawImage(source, ox + tileDraw, oy, tileDraw, tileDraw);
    ctx.drawImage(source, ox, oy + tileDraw, tileDraw, tileDraw);
    ctx.drawImage(source, ox + tileDraw, oy + tileDraw, tileDraw, tileDraw);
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

    // Gentle living ocean ripple tempo (calm & relaxed, clearly alive at 60fps)
    const elapsedSec = 6.5 + (now - this.startMs) * 0.00052;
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

    const source = this.renderSourceFrame(6.5);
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
