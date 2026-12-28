"use client";

import { useRef } from "react";
import { useScroll, useSpring } from "motion/react";
import { ParallaxDepthPlane } from "@/components/sea/ParallaxDepthPlane";

function BranchingCoral({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 220 200" fill="none" className={className}>
      <defs>
        <linearGradient id={`sbCoral-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#0b2f2b" stopOpacity="0.68" />
          <stop offset="65%" stopColor="#27796d" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#f0a254" stopOpacity="0.62" />
        </linearGradient>
      </defs>
      <path
        d="M110 198 C108 164, 100 138, 86 112 C74 90, 56 76, 40 62 C34 56, 38 48, 46 54 C60 64, 74 78, 86 96 C82 74, 80 54, 72 34 C68 25, 78 21, 82 30 C90 48, 96 72, 102 98 C108 72, 118 46, 128 22 C132 13, 142 18, 138 27 C130 46, 122 68, 118 92 C134 78, 154 64, 174 52 C182 47, 188 55, 180 61 C160 75, 140 90, 124 114 C136 112, 152 108, 166 100 C174 96, 178 104, 170 110 C152 122, 132 128, 118 142 C116 160, 118 180, 120 198 Z"
        fill={`url(#sbCoral-${idSuffix})`}
      />
      <path
        d="M66 198 C64 176, 54 158, 40 142 C34 136, 40 129, 46 135 C56 145, 64 156, 70 170 C74 152, 78 134, 84 118 C88 110, 96 114, 92 122 C84 142, 80 168, 80 198 Z"
        fill={`url(#sbCoral-${idSuffix})`}
        opacity="0.78"
      />
    </svg>
  );
}

function LaceSeaFan({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 220" fill="none" className={className}>
      <defs>
        <linearGradient id={`sbFan-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#0f3e38" stopOpacity="0.62" />
          <stop offset="58%" stopColor="#47a495" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#a9e6d8" stopOpacity="0.46" />
        </linearGradient>
      </defs>
      <g stroke={`url(#sbFan-${idSuffix})`} strokeLinecap="round" strokeLinejoin="round">
        <path d="M100 216 C100 176, 98 140, 100 92 C101 66, 104 42, 100 20" strokeWidth="3.4" />
        <path d="M100 172 C82 146, 56 122, 34 88" strokeWidth="2.4" />
        <path d="M100 164 C118 138, 144 116, 168 82" strokeWidth="2.4" />
        <path d="M99 138 C76 112, 58 84, 54 46" strokeWidth="2.1" />
        <path d="M101 132 C124 106, 144 80, 148 42" strokeWidth="2.1" />
        <path d="M99 102 C82 78, 76 52, 82 24" strokeWidth="1.7" />
        <path d="M101 98 C118 76, 126 52, 122 24" strokeWidth="1.7" />
        <path d="M68 134 C54 130, 42 122, 26 116" strokeWidth="1.4" />
        <path d="M52 110 C42 98, 36 82, 36 66" strokeWidth="1.3" />
        <path d="M132 128 C148 124, 162 116, 176 108" strokeWidth="1.4" />
        <path d="M148 104 C158 92, 166 76, 166 60" strokeWidth="1.3" />
      </g>
    </svg>
  );
}

function SeaAnemone({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 180 140" fill="none" className={className}>
      <defs>
        <linearGradient id={`sbAnem-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#14564d" stopOpacity="0.6" />
          <stop offset="68%" stopColor="#72cfc0" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#f5b36b" stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <path d="M26 138 C34 114, 62 104, 90 104 C118 104, 146 114, 154 138 Z" fill="#0c3631" fillOpacity="0.5" />
      <g className="animate-anemone-crown" stroke={`url(#sbAnem-${idSuffix})`} strokeWidth="3.2" strokeLinecap="round">
        <path d="M56 112 C40 94, 30 74, 24 52" />
        <path d="M66 108 C54 84, 52 60, 48 34" />
        <path d="M78 106 C74 78, 72 52, 74 24" />
        <path d="M90 106 C92 78, 90 50, 94 20" />
        <path d="M102 106 C108 80, 110 54, 114 28" />
        <path d="M114 108 C126 84, 132 62, 138 38" />
        <path d="M124 112 C140 94, 150 76, 158 56" />
      </g>
    </svg>
  );
}

function KelpMeadow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 190 270" fill="none" className={className}>
      <path
        d="M52 268 C40 218, 66 168, 48 114 C36 78, 48 40, 60 18 C58 48, 52 78, 62 114 C78 166, 54 218, 62 268 Z"
        fill="#0d3d37"
        fillOpacity="0.56"
      />
      <path
        d="M94 268 C108 220, 84 170, 102 120 C116 86, 106 50, 94 28 C98 58, 102 86, 90 122 C74 168, 94 220, 84 268 Z"
        fill="#1e6e62"
        fillOpacity="0.48"
      />
      <path
        d="M132 268 C122 228, 144 190, 128 148 C120 126, 128 102, 138 84 C136 108, 132 126, 140 150 C154 190, 136 228, 142 268 Z"
        fill="#104941"
        fillOpacity="0.5"
      />
      <path
        d="M28 268 C22 232, 32 200, 18 166"
        stroke="#7bd1c2"
        strokeOpacity="0.34"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M158 268 C166 234, 156 202, 170 170"
        stroke="#7bd1c2"
        strokeOpacity="0.32"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Dedicated 3-Depth Parallax Coral Reef Seabed Panorama.
 * Rendered EXCLUSIVELY at the very bottom of the ocean (Seabed & Footer),
 * keeping all upper and middle water zones open for swimming marine life.
 */
export function SeabedReefLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 26,
    mass: 0.65,
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-0 -mt-20 h-64 w-full overflow-hidden sm:-mt-28 sm:h-80"
    >
      {/* FAR PLANE: Distant misty reef ridge & sunken rocks */}
      <ParallaxDepthPlane progress={smooth} depth="far" className="absolute inset-x-0 bottom-0 h-52">
        <svg viewBox="0 0 1440 240" preserveAspectRatio="none" fill="none" className="h-full w-full">
          <path
            d="M0 164 C160 118, 290 154, 460 112 C640 68, 820 144, 1020 96 C1190 56, 1320 118, 1440 88 L1440 240 L0 240 Z"
            fill="#0d3530"
            fillOpacity="0.48"
          />
          <path
            d="M0 198 C240 162, 480 206, 760 168 C1040 130, 1260 184, 1440 156 L1440 240 L0 240 Z"
            fill="#0a2925"
            fillOpacity="0.65"
          />
        </svg>
      </ParallaxDepthPlane>

      {/* MID PLANE: Lush Coral Garden (Branching Corals, Lace Sea Fans, Pulsing Anemones) */}
      <ParallaxDepthPlane progress={smooth} depth="mid" className="absolute inset-x-0 bottom-0 h-64">
        <div
          className="animate-coral-breathe absolute -bottom-3 left-[10%] w-32 sm:left-[12%] sm:w-44"
          style={{ animationDelay: "0.9s" }}
        >
          <BranchingCoral idSuffix="reef-l" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute -bottom-4 left-[30%] hidden w-28 md:block md:w-36"
          style={{ animationDelay: "1.6s" }}
        >
          <LaceSeaFan idSuffix="reef-fan-l" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-gentle absolute -bottom-2 left-[46%] w-24 sm:w-32"
          style={{ animationDelay: "2.2s" }}
        >
          <SeaAnemone idSuffix="reef-anem-c" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute -bottom-4 right-[22%] hidden w-28 sm:block sm:w-38"
          style={{ animationDelay: "0.5s" }}
        >
          <LaceSeaFan idSuffix="reef-fan-r" className="h-auto w-full -scale-x-100" />
        </div>
        <div
          className="animate-coral-breathe absolute -bottom-3 right-[8%] w-32 sm:right-[10%] sm:w-48"
          style={{ animationDelay: "1.7s" }}
        >
          <BranchingCoral idSuffix="reef-r" className="h-auto w-full -scale-x-100" />
        </div>
      </ParallaxDepthPlane>

      {/* NEAR PLANE: Foreground swaying Kelp & Seagrass Meadows along seabed flanks */}
      <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-x-0 bottom-0 h-72">
        <div className="animate-flora-gentle absolute -bottom-8 -left-4 w-32 sm:left-0 sm:w-44">
          <KelpMeadow className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute -bottom-8 -right-4 w-32 sm:right-0 sm:w-44"
          style={{ animationDelay: "1.3s" }}
        >
          <KelpMeadow className="h-auto w-full -scale-x-100" />
        </div>
      </ParallaxDepthPlane>
    </div>
  );
}
