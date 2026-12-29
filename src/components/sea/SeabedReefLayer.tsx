"use client";

import { useRef } from "react";
import { useScroll, useSpring } from "motion/react";
import { ParallaxDepthPlane } from "@/components/sea/ParallaxDepthPlane";

function BranchingCoral({
  idSuffix,
  warmAccent = "#f5b064",
  className = "",
}: {
  idSuffix: string;
  warmAccent?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 220 215" fill="none" className={className}>
      <defs>
        <linearGradient id={`sbCoral-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#092925" stopOpacity="0.82" />
          <stop offset="56%" stopColor="#267d70" stopOpacity="0.72" />
          <stop offset="100%" stopColor={warmAccent} stopOpacity="0.84" />
        </linearGradient>
      </defs>
      <path
        d="M110 212 C108 178, 100 152, 86 126 C74 104, 56 90, 40 76 C34 70, 38 62, 46 68 C60 78, 74 92, 86 110 C82 88, 80 68, 72 48 C68 39, 78 35, 82 44 C90 62, 96 86, 102 112 C108 86, 118 60, 128 36 C132 27, 142 32, 138 41 C130 60, 122 82, 118 106 C134 92, 154 78, 174 66 C182 61, 188 69, 180 75 C160 89, 140 104, 124 128 C136 126, 152 122, 166 114 C174 110, 178 118, 170 124 C152 136, 132 142, 118 156 C116 174, 118 194, 120 212 Z"
        fill={`url(#sbCoral-${idSuffix})`}
      />
      {/* Luminous watercolor highlight veins along upper coral branches */}
      <path
        d="M112 152 C110 112, 120 74, 133 38 M98 118 C90 88, 84 62, 77 42 M122 126 C140 102, 158 84, 176 70"
        stroke="#fff3dc"
        strokeOpacity="0.46"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M66 212 C64 190, 54 172, 40 156 C34 150, 40 143, 46 149 C56 159, 64 170, 70 184 C74 166, 78 148, 84 132 C88 124, 96 128, 92 136 C84 156, 80 182, 80 212 Z"
        fill={`url(#sbCoral-${idSuffix})`}
        opacity="0.82"
      />
      {/* Glowing coral polyp tips */}
      <circle cx="134" cy="36" r="3" fill="#fff5e0" fillOpacity="0.65" />
      <circle cx="77" cy="40" r="2.6" fill="#fff5e0" fillOpacity="0.58" />
      <circle cx="177" cy="69" r="2.5" fill="#fff5e0" fillOpacity="0.55" />
      <circle cx="43" cy="70" r="2.4" fill="#fff5e0" fillOpacity="0.52" />
    </svg>
  );
}

function LaceSeaFan({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 232" fill="none" className={className}>
      <defs>
        <linearGradient id={`sbFan-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#0d3c36" stopOpacity="0.72" />
          <stop offset="56%" stopColor="#4db0a0" stopOpacity="0.64" />
          <stop offset="100%" stopColor="#c5f5ea" stopOpacity="0.62" />
        </linearGradient>
      </defs>
      <g stroke={`url(#sbFan-${idSuffix})`} strokeLinecap="round" strokeLinejoin="round">
        <path d="M100 228 C100 188, 98 152, 100 104 C101 78, 104 54, 100 30" strokeWidth="3.5" />
        <path d="M100 184 C82 158, 56 134, 34 100" strokeWidth="2.4" />
        <path d="M100 176 C118 150, 144 128, 168 94" strokeWidth="2.4" />
        <path d="M99 150 C76 124, 58 96, 54 58" strokeWidth="2.1" />
        <path d="M101 144 C124 118, 144 92, 148 54" strokeWidth="2.1" />
        <path d="M99 114 C82 90, 76 64, 82 36" strokeWidth="1.7" />
        <path d="M101 110 C118 88, 126 64, 122 36" strokeWidth="1.7" />
        <path d="M68 146 C54 142, 42 134, 26 128" strokeWidth="1.5" />
        <path d="M52 122 C42 110, 36 94, 36 78" strokeWidth="1.3" />
        <path d="M132 140 C148 136, 162 128, 176 120" strokeWidth="1.5" />
        <path d="M148 116 C158 104, 166 88, 166 72" strokeWidth="1.3" />
      </g>
    </svg>
  );
}

function SeaAnemone({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 180 152" fill="none" className={className}>
      <defs>
        <linearGradient id={`sbAnem-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#124f47" stopOpacity="0.72" />
          <stop offset="62%" stopColor="#72d2c3" stopOpacity="0.66" />
          <stop offset="100%" stopColor="#f8be74" stopOpacity="0.88" />
        </linearGradient>
      </defs>
      <path d="M26 150 C34 126, 62 116, 90 116 C118 116, 146 126, 154 150 Z" fill="#0b332e" fillOpacity="0.66" />
      <g className="animate-anemone-crown" stroke={`url(#sbAnem-${idSuffix})`} strokeWidth="3.4" strokeLinecap="round">
        <path d="M56 124 C40 106, 30 86, 24 64" />
        <path d="M66 120 C54 96, 52 72, 48 46" />
        <path d="M78 118 C74 90, 72 64, 74 36" />
        <path d="M90 118 C92 90, 90 62, 94 32" />
        <path d="M102 118 C108 92, 110 66, 114 40" />
        <path d="M114 120 C126 96, 132 74, 138 50" />
        <path d="M124 124 C140 106, 150 88, 158 68" />
      </g>
      {/* Glowing tentacle tip beads */}
      <circle cx="24" cy="64" r="2.2" fill="#fff3d6" fillOpacity="0.78" />
      <circle cx="48" cy="46" r="2.2" fill="#fff3d6" fillOpacity="0.78" />
      <circle cx="74" cy="36" r="2.4" fill="#fff3d6" fillOpacity="0.82" />
      <circle cx="94" cy="32" r="2.4" fill="#fff3d6" fillOpacity="0.85" />
      <circle cx="114" cy="40" r="2.2" fill="#fff3d6" fillOpacity="0.78" />
      <circle cx="138" cy="50" r="2.2" fill="#fff3d6" fillOpacity="0.78" />
    </svg>
  );
}

function KelpMeadow({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 190 290" fill="none" className={className}>
      <defs>
        <linearGradient id={`sbKelpA-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#0a322d" stopOpacity="0.72" />
          <stop offset="72%" stopColor="#1b675c" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#7ad1c1" stopOpacity="0.48" />
        </linearGradient>
        <linearGradient id={`sbKelpB-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#0e423b" stopOpacity="0.64" />
          <stop offset="68%" stopColor="#2c897b" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#a2e5d8" stopOpacity="0.46" />
        </linearGradient>
      </defs>
      <path
        d="M52 288 C40 236, 66 184, 48 128 C36 90, 48 52, 60 28 C58 60, 52 90, 62 128 C78 182, 54 236, 62 288 Z"
        fill={`url(#sbKelpA-${idSuffix})`}
      />
      <path
        d="M94 288 C108 238, 84 186, 102 134 C116 98, 106 62, 94 38 C98 70, 102 98, 90 136 C74 184, 94 238, 84 288 Z"
        fill={`url(#sbKelpB-${idSuffix})`}
      />
      <path
        d="M132 288 C122 246, 144 206, 128 162 C120 140, 128 114, 138 96 C136 120, 132 140, 140 164 C154 206, 136 246, 142 288 Z"
        fill={`url(#sbKelpA-${idSuffix})`}
        opacity="0.86"
      />
      <path
        d="M28 288 C22 250, 32 216, 18 180"
        stroke="#86dad0"
        strokeOpacity="0.42"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M158 288 C166 252, 156 218, 170 184"
        stroke="#86dad0"
        strokeOpacity="0.4"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SeabedMiniFish({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 110 42"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      {[
        { x: 14, y: 18, s: 0.9, c: "#f7c176" },
        { x: 46, y: 8, s: 0.78, c: "#9ce8d8" },
        { x: 74, y: 22, s: 0.86, c: "#f4a868" },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y}) scale(${f.s})`} opacity="0.72">
          <path d="M0 5 L-7 1 L-5 5 L-7 9 Z" fill={f.c} />
          <path d="M0 5 C7 0, 16 0, 24 5 C16 10, 7 10, 0 5 Z" fill={f.c} />
          <circle cx="19" cy="4.5" r="0.9" fill="#092d28" />
        </g>
      ))}
    </svg>
  );
}

/**
 * V20 Unclipped Grounded Seabed Coral Reef Panorama:
 * Rendered EXCLUSIVELY at the very bottom of the ocean (above Footer).
 * Fixes V19 top-clipping permanently via:
 * 1. overflow-x-clip overflow-y-visible (both here and in Footer.tsx)
 * 2. Generous vertical headroom (min-h-[340px] sm:min-h-[420px] pt-24)
 * 3. Grounded seabed parallax customRange ([positive, 0]) settling flush at y=0
 *    so coral tips, sea fans, anemones, and kelp fronds are 100% intact!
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
      className="pointer-events-none relative z-0 -mt-12 min-h-[340px] w-full overflow-x-clip overflow-y-visible pt-24 sm:-mt-16 sm:min-h-[420px] sm:pt-28"
    >
      {/* FAR PLANE: Distant misty reef ridge & sunken rocks (rises flush to 0) */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="far"
        customRange={[28, 0]}
        className="absolute inset-x-0 bottom-0 h-56 sm:h-64"
      >
        <svg viewBox="0 0 1440 240" preserveAspectRatio="none" fill="none" className="h-full w-full">
          <path
            d="M0 164 C160 118, 290 154, 460 112 C640 68, 820 144, 1020 96 C1190 56, 1320 118, 1440 88 L1440 240 L0 240 Z"
            fill="#0d3530"
            fillOpacity="0.52"
          />
          <path
            d="M0 198 C240 162, 480 206, 760 168 C1040 130, 1260 184, 1440 156 L1440 240 L0 240 Z"
            fill="#0a2925"
            fillOpacity="0.72"
          />
        </svg>
      </ParallaxDepthPlane>

      {/* MID PLANE: Lush Coral Garden (100% unclipped coral tips, sea fans, anemones & tiny reef minnows) */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="mid"
        customRange={[58, 0]}
        className="absolute inset-x-0 bottom-0 h-72 sm:h-84"
      >
        <div
          className="animate-coral-breathe absolute bottom-0 left-[9%] w-34 sm:left-[11%] sm:w-48"
          style={{ animationDelay: "0.8s" }}
        >
          <BranchingCoral idSuffix="reef-l" warmAccent="#f5b064" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute bottom-0 left-[29%] hidden w-30 md:block md:w-38"
          style={{ animationDelay: "1.5s" }}
        >
          <LaceSeaFan idSuffix="reef-fan-l" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-gentle absolute bottom-0 left-[46%] w-26 sm:w-36"
          style={{ animationDelay: "2.1s" }}
        >
          <SeaAnemone idSuffix="reef-anem-c" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute bottom-0 right-[22%] hidden w-30 sm:block sm:w-40"
          style={{ animationDelay: "0.5s" }}
        >
          <LaceSeaFan idSuffix="reef-fan-r" className="h-auto w-full -scale-x-100" />
        </div>
        <div
          className="animate-coral-breathe absolute bottom-0 right-[8%] w-34 sm:right-[10%] sm:w-50"
          style={{ animationDelay: "1.6s" }}
        >
          <BranchingCoral idSuffix="reef-r" warmAccent="#f29d63" className="h-auto w-full -scale-x-100" />
        </div>

        {/* Tiny luminous reef minnows hovering peacefully above the coral canopy */}
        <div className="animate-fish-idle absolute bottom-36 left-[20%] w-24 opacity-80 sm:bottom-44 sm:w-30">
          <SeabedMiniFish className="h-auto w-full" />
        </div>
        <div
          className="animate-fish-idle absolute bottom-32 right-[18%] hidden w-24 opacity-78 sm:block sm:bottom-40 sm:w-28"
          style={{ animationDelay: "2.4s" }}
        >
          <SeabedMiniFish flip className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      {/* NEAR PLANE: Foreground swaying Kelp & Seagrass Meadows along seabed flanks (unclipped!) */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="near"
        customRange={[96, 0]}
        className="absolute inset-x-0 bottom-0 h-80 sm:h-96"
      >
        <div className="animate-flora-gentle absolute -bottom-2 -left-3 w-32 sm:left-0 sm:w-46">
          <KelpMeadow idSuffix="kelp-l" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute -bottom-2 -right-3 w-32 sm:right-0 sm:w-46"
          style={{ animationDelay: "1.3s" }}
        >
          <KelpMeadow idSuffix="kelp-r" className="h-auto w-full -scale-x-100" />
        </div>
      </ParallaxDepthPlane>
    </div>
  );
}
