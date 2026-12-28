"use client";

import { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useOceanTheme } from "@/components/layout/ThemeProvider";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;
  uniform vec3 uColorBase;
  uniform vec3 uColorMid;
  uniform vec3 uColorDeep;
  uniform vec3 uColorSun;
  uniform float uDarkMode;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.84, 0.54, -0.54, 0.84);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    // Subtle pointer ripple influence
    vec2 m = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
    float distMouse = length(p - m);
    float ripple = sin(distMouse * 18.0 - uTime * 2.2) * exp(-distMouse * 3.8) * 0.035;

    // Domain-warped painterly silk ocean currents
    vec2 flow = vec2(p.x * 1.45 - uTime * 0.055, p.y * 2.25 + ripple);
    float q = fbm(flow + vec2(0.0, uTime * 0.03));
    float r = fbm(flow + vec2(q * 1.85 + 1.7, q * 1.35 - uTime * 0.04));

    // Flowing horizontal ribbon bands like watercolor waves
    float waveBand = sin((p.y * 7.5 + r * 4.2 - uTime * 0.25)) * 0.5 + 0.5;
    float silkMask = smoothstep(0.28, 0.82, r * 0.72 + waveBand * 0.34);

    vec3 col = mix(uColorBase, uColorMid, silkMask * 0.65);

    // Deeper current ribbons near lower horizon
    float lowerDepth = smoothstep(0.55, -0.55, p.y) * smoothstep(0.35, 0.92, r);
    col = mix(col, uColorDeep, lowerDepth * (uDarkMode > 0.5 ? 0.55 : 0.34));

    // Luminous foam crest lines
    float crest = smoothstep(0.76, 0.94, waveBand * r * 1.35);
    vec3 foamCol = uDarkMode > 0.5 ? vec3(0.45, 0.78, 0.76) : vec3(0.95, 0.98, 0.98);
    col = mix(col, foamCol, crest * (uDarkMode > 0.5 ? 0.16 : 0.42));

    // Soft atmospheric amber horizon sun halo in upper-right quadrant
    vec2 sunPos = vec2(0.34 * aspect, 0.28);
    float sunDist = length(p - sunPos);
    float sunDisc = smoothstep(0.088, 0.072, sunDist);
    float sunHalo = exp(-sunDist * 3.8) * (uDarkMode > 0.5 ? 0.22 : 0.26);
    col += uColorSun * sunHalo;
    col = mix(col, uColorSun, sunDisc * (uDarkMode > 0.5 ? 0.72 : 0.82));

    gl_FragColor = vec4(col, 1.0);
  }
`;

function OceanPlane({ darkMode }: { darkMode: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pointerTarget = useRef(new THREE.Vector2(0.5, 0.5));
  const pointerCurrent = useRef(new THREE.Vector2(0.5, 0.5));
  const { viewport, size } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uColorBase: { value: new THREE.Color("#d2e0e3") },
      uColorMid: { value: new THREE.Color("#7eb8b5") },
      uColorDeep: { value: new THREE.Color("#1f5d6b") },
      uColorSun: { value: new THREE.Color("#df8334") },
      uDarkMode: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.current.set(
        e.clientX / Math.max(window.innerWidth, 1),
        1.0 - e.clientY / Math.max(window.innerHeight, 1)
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const targetColors = useMemo(
    () => ({
      base: new THREE.Color(darkMode ? "#091b22" : "#d2e0e3"),
      mid: new THREE.Color(darkMode ? "#174855" : "#80bcb8"),
      deep: new THREE.Color(darkMode ? "#040d11" : "#226370"),
      sun: new THREE.Color(darkMode ? "#eb9648" : "#df8334"),
    }),
    [darkMode]
  );

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uResolution.value.set(size.width, size.height);
    pointerCurrent.current.lerp(pointerTarget.current, 1 - Math.exp(-4 * clampedDelta));
    uniforms.uMouse.value.copy(pointerCurrent.current);

    uniforms.uColorBase.value.lerp(targetColors.base, 1 - Math.exp(-5 * clampedDelta));
    uniforms.uColorMid.value.lerp(targetColors.mid, 1 - Math.exp(-5 * clampedDelta));
    uniforms.uColorDeep.value.lerp(targetColors.deep, 1 - Math.exp(-5 * clampedDelta));
    uniforms.uColorSun.value.lerp(targetColors.sun, 1 - Math.exp(-5 * clampedDelta));
    uniforms.uDarkMode.value = THREE.MathUtils.lerp(
      uniforms.uDarkMode.value,
      darkMode ? 1 : 0,
      1 - Math.exp(-5 * clampedDelta)
    );
  });

  return (
    <mesh ref={meshRef} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}

function MistParticles({ darkMode }: { darkMode: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 48;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random spread for hydration purity
      const sx = Math.sin(i * 12.9898) * 43758.5453;
      const sy = Math.sin(i * 78.233) * 43758.5453;
      const sz = Math.sin(i * 39.425) * 43758.5453;
      arr[i * 3] = ((sx - Math.floor(sx)) - 0.5) * 14;
      arr[i * 3 + 1] = ((sy - Math.floor(sy)) - 0.5) * 8;
      arr[i * 3 + 2] = ((sz - Math.floor(sz)) - 0.5) * 2.5;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const t = state.clock.elapsedTime;
    pointsRef.current.rotation.z = Math.sin(t * 0.08) * 0.04;
    pointsRef.current.position.y = Math.sin(t * 0.22) * 0.14;
  });

  return (
    <points ref={pointsRef} position={[0, 0, 0.5]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        transparent
        opacity={darkMode ? 0.36 : 0.48}
        color={darkMode ? "#a8dad4" : "#f7fbfb"}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export function OceanShaderCanvas() {
  const { theme } = useOceanTheme();
  const darkMode = theme === "dark";

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 5], fov: 45 }}
      >
        <OceanPlane darkMode={darkMode} />
        <MistParticles darkMode={darkMode} />
      </Canvas>
    </div>
  );
}
