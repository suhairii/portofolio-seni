"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

export type JellyfishZone = "hero" | "spreads" | "edition" | "archive";

const EDITION_BUBBLES = [
  { left: "8%", top: "76%", size: 7, delay: "0s", dur: "7.2s" },
  { left: "14%", top: "54%", size: 5, delay: "2.1s", dur: "6.4s" },
  { left: "91%", top: "68%", size: 8, delay: "1.2s", dur: "8.1s" },
  { left: "84%", top: "38%", size: 5, delay: "3.5s", dur: "6.8s" },
  { left: "48%", top: "84%", size: 6, delay: "4.4s", dur: "7.6s" },
  { left: "68%", top: "24%", size: 4, delay: "0.8s", dur: "6.2s" },
];

/**
 * Translucent watercolor-styled jellyfish with dual pure-CSS GPU idle life:
 * rhythmic bell propulsion pulse + trailing gossamer tentacle sway.
 */
export function DelicateJellyfish({
  idSuffix,
  className = "",
  pulseDuration = "5.6s",
  pulseDelay = "0s",
}: {
  idSuffix: string;
  className?: string;
  pulseDuration?: string;
  pulseDelay?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient id={`jbOuter-${idSuffix}`} cx="50%" cy="30%" r="66%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="46%" stopColor="#88cfc0" stopOpacity="0.54" />
          <stop offset="82%" stopColor="#1b7e70" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#146358" stopOpacity="0.1" />
        </radialGradient>
        <radialGradient id={`jbCore-${idSuffix}`} cx="50%" cy="44%" r="48%">
          <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.4" />
          <stop offset="60%" stopColor="#f3be82" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#88cfc0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`jtSea-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1b7e70" stopOpacity="0.44" />
          <stop offset="60%" stopColor="#52ab9b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#52ab9b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`jtAmber-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.44" />
          <stop offset="65%" stopColor="#e48a3b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#e48a3b" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Flowing gossamer tentacles swaying slightly behind bell pulse */}
      <g
        className="animate-jelly-tentacles"
        style={{ animationDuration: pulseDuration, animationDelay: pulseDelay }}
      >
        <path
          d="M62 98 C56 134, 70 168, 58 218"
          stroke={`url(#jtSea-${idSuffix})`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M76 100 C82 140, 64 182, 78 242"
          stroke={`url(#jtAmber-${idSuffix})`}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M90 102 C86 144, 102 190, 88 252"
          stroke={`url(#jtSea-${idSuffix})`}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M104 100 C112 140, 96 184, 110 238"
          stroke={`url(#jtAmber-${idSuffix})`}
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path
          d="M118 98 C126 134, 112 168, 122 212"
          stroke={`url(#jtSea-${idSuffix})`}
          strokeWidth="1.1"
          strokeLinecap="round"
        />
      </g>

      {/* Rhythmic translucent bell */}
      <g
        className="animate-jelly-bell"
        style={{ animationDuration: pulseDuration, animationDelay: pulseDelay }}
      >
        <path
          d="M34 92 C34 44, 62 22, 90 22 C118 22, 146 44, 146 92 C132 102, 118 94, 104 100 C90 106, 76 94, 62 100 C50 104, 40 98, 34 92 Z"
          fill={`url(#jbOuter-${idSuffix})`}
        />
        <ellipse cx="90" cy="64" rx="34" ry="24" fill={`url(#jbCore-${idSuffix})`} />
        <path
          d="M46 80 C50 48, 68 32, 90 32 C112 32, 130 48, 134 80"
          stroke="#ffffff"
          strokeOpacity="0.6"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

interface JellyfishDriftLayerProps {
  zone?: JellyfishZone;
}

/**
 * Multi-depth jellyfish layer combining continuous pure-CSS GPU idle swimming
 * WITH smooth scroll parallax across all ocean sections.
 */
export function JellyfishDriftLayer({ zone = "edition" }: JellyfishDriftLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 26,
    mass: 0.6,
  });

  const mainY = useTransform(smooth, [0, 1], [75, -80]);
  const altY = useTransform(smooth, [0, 1], [105, -60]);
  const farY = useTransform(smooth, [0, 1], [55, -50]);
  const bubbleScrollY = useTransform(smooth, [0, 1], [36, -60]);

  if (zone === "hero") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Single tiny dreamy jellyfish drifting calmly along lower-right Hero margin */}
        <motion.div
          style={reduce ? { opacity: 0.45 } : { y: farY }}
          className="absolute right-2 bottom-10 w-16 opacity-60 will-change-transform sm:right-6 sm:w-20 lg:right-10 lg:w-24"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "8.2s" }}>
            <DelicateJellyfish idSuffix="hero-1" pulseDuration="6.2s" />
          </div>
        </motion.div>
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
        {/* Graceful upper-right & lower-left jellyfish accompanying the panoramic spreads */}
        <motion.div
          style={reduce ? { opacity: 0.52 } : { y: mainY }}
          className="absolute right-1 top-6 w-16 opacity-65 will-change-transform sm:right-6 sm:w-24 lg:right-10 lg:w-28"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "7.6s" }}>
            <DelicateJellyfish idSuffix="spreads-1" pulseDuration="5.8s" pulseDelay="0.6s" />
          </div>
        </motion.div>

        <motion.div
          style={reduce ? { opacity: 0.42 } : { y: altY }}
          className="absolute left-1 bottom-12 hidden w-16 opacity-55 will-change-transform sm:block sm:left-5 sm:w-20"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "9.2s", animationDelay: "1.4s" }}>
            <DelicateJellyfish idSuffix="spreads-2" pulseDuration="6.6s" pulseDelay="1.2s" />
          </div>
        </motion.div>
      </div>
    );
  }

  if (zone === "archive") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Quiet deep-lagoon jellyfish floating gracefully along margins */}
        <motion.div
          style={reduce ? { opacity: 0.5 } : { y: mainY }}
          className="absolute right-1 top-[34%] w-16 opacity-65 will-change-transform sm:right-6 sm:w-24 lg:w-28"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "8.4s" }}>
            <DelicateJellyfish idSuffix="archive-1" pulseDuration="6.0s" pulseDelay="0.8s" />
          </div>
        </motion.div>

        <motion.div
          style={reduce ? { opacity: 0.4 } : { y: altY }}
          className="absolute left-1 top-[58%] hidden w-16 opacity-52 will-change-transform md:block md:left-6 md:w-20"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "9.6s", animationDelay: "2s" }}>
            <DelicateJellyfish idSuffix="archive-2" pulseDuration="6.8s" pulseDelay="1.8s" />
          </div>
        </motion.div>
      </div>
    );
  }

  // zone === "edition" (The signature Jellyfish Sanctuary: 4 staggered jellyfish + idle bubbles)
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* 1. Primary graceful jellyfish (upper-right margin) */}
      <motion.div
        style={reduce ? { opacity: 0.65 } : { y: mainY }}
        className="absolute right-1 top-3 w-20 opacity-82 will-change-transform sm:right-6 sm:w-28 lg:right-10 lg:w-36"
      >
        <div className="animate-jelly-float" style={{ animationDuration: "7.2s" }}>
          <DelicateJellyfish idSuffix="ed-main" pulseDuration="5.4s" />
        </div>
      </motion.div>

      {/* 2. Companion smaller jellyfish trailing near top-right */}
      <motion.div
        style={reduce ? { opacity: 0.48 } : { y: farY }}
        className="absolute right-20 top-16 w-12 opacity-62 will-change-transform sm:right-36 sm:top-10 sm:w-16 lg:right-48 lg:w-20"
      >
        <div className="animate-jelly-float-alt" style={{ animationDuration: "8.8s", animationDelay: "1.1s" }}>
          <DelicateJellyfish idSuffix="ed-twin" pulseDuration="6.4s" pulseDelay="1.3s" />
        </div>
      </motion.div>

      {/* 3. Medium jellyfish ascending on lower-left open sea space */}
      <motion.div
        style={reduce ? { opacity: 0.55 } : { y: altY }}
        className="absolute left-1 bottom-6 w-16 opacity-72 will-change-transform sm:left-5 sm:w-24 lg:w-28"
      >
        <div className="animate-jelly-float-alt" style={{ animationDuration: "7.9s", animationDelay: "0.7s" }}>
          <DelicateJellyfish idSuffix="ed-left" pulseDuration="5.9s" pulseDelay="0.9s" />
        </div>
      </motion.div>

      {/* 4. Distant soft translucent silhouette near mid-center sky */}
      <motion.div
        style={reduce ? { opacity: 0.35 } : { y: farY }}
        className="absolute left-[42%] top-8 hidden w-14 opacity-46 will-change-transform sm:block sm:w-16"
      >
        <div className="animate-jelly-float" style={{ animationDuration: "9.8s", animationDelay: "2.3s" }}>
          <DelicateJellyfish idSuffix="ed-far" pulseDuration="7.0s" pulseDelay="2.0s" />
        </div>
      </motion.div>

      {/* Continuously rising idle bubbles + scroll lift */}
      {EDITION_BUBBLES.map((b, i) => (
        <motion.div
          key={i}
          style={
            reduce
              ? { left: b.left, top: b.top }
              : { left: b.left, top: b.top, y: bubbleScrollY }
          }
          className="absolute will-change-transform"
        >
          <span
            style={{
              width: b.size,
              height: b.size,
              animationDuration: b.dur,
              animationDelay: b.delay,
            }}
            className="animate-bubble-idle block rounded-full border border-[#177a6b]/26 bg-[#f8fcfa]/62"
          />
        </motion.div>
      ))}
    </div>
  );
}
