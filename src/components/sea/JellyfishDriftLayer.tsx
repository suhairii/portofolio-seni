"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

const BUBBLES = [
  { left: "9%", top: "74%", size: 7 },
  { left: "14%", top: "56%", size: 5 },
  { left: "90%", top: "70%", size: 8 },
  { left: "84%", top: "44%", size: 5 },
  { left: "49%", top: "84%", size: 6 },
];

/**
 * Delicate translucent watercolor-style jellyfish marginalia.
 * Smaller poetic scale, fine gossamer tentacles, soft luminous gradients.
 */
function DelicateJellyfish({
  idSuffix,
  className = "",
}: {
  idSuffix: string;
  className?: string;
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
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="46%" stopColor="#88cfc0" stopOpacity="0.52" />
          <stop offset="82%" stopColor="#1b7e70" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#146358" stopOpacity="0.1" />
        </radialGradient>
        <radialGradient id={`jbCore-${idSuffix}`} cx="50%" cy="44%" r="48%">
          <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.38" />
          <stop offset="60%" stopColor="#f3be82" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#88cfc0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`jtSea-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1b7e70" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#52ab9b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#52ab9b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`jtAmber-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.42" />
          <stop offset="65%" stopColor="#e48a3b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#e48a3b" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Fine gossamer tentacles */}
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

      {/* Soft translucent dome */}
      <path
        d="M34 92 C34 44, 62 22, 90 22 C118 22, 146 44, 146 92 C132 102, 118 94, 104 100 C90 106, 76 94, 62 100 C50 104, 40 98, 34 92 Z"
        fill={`url(#jbOuter-${idSuffix})`}
      />
      <ellipse cx="90" cy="64" rx="34" ry="24" fill={`url(#jbCore-${idSuffix})`} />
      <path
        d="M46 80 C50 48, 68 32, 90 32 C112 32, 130 48, 134 80"
        stroke="#ffffff"
        strokeOpacity="0.58"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function JellyfishDriftLayer() {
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

  const mainY = useTransform(smooth, [0, 1], [85, -85]);
  const mainRotate = useTransform(smooth, [0, 0.5, 1], [-6, 2, -4]);
  const mainScale = useTransform(smooth, [0, 0.5, 1], [0.95, 1.03, 0.98]);
  const mainOpacity = useTransform(smooth, [0, 0.18, 0.84, 1], [0.08, 0.82, 0.78, 0.12]);

  const leftY = useTransform(smooth, [0, 1], [110, -65]);
  const leftRotate = useTransform(smooth, [0, 1], [7, -5]);
  const leftOpacity = useTransform(smooth, [0, 0.22, 0.85, 1], [0.06, 0.68, 0.64, 0.1]);

  const bubbleY = useTransform(smooth, [0, 1], [55, -85]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Poetic smaller primary jellyfish tucked cleanly in upper-right margin */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.55 }
            : { y: mainY, rotate: mainRotate, scale: mainScale, opacity: mainOpacity }
        }
        className="absolute right-2 top-4 w-20 will-change-transform sm:right-6 sm:w-28 lg:right-10 lg:w-36"
      >
        <DelicateJellyfish idSuffix="main" className="h-auto w-full" />
      </motion.div>

      {/* Secondary small jellyfish in lower-left open breathing space */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.45 }
            : { y: leftY, rotate: leftRotate, opacity: leftOpacity }
        }
        className="absolute left-1 bottom-6 hidden w-20 will-change-transform sm:block sm:left-5 sm:w-24 lg:w-28"
      >
        <DelicateJellyfish idSuffix="left" className="h-auto w-full" />
      </motion.div>

      {/* Subtle scroll-rising bubbles */}
      {BUBBLES.map((b, i) => (
        <motion.span
          key={i}
          style={
            reduce
              ? { left: b.left, top: b.top, width: b.size, height: b.size }
              : { left: b.left, top: b.top, width: b.size, height: b.size, y: bubbleY }
          }
          className="absolute rounded-full border border-[#177a6b]/22 bg-[#f8fcfa]/55 will-change-transform"
        />
      ))}
    </div>
  );
}
