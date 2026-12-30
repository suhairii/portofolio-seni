"use client";

/**
 * V42 Shared Seamless WebGL1 Awwwards Ultra-Thin Water Caustics Engine:
 * - Uses 2-octave periodic liquid curl-warp + Inigo Quilez 2-pass exact perpendicular border
 *   distance with polynomial smooth-min (smin) Y-cusp rounding for fluid S-curved organic water veins.
 * - Optical wave-focus thickness/luminance modulation + zero-cost directional sunlit trailing aqua sheen
 *   (pure sunlit aqua -> pearl white, zero chromatic orange smear, zero spiderweb).
 * - Single shared 512x512 offscreen WebGL1 canvas with IntersectionObserver auto-sleep (0% offscreen cost).
 */

export const SHARED_CAUSTIC_SIZE = 512;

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

// Seamless 512x512 V42 Awwwards ultra-thin S-curved pure water caustics (smin Y-cusps + directional aqua sheen)
const FRAGMENT_SHADER_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;

const float TAU = 6.28318530718;

vec2 hash2Periodic(vec2 p, float period) {
  vec2 wp = mod(p, period);
  vec3 p3 = fract(vec3(wp.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

// Polynomial smooth-min to fillet sharp 3-way polygon corners into soft optical liquid Y-cusps
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// 2-octave periodic liquid curl-warp so every water vein bends into graceful S-curves (zero straight segments)
vec2 waveWarp(vec2 uv, float t, float amp) {
  float ax = uv.x * TAU;
  float ay = uv.y * TAU;
  float wx = amp * sin(ay + t * 0.34)
           + (amp * 0.44) * cos(ax * 2.0 - ay + t * 0.23)
           + (amp * 0.24) * sin(ay * 2.0 + ax * 2.0 - t * 0.19);
  float wy = amp * cos(ax - t * 0.31)
           + (amp * 0.44) * sin(ay * 2.0 + ax - t * 0.21)
           + (amp * 0.24) * cos(ax * 2.0 - ay * 2.0 + t * 0.17);
  return fract(uv + vec2(wx, wy));
}

// Returns vec3(smoothBorderDist, secondBorderDist, directionalTrailDist) in a single 2-pass IQ traversal
vec3 exactCausticDist(vec2 uv, float period, float t) {
  vec2 x = uv * period;
  vec2 n = floor(x);
  vec2 f = fract(x);

  vec2 mg = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;

  // Pass 1: find closest animated cell seed
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 h = hash2Periodic(n + g, period);
      vec2 o = 0.5 + 0.34 * sin(t * 0.40 + TAU * h);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        mr = r;
        mg = g;
      }
    }
  }

  // Pass 2: smooth-filleted exact perpendicular distance + second-closest ridge (Y-node) + directional sunlit trail
  float smoothEdge = 8.0;
  float raw1 = 8.0;
  float raw2 = 8.0;
  float trailEdge = 8.0;
  vec2 sunShift = vec2(0.014, 0.018);

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 h = hash2Periodic(n + g, period);
      vec2 o = 0.5 + 0.34 * sin(t * 0.40 + TAU * h);
      vec2 r = g + o - f;
      vec2 diff = r - mr;
      float lenSq = dot(diff, diff);
      if (lenSq > 0.0001) {
        vec2 dir = diff * inversesqrt(lenSq);
        vec2 mid = 0.5 * (mr + r);
        float d = dot(mid, dir);
        float dt = dot(mid - sunShift, dir);
        smoothEdge = smin(smoothEdge, d, 0.022);
        trailEdge = min(trailEdge, abs(dt));
        if (d < raw1) {
          raw2 = raw1;
          raw1 = d;
        } else if (d < raw2) {
          raw2 = d;
        }
      }
    }
  }

  return vec3(max(0.0, smoothEdge), max(0.0, raw2), max(0.0, trailEdge));
}

void main() {
  // Primary graceful S-curved open water veins (3x3 periodic -> large organic arcs, zero spiderweb)
  vec2 uv1 = waveWarp(fract(v_uv + vec2(u_time * 0.0055, u_time * 0.0038)), u_time, 0.072);
  vec3 e1 = exactCausticDist(uv1, 3.0, u_time);

  // Seamless optical wave-focusing modulation: bright at wave crests/nodes, gossamer-thin (~0.9px) along bridges
  float focus = 0.55 + 0.45 * (0.5 + 0.5 * sin(uv1.x * TAU * 2.0 + uv1.y * TAU - u_time * 0.36));
  float thin1 = exp(-e1.x * (106.0 - 18.0 * focus)) * (0.68 + 0.32 * focus);
  float trailSheen = exp(-e1.z * 26.0) * 0.12;
  float knot1 = exp(-e1.y * 36.0) * 0.46;

  // Secondary whisper-faint counter-drifting echo vein for natural layered water depth
  vec2 uv2 = waveWarp(fract(v_uv + vec2(-u_time * 0.0036, u_time * 0.0044) + vec2(0.37, 0.61)), u_time * 0.82 + 2.1, 0.056);
  vec3 e2 = exactCausticDist(uv2, 4.0, u_time * 0.78 + 1.7);
  float thin2 = exp(-e2.x * 112.0) * 0.34;
  float sheen2 = exp(-e2.x * 30.0) * 0.05;

  float filament = clamp(thin1 * 0.94 + thin2 + knot1 * 0.68, 0.0, 1.0);
  float total = clamp(filament + trailSheen + sheen2, 0.0, 1.0);

  // Pure sunlit shallow-water palette (0% chromatic orange/rainbow -> pale aqua to pure sunlit white)
  vec3 softAqua  = vec3(0.78, 0.95, 1.00);
  vec3 silkWhite = vec3(0.96, 0.995, 1.00);
  vec3 nodeGlow  = vec3(1.00, 1.00, 1.00);

  vec3 color = mix(softAqua, silkWhite, smoothstep(0.14, 0.76, filament));
  color = mix(color, nodeGlow, clamp(knot1 * 0.92, 0.0, 1.0));

  float alpha = smoothstep(0.02, 0.94, total) * 0.88;
  gl_FragColor = vec4(color, alpha);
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
        ctx.strokeStyle = "rgba(182, 242, 255, 0.16)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.bezierCurveTo(a[2], a[3], a[4], a[5], a[6], a[7]);
        ctx.stroke();

        ctx.strokeStyle = "rgba(246, 254, 255, 0.42)";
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
    // Calibrated airy transparency for razor-thin S-curved sunlit water veins on bright sea-glass
    ctx.globalAlpha = subtle ? 0.36 : 0.74;

    // Distinct seamless crop window per book so each volume shimmers independently
    const shiftX = Math.round((causticIndex * 173) % SHARED_CAUSTIC_SIZE);
    const shiftY = Math.round((causticIndex * 131) % SHARED_CAUSTIC_SIZE);
    const mirrorX = causticIndex % 2 === 1;

    if (mirrorX) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }

    // Open, graceful cell scale (~2.0 sweeping organic water cells across book width, zero spiderweb!)
    const tileDraw = Math.round(Math.max(w, h) * 1.18);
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

    // Serene laminar water drift (calm & living at 60fps, never frantic)
    const elapsedSec = 6.5 + (now - this.startMs) * 0.00042;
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
