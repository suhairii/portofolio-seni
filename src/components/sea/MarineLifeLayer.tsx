"use client";

import { useRef } from "react";
import { useScroll, useSpring } from "motion/react";
import { ParallaxDepthPlane } from "@/components/sea/ParallaxDepthPlane";

export type MarineZone = "hero" | "spreads" | "edition" | "archive";

/**
 * Translucent watercolor-styled jellyfish with rhythmic bell pulse & tentacle sway.
 * Supports bioluminescent glow for darker deeper zones (edition / archive).
 */
function DelicateJellyfish({
  idSuffix,
  className = "",
  pulseDuration = "5.6s",
  pulseDelay = "0s",
  bioluminescent = false,
}: {
  idSuffix: string;
  className?: string;
  pulseDuration?: string;
  pulseDelay?: string;
  bioluminescent?: boolean;
}) {
  return (
    <svg viewBox="0 0 180 260" fill="none" className={className}>
      <defs>
        <radialGradient id={`jbO-${idSuffix}`} cx="50%" cy="30%" r="66%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={bioluminescent ? "0.95" : "0.88"} />
          <stop
            offset="46%"
            stopColor={bioluminescent ? "#9de8d8" : "#78c4b5"}
            stopOpacity={bioluminescent ? "0.68" : "0.52"}
          />
          <stop
            offset="82%"
            stopColor={bioluminescent ? "#43a898" : "#156e60"}
            stopOpacity={bioluminescent ? "0.45" : "0.34"}
          />
          <stop offset="100%" stopColor="#125c51" stopOpacity="0.08" />
        </radialGradient>
        <radialGradient id={`jbC-${idSuffix}`} cx="50%" cy="44%" r="48%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#f7be72" : "#e48a3b"}
            stopOpacity={bioluminescent ? "0.62" : "0.38"}
          />
          <stop offset="60%" stopColor="#f3be82" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#88cfc0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`jtS-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#9de8d8" : "#177567"}
            stopOpacity={bioluminescent ? "0.6" : "0.42"}
          />
          <stop offset="65%" stopColor="#65bfb0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#65bfb0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`jtA-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#f7be72" : "#e48a3b"}
            stopOpacity={bioluminescent ? "0.6" : "0.4"}
          />
          <stop offset="65%" stopColor="#e48a3b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#e48a3b" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g
        className="animate-jelly-tentacles"
        style={{ animationDuration: pulseDuration, animationDelay: pulseDelay }}
      >
        <path d="M62 98 C56 134, 70 168, 58 218" stroke={`url(#jtS-${idSuffix})`} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M76 100 C82 140, 64 182, 78 242" stroke={`url(#jtA-${idSuffix})`} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M90 102 C86 144, 102 190, 88 252" stroke={`url(#jtS-${idSuffix})`} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M104 100 C112 140, 96 184, 110 238" stroke={`url(#jtA-${idSuffix})`} strokeWidth="1" strokeLinecap="round" />
        <path d="M118 98 C126 134, 112 168, 122 212" stroke={`url(#jtS-${idSuffix})`} strokeWidth="1.1" strokeLinecap="round" />
      </g>

      <g
        className="animate-jelly-bell"
        style={{ animationDuration: pulseDuration, animationDelay: pulseDelay }}
      >
        <path
          d="M34 92 C34 44, 62 22, 90 22 C118 22, 146 44, 146 92 C132 102, 118 94, 104 100 C90 106, 76 94, 62 100 C50 104, 40 98, 34 92 Z"
          fill={`url(#jbO-${idSuffix})`}
        />
        <ellipse cx="90" cy="64" rx="34" ry="24" fill={`url(#jbC-${idSuffix})`} />
        <path
          d="M46 80 C50 48, 68 32, 90 32 C112 32, 130 48, 134 80"
          stroke="#ffffff"
          strokeOpacity={bioluminescent ? "0.78" : "0.58"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Painterly ink-wash Sea Turtle silhouette with gently stroking flippers.
 */
function GlidingSeaTurtle({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 220 150" fill="none" className={className}>
      <defs>
        <linearGradient id={`turtleG-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#12685b" stopOpacity="0.46" />
          <stop offset="65%" stopColor="#2d8d7e" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#65b8aa" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      {/* Front upper flipper */}
      <path
        className="animate-turtle-flipper"
        d="M116 56 C122 26, 138 10, 154 12 C160 14, 152 38, 136 62 Z"
        fill={`url(#turtleG-${idSuffix})`}
      />
      {/* Front lower flipper */}
      <path
        className="animate-turtle-flipper"
        style={{ animationDelay: "0.35s" }}
        d="M110 92 C114 122, 132 138, 148 136 C154 134, 146 112, 130 88 Z"
        fill={`url(#turtleG-${idSuffix})`}
        opacity="0.86"
      />
      {/* Rear steering flippers */}
      <path
        d="M52 64 C34 52, 20 50, 16 58 C24 68, 40 72, 54 74 Z"
        fill={`url(#turtleG-${idSuffix})`}
        opacity="0.72"
      />
      <path
        d="M52 86 C34 98, 20 100, 16 92 C24 82, 40 78, 54 76 Z"
        fill={`url(#turtleG-${idSuffix})`}
        opacity="0.72"
      />
      {/* Head */}
      <path
        d="M148 66 C168 62, 186 67, 190 75 C186 83, 168 88, 148 84 Z"
        fill={`url(#turtleG-${idSuffix})`}
      />
      {/* Graceful teardrop shell */}
      <path
        d="M48 75 C54 48, 92 42, 128 50 C144 54, 154 64, 154 75 C154 86, 144 96, 128 100 C92 108, 54 102, 48 75 Z"
        fill={`url(#turtleG-${idSuffix})`}
      />
      {/* Delicate shell highlight lines */}
      <path
        d="M68 75 C84 62, 112 60, 136 75 C112 90, 84 88, 68 75 Z"
        stroke="#eaf7f3"
        strokeOpacity="0.34"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * Graceful Manta Ray gliding silently in mid/deep twilight waters.
 */
function GracefulMantaRay({ idSuffix, className = "" }: { idSuffix: string; className?: string }) {
  return (
    <svg viewBox="0 0 280 150" fill="none" className={className}>
      <defs>
        <linearGradient id={`mantaG-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#0d4e45" stopOpacity="0.42" />
          <stop offset="55%" stopColor="#1c786a" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#6dc2b3" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      {/* Long slender whip tail */}
      <path
        d="M168 76 C204 80, 238 86, 274 96"
        stroke={`url(#mantaG-${idSuffix})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Undulating wing silhouette */}
      <g className="animate-manta-wing">
        <path
          d="M28 74 C44 64, 58 66, 72 56 C92 40, 114 10, 144 6 C140 34, 152 54, 174 75 C152 96, 140 116, 144 144 C114 140, 92 110, 72 94 C58 84, 44 86, 28 74 Z"
          fill={`url(#mantaG-${idSuffix})`}
        />
        {/* Cephalic lobes at front */}
        <path d="M36 69 L18 62 L32 74 Z" fill={`url(#mantaG-${idSuffix})`} />
        <path d="M36 81 L18 88 L32 76 Z" fill={`url(#mantaG-${idSuffix})`} />
        {/* Delicate spine shimmer */}
        <path
          d="M54 75 C88 73, 122 73, 158 75"
          stroke="#e8f7f3"
          strokeOpacity="0.28"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Majestic, ultra-subtle Distant Whale silhouette drifting in deep bathypelagic water.
 */
function DistantDeepWhale({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 190" fill="none" className={className}>
      <defs>
        <linearGradient id="deepWhaleGrad" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#0a2d29" stopOpacity="0.06" />
          <stop offset="40%" stopColor="#0b3630" stopOpacity="0.34" />
          <stop offset="82%" stopColor="#0d3f38" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#14564d" stopOpacity="0.24" />
        </linearGradient>
      </defs>
      {/* Whale body & graceful tail fluke */}
      <path
        d="M56 106 C30 92, 12 72, 6 58 C24 64, 42 74, 58 88 C62 72, 74 52, 86 44 C82 62, 78 78, 76 92 C126 92, 184 74, 266 56 C334 42, 412 42, 464 62 C492 73, 508 88, 504 100 C498 114, 468 122, 420 124 C362 126, 314 120, 268 114 C248 134, 224 156, 200 172 C202 152, 212 130, 226 112 C164 110, 108 116, 56 106 Z"
        fill="url(#deepWhaleGrad)"
      />
      {/* Subtle pale belly highlight */}
      <path
        d="M320 116 C378 120, 442 116, 488 102"
        stroke="#b5e3d7"
        strokeOpacity="0.22"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Slender East-Asian ink-wash fish shoal.
 */
function FishSchool({
  color = "#136a5d",
  flip = false,
  className = "",
}: {
  color?: string;
  flip?: boolean;
  className?: string;
}) {
  const fish = [
    { x: 24, y: 42, s: 0.86, o: 0.36 },
    { x: 64, y: 24, s: 0.72, o: 0.3 },
    { x: 98, y: 48, s: 0.94, o: 0.42 },
    { x: 140, y: 32, s: 0.78, o: 0.34 },
    { x: 178, y: 54, s: 0.68, o: 0.28 },
    { x: 218, y: 36, s: 0.88, o: 0.38 },
    { x: 260, y: 22, s: 0.62, o: 0.24 },
  ];
  return (
    <svg
      viewBox="0 0 310 82"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      {fish.map((f, idx) => (
        <g
          key={idx}
          transform={`translate(${f.x} ${f.y}) scale(${f.s})`}
          opacity={f.o}
        >
          <path d="M0 5 C8 0, 20 0, 28 5 C20 10, 8 10, 0 5 Z" fill={color} />
          <path d="M0 5 L-8 1 L-6 5 L-8 9 Z" fill={color} />
        </g>
      ))}
    </svg>
  );
}

function BubbleCluster({
  items,
  light = false,
}: {
  items: Array<{ left: string; top: string; size: number; delay: string; dur: string }>;
  light?: boolean;
}) {
  return (
    <>
      {items.map((b, i) => (
        <span
          key={i}
          style={{
            left: b.left,
            top: b.top,
            width: b.size,
            height: b.size,
            animationDuration: b.dur,
            animationDelay: b.delay,
          }}
          className={`animate-bubble-idle absolute block rounded-full border ${
            light
              ? "border-[#e6f7f2]/45 bg-[#ffffff]/25"
              : "border-[#146c5f]/26 bg-[#f8fcfa]/60"
          }`}
        />
      ))}
    </>
  );
}

interface MarineLifeLayerProps {
  zone: MarineZone;
}

/**
 * Multi-depth open-water Marine Life ecosystem with true 3-plane parallax
 * (Far / Mid / Near) and pure-CSS GPU idle swimming animations.
 * Replaces mid-section corals with rich living ocean creatures per depth.
 */
export function MarineLifeLayer({ zone }: MarineLifeLayerProps) {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 74,
    damping: 26,
    mass: 0.6,
  });

  if (zone === "hero") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* FAR: Tiny distant jellyfish floating quietly near lower-right surface depth */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          className="absolute right-2 bottom-16 w-14 opacity-50 sm:right-8 sm:w-20"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "8.4s" }}>
            <DelicateJellyfish idSuffix="hero-jf" pulseDuration="6.2s" />
          </div>
        </ParallaxDepthPlane>

        {/* MID: Surface minnow school gliding through sunlit hero water */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          className="absolute left-3 bottom-24 w-36 opacity-65 sm:left-10 sm:w-52"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "8.2s" }}>
            <FishSchool color="#157062" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* NEAR: Sparkling surface bubbles */}
        <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
          <BubbleCluster
            items={[
              { left: "12%", top: "78%", size: 6, delay: "0.4s", dur: "6.8s" },
              { left: "86%", top: "64%", size: 8, delay: "1.9s", dur: "7.5s" },
              { left: "48%", top: "86%", size: 5, delay: "3.2s", dur: "6.2s" },
            ]}
          />
        </ParallaxDepthPlane>
      </div>
    );
  }

  if (zone === "spreads") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* FAR: Distant small fish shoal & far tiny jellyfish */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          className="absolute left-[46%] top-12 hidden w-36 opacity-42 sm:block sm:w-44"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "10s" }}>
            <FishSchool color="#105b50" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          className="absolute right-24 bottom-24 hidden w-14 opacity-40 md:block"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "9.4s" }}>
            <DelicateJellyfish idSuffix="sp-far" pulseDuration="6.8s" />
          </div>
        </ParallaxDepthPlane>

        {/* MID: Gliding Sea Turtle (replaces middle coral!) + graceful jellyfish */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          className="absolute -left-2 top-16 w-28 opacity-72 sm:left-6 sm:w-40 lg:w-48"
        >
          <div className="animate-turtle-glide">
            <GlidingSeaTurtle idSuffix="sp-turtle" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          className="absolute right-1 top-6 w-16 opacity-70 sm:right-6 sm:w-24 lg:right-10 lg:w-28"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "7.6s" }}>
            <DelicateJellyfish idSuffix="sp-mid" pulseDuration="5.8s" pulseDelay="0.6s" />
          </div>
        </ParallaxDepthPlane>

        {/* NEAR: Larger edge jellyfish passing closer to camera on lower-left margin */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          className="absolute -left-2 bottom-10 w-20 opacity-80 sm:left-3 sm:w-28"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "7.0s", animationDelay: "1.1s" }}>
            <DelicateJellyfish idSuffix="sp-near" pulseDuration="5.2s" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
          <BubbleCluster
            items={[
              { left: "10%", top: "48%", size: 8, delay: "0.8s", dur: "7.2s" },
              { left: "90%", top: "72%", size: 9, delay: "2.4s", dur: "8.0s" },
              { left: "54%", top: "82%", size: 6, delay: "3.8s", dur: "6.5s" },
            ]}
          />
        </ParallaxDepthPlane>
      </div>
    );
  }

  if (zone === "edition") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* FAR: Graceful Manta Ray gliding silently in deep twilight + 2 tiny far jellyfish */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          className="absolute left-[18%] top-8 w-44 opacity-50 sm:left-[26%] sm:w-64 lg:w-72"
        >
          <div className="animate-manta-glide">
            <GracefulMantaRay idSuffix="ed-manta" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          className="absolute left-[46%] bottom-16 hidden w-12 opacity-42 sm:block"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "10.2s" }}>
            <DelicateJellyfish idSuffix="ed-far1" pulseDuration="7.0s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          className="absolute right-28 top-24 hidden w-14 opacity-48 sm:block sm:right-44"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "9.0s", animationDelay: "1.2s" }}>
            <DelicateJellyfish idSuffix="ed-far2" pulseDuration="6.4s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        {/* MID: 2 bioluminescent twilight jellyfish + slender fish shoal */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          className="absolute left-1 bottom-14 w-16 opacity-78 sm:left-6 sm:w-24 lg:w-28"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "7.8s", animationDelay: "0.7s" }}>
            <DelicateJellyfish idSuffix="ed-mid1" pulseDuration="5.8s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          className="absolute right-4 bottom-12 w-36 opacity-62 sm:right-12 sm:w-48"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "8.6s" }}>
            <FishSchool color="#e4f7f2" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* NEAR: Prominent bioluminescent jellyfish close to upper-right edge */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          className="absolute right-0 top-2 w-22 opacity-88 sm:right-4 sm:w-32 lg:right-8 lg:w-38"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "7.0s" }}>
            <DelicateJellyfish idSuffix="ed-near" pulseDuration="5.2s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
          <BubbleCluster
            light
            items={[
              { left: "8%", top: "74%", size: 8, delay: "0s", dur: "7.2s" },
              { left: "16%", top: "48%", size: 5, delay: "2.1s", dur: "6.4s" },
              { left: "91%", top: "64%", size: 9, delay: "1.2s", dur: "8.1s" },
              { left: "82%", top: "36%", size: 6, delay: "3.5s", dur: "6.8s" },
              { left: "50%", top: "82%", size: 7, delay: "4.2s", dur: "7.6s" },
            ]}
          />
        </ParallaxDepthPlane>
      </div>
    );
  }

  // zone === "archive" (Deep Bathypelagic above the Seabed Coral Reef)
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* FAR: Majestic Distant Deep Whale silhouette gliding across the deep ocean */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="far"
        className="absolute left-[8%] top-20 w-[300px] opacity-55 sm:left-[18%] sm:w-[460px] lg:w-[580px]"
      >
        <div className="animate-whale-drift">
          <DistantDeepWhale className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      {/* MID: Luminous reef fish school + deep bioluminescent jellyfish */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="mid"
        className="absolute right-[4%] top-10 w-44 opacity-72 sm:w-64"
      >
        <div className="animate-fish-idle">
          <FishSchool color="#d9f4ec" className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane
        progress={smooth}
        depth="mid"
        className="absolute left-1 top-[44%] hidden w-16 opacity-68 md:block md:left-5 md:w-22"
      >
        <div className="animate-jelly-float-alt" style={{ animationDuration: "8.8s", animationDelay: "1.5s" }}>
          <DelicateJellyfish idSuffix="arc-mid" pulseDuration="6.2s" bioluminescent />
        </div>
      </ParallaxDepthPlane>

      {/* NEAR: Glowing deep-water jellyfish gliding along right margin */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="near"
        className="absolute right-0 top-[30%] w-20 opacity-84 sm:right-5 sm:w-28 lg:w-34"
      >
        <div className="animate-jelly-float" style={{ animationDuration: "7.6s" }}>
          <DelicateJellyfish idSuffix="arc-near" pulseDuration="5.6s" bioluminescent />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
        <BubbleCluster
          light
          items={[
            { left: "7%", top: "28%", size: 8, delay: "0.4s", dur: "7.8s" },
            { left: "13%", top: "68%", size: 10, delay: "2.3s", dur: "8.4s" },
            { left: "91%", top: "40%", size: 8, delay: "1.1s", dur: "7.0s" },
            { left: "86%", top: "74%", size: 6, delay: "3.7s", dur: "6.5s" },
            { left: "52%", top: "52%", size: 6, delay: "4.4s", dur: "7.4s" },
          ]}
        />
      </ParallaxDepthPlane>
    </div>
  );
}
