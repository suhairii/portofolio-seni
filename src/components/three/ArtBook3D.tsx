"use client";

import { Suspense, useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { useOceanTheme } from "@/components/layout/ThemeProvider";

interface BookMeshProps {
  coverImage: string;
  spreadImage: string;
  isOpen: boolean;
  darkMode: boolean;
}

function useSafeTexture(url: string) {
  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [url]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return texture;
}

function FolioBookMesh({
  coverImage,
  spreadImage,
  isOpen,
  darkMode,
}: BookMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const frontCoverPivot = useRef<THREE.Group>(null);
  const leftPagePivot = useRef<THREE.Group>(null);

  const coverTexture = useSafeTexture(coverImage);
  const spreadTexture = useSafeTexture(spreadImage);

  // Split panoramic spread smoothly across left and right open pages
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

  const coverW = 2.05;
  const coverH = 2.7;
  const bookDepth = 0.24;

  const clothColor = darkMode ? "#123845" : "#225c68";
  const paperEdgeColor = darkMode ? "#cfdcd9" : "#ebf2f0";

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = 1 - Math.exp(-5.5 * dt);

    if (frontCoverPivot.current) {
      const targetAngle = isOpen ? -Math.PI * 0.86 : 0;
      frontCoverPivot.current.rotation.y = THREE.MathUtils.lerp(
        frontCoverPivot.current.rotation.y,
        targetAngle,
        speed
      );
    }

    if (leftPagePivot.current) {
      const targetPageAngle = isOpen ? -Math.PI * 0.82 : -0.02;
      leftPagePivot.current.rotation.y = THREE.MathUtils.lerp(
        leftPagePivot.current.rotation.y,
        targetPageAngle,
        speed
      );
    }

    if (rootRef.current) {
      const targetX = isOpen ? 0.55 : 0;
      const targetRotX = isOpen ? 0.32 : 0.14;
      const targetRotY = isOpen ? -0.1 : -0.32;
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetX,
        speed
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        speed
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        speed
      );
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.18} floatIntensity={0.35}>
      <group ref={rootRef} rotation={[0.14, -0.32, 0.04]}>
        {/* Back hardcover board */}
        <mesh position={[0, 0, -bookDepth / 2]} castShadow receiveShadow>
          <boxGeometry args={[coverW, coverH, 0.045]} />
          <meshStandardMaterial
            color={clothColor}
            roughness={0.62}
            metalness={0.08}
          />
        </mesh>

        {/* Spine */}
        <mesh position={[-coverW / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.06, coverH, bookDepth + 0.05]} />
          <meshStandardMaterial
            color={darkMode ? "#0c2832" : "#184752"}
            roughness={0.55}
            metalness={0.12}
          />
        </mesh>

        {/* Gold foil spine accent line */}
        <mesh position={[-coverW / 2 - 0.032, 0.72, 0]}>
          <boxGeometry args={[0.006, 0.36, bookDepth * 0.58]} />
          <meshStandardMaterial
            color="#df8334"
            roughness={0.3}
            metalness={0.65}
          />
        </mesh>

        {/* Page block (right half base) */}
        <mesh position={[0.02, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[coverW - 0.1, coverH - 0.12, bookDepth - 0.04]} />
          <meshStandardMaterial color={paperEdgeColor} roughness={0.82} />
        </mesh>

        {/* Right open spread print */}
        <mesh position={[0.02, 0, bookDepth / 2 - 0.016]}>
          <planeGeometry args={[coverW - 0.14, coverH - 0.18]} />
          <meshStandardMaterial map={rightPageTex} roughness={0.74} />
        </mesh>

        {/* Turning left page */}
        <group ref={leftPagePivot} position={[-coverW / 2 + 0.04, 0, bookDepth / 2 - 0.012]}>
          <mesh position={[(coverW - 0.14) / 2, 0, 0]} castShadow>
            <boxGeometry args={[coverW - 0.14, coverH - 0.18, 0.012]} />
            <meshStandardMaterial color={paperEdgeColor} roughness={0.82} />
          </mesh>
          {/* Back side of turning page (visible when book opens) */}
          <mesh
            position={[(coverW - 0.14) / 2, 0, -0.008]}
            rotation={[0, Math.PI, 0]}
          >
            <planeGeometry args={[coverW - 0.16, coverH - 0.2]} />
            <meshStandardMaterial map={leftPageTex} roughness={0.74} />
          </mesh>
        </group>

        {/* Hinged Front Hardcover */}
        <group
          ref={frontCoverPivot}
          position={[-coverW / 2 + 0.01, 0, bookDepth / 2 + 0.012]}
        >
          <mesh position={[coverW / 2, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[coverW, coverH, 0.045]} />
            <meshStandardMaterial
              color={clothColor}
              roughness={0.58}
              metalness={0.08}
            />
          </mesh>
          {/* Inset archival cover print */}
          <mesh position={[coverW / 2, 0, 0.025]}>
            <planeGeometry args={[coverW - 0.14, coverH - 0.16]} />
            <meshStandardMaterial map={coverTexture} roughness={0.52} />
          </mesh>
        </group>
      </group>
    </Float>
  );
}

function SeaGlassOrbits({ darkMode }: { darkMode: boolean }) {
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringA.current) {
      ringA.current.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.35) * 0.12;
      ringA.current.rotation.z = t * 0.12;
    }
    if (ringB.current) {
      ringB.current.rotation.y = t * 0.16;
      ringB.current.rotation.x = -Math.PI * 0.28 + Math.cos(t * 0.3) * 0.1;
    }
  });

  return (
    <group position={[0, 0, -0.8]}>
      <mesh ref={ringA}>
        <torusGeometry args={[2.35, 0.018, 24, 96]} />
        <meshPhysicalMaterial
          color={darkMode ? "#78bdb7" : "#4f9a9e"}
          roughness={0.18}
          metalness={0.1}
          transparent
          opacity={darkMode ? 0.34 : 0.44}
        />
      </mesh>
      <mesh ref={ringB}>
        <torusGeometry args={[1.85, 0.012, 24, 96]} />
        <meshStandardMaterial
          color="#df8334"
          roughness={0.28}
          metalness={0.55}
          transparent
          opacity={0.45}
        />
      </mesh>
    </group>
  );
}

interface ArtBook3DProps {
  coverImage: string;
  spreadImage: string;
  isOpen: boolean;
}

export function ArtBook3D({ coverImage, spreadImage, isOpen }: ArtBook3DProps) {
  const { theme } = useOceanTheme();
  const darkMode = theme === "dark";

  return (
    <div className="relative h-[420px] w-full cursor-grab active:cursor-grabbing sm:h-[480px] lg:h-[540px]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.3, 5.6], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={darkMode ? 0.65 : 0.95} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={darkMode ? 1.1 : 1.45}
          castShadow
          shadow-mapSize={[1024, 1024]}
          color="#f7fbfb"
        />
        <pointLight
          position={[-4, 2, 3]}
          intensity={darkMode ? 0.9 : 0.55}
          color="#df8334"
        />
        <pointLight
          position={[3, -3, 2]}
          intensity={darkMode ? 0.7 : 0.45}
          color="#78bdb7"
        />

        <Suspense fallback={null}>
          <FolioBookMesh
            coverImage={coverImage}
            spreadImage={spreadImage}
            isOpen={isOpen}
            darkMode={darkMode}
          />
          <SeaGlassOrbits darkMode={darkMode} />
        </Suspense>

        <ContactShadows
          position={[0, -1.85, 0]}
          opacity={darkMode ? 0.45 : 0.28}
          scale={8}
          blur={2.4}
          far={4}
          color={darkMode ? "#020a0e" : "#164652"}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.28}
          maxPolarAngle={Math.PI * 0.68}
          dampingFactor={0.07}
        />
      </Canvas>
    </div>
  );
}
