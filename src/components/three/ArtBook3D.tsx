"use client";

import { Suspense, useMemo, useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

interface BookMeshProps {
  coverImage: string;
  spreadImage: string;
  isOpen: boolean;
}

function useSafeTexture(url: string) {
  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 2;
    return tex;
  }, [url]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return texture;
}

function FolioBookMesh({ coverImage, spreadImage, isOpen }: BookMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverPivot = useRef<THREE.Group>(null);
  const leftPagePivot = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const coverTexture = useSafeTexture(coverImage);
  const spreadTexture = useSafeTexture(spreadImage);

  const leftPageTex = useMemo(() => {
    const clone = spreadTexture.clone();
    clone.needsUpdate = true;
    clone.repeat.set(0.5, 1);
    clone.offset.set(0, 0);
    clone.colorSpace = THREE.SRGBColorSpace;
    return clone;
  }, [spreadTexture]);

  const rightPageTex = useMemo(() => {
    const clone = spreadTexture.clone();
    clone.needsUpdate = true;
    clone.repeat.set(0.5, 1);
    clone.offset.set(0.5, 0);
    clone.colorSpace = THREE.SRGBColorSpace;
    return clone;
  }, [spreadTexture]);

  useEffect(() => {
    return () => {
      leftPageTex.dispose();
      rightPageTex.dispose();
    };
  }, [leftPageTex, rightPageTex]);

  const coverW = 2.0;
  const coverH = 2.62;
  const bookDepth = 0.2;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const speed = 1 - Math.exp(-6 * dt);

    if (frontCoverPivot.current) {
      frontCoverPivot.current.rotation.y = THREE.MathUtils.lerp(
        frontCoverPivot.current.rotation.y,
        isOpen ? -Math.PI * 0.87 : 0,
        speed
      );
    }

    if (leftPagePivot.current) {
      leftPagePivot.current.rotation.y = THREE.MathUtils.lerp(
        leftPagePivot.current.rotation.y,
        isOpen ? -Math.PI * 0.83 : -0.02,
        speed
      );
    }

    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.15) * 0.07;
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        isOpen ? 0.56 : 0,
        speed
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        isOpen ? 0.24 : 0.14,
        speed
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        isOpen ? -0.08 : -0.34,
        speed
      );
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.1;
      ringRef.current.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.4) * 0.08;
    }
  });

  return (
    <>
      <group ref={rootRef} rotation={[0.14, -0.34, 0.03]}>
        {/* Back hardcover */}
        <mesh position={[0, 0, -bookDepth / 2]}>
          <boxGeometry args={[coverW, coverH, 0.04]} />
          <meshStandardMaterial color="#215e6d" roughness={0.62} />
        </mesh>

        {/* Spine */}
        <mesh position={[-coverW / 2, 0, 0]}>
          <boxGeometry args={[0.055, coverH, bookDepth + 0.04]} />
          <meshStandardMaterial color="#164652" roughness={0.58} />
        </mesh>

        {/* Subtle warm gold spine mark */}
        <mesh position={[-coverW / 2 - 0.029, 0.72, 0]}>
          <boxGeometry args={[0.005, 0.34, bookDepth * 0.56]} />
          <meshStandardMaterial color="#e58735" roughness={0.35} metalness={0.5} />
        </mesh>

        {/* Archival paper block */}
        <mesh position={[0.02, 0, 0]}>
          <boxGeometry args={[coverW - 0.1, coverH - 0.12, bookDepth - 0.04]} />
          <meshStandardMaterial color="#f2f7f7" roughness={0.85} />
        </mesh>

        {/* Right open spread print */}
        <mesh position={[0.02, 0, bookDepth / 2 - 0.014]}>
          <planeGeometry args={[coverW - 0.14, coverH - 0.18]} />
          <meshStandardMaterial map={rightPageTex} roughness={0.78} />
        </mesh>

        {/* Left turning page */}
        <group
          ref={leftPagePivot}
          position={[-coverW / 2 + 0.04, 0, bookDepth / 2 - 0.01]}
        >
          <mesh position={[(coverW - 0.14) / 2, 0, 0]}>
            <boxGeometry args={[coverW - 0.14, coverH - 0.18, 0.01]} />
            <meshStandardMaterial color="#f2f7f7" roughness={0.85} />
          </mesh>
          <mesh
            position={[(coverW - 0.14) / 2, 0, -0.007]}
            rotation={[0, Math.PI, 0]}
          >
            <planeGeometry args={[coverW - 0.16, coverH - 0.2]} />
            <meshStandardMaterial map={leftPageTex} roughness={0.78} />
          </mesh>
        </group>

        {/* Front hinged cover */}
        <group
          ref={frontCoverPivot}
          position={[-coverW / 2 + 0.01, 0, bookDepth / 2 + 0.01]}
        >
          <mesh position={[coverW / 2, 0, 0]}>
            <boxGeometry args={[coverW, coverH, 0.04]} />
            <meshStandardMaterial color="#215e6d" roughness={0.6} />
          </mesh>
          <mesh position={[coverW / 2, 0, 0.022]}>
            <planeGeometry args={[coverW - 0.14, coverH - 0.16]} />
            <meshStandardMaterial map={coverTexture} roughness={0.55} />
          </mesh>
        </group>
      </group>

      {/* Single minimal sea-glass orbit ring */}
      <mesh ref={ringRef} position={[0, 0, -0.8]}>
        <torusGeometry args={[2.25, 0.014, 16, 72]} />
        <meshStandardMaterial
          color="#5ca2a6"
          roughness={0.3}
          transparent
          opacity={0.42}
        />
      </mesh>
    </>
  );
}

interface ArtBook3DProps {
  coverImage: string;
  spreadImage: string;
  isOpen: boolean;
}

export function ArtBook3D({ coverImage, spreadImage, isOpen }: ArtBook3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "200px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[380px] w-full cursor-grab active:cursor-grabbing sm:h-[440px]"
    >
      {inView && (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.22, 5.4], fov: 38 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <ambientLight intensity={1.15} />
          <directionalLight position={[4, 6, 5]} intensity={1.25} color="#ffffff" />
          <directionalLight position={[-4, 1, 3]} intensity={0.45} color="#f5cfa6" />

          <Suspense fallback={null}>
            <FolioBookMesh
              coverImage={coverImage}
              spreadImage={spreadImage}
              isOpen={isOpen}
            />
          </Suspense>

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI * 0.28}
            maxPolarAngle={Math.PI * 0.68}
            dampingFactor={0.08}
          />
        </Canvas>
      )}

      {/* Featherweight pure-CSS ocean shadow instead of heavy real-time WebGL ContactShadows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-1/4 bottom-4 h-7 rounded-full blur-xl"
        style={{ backgroundColor: "rgba(17, 68, 82, 0.16)" }}
      />
    </div>
  );
}
