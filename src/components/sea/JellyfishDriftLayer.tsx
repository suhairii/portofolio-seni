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
  { left: "10%", top: "76%", size: 10 },
  { left: "16%", top: "58%", size: 6 },
  { left: "88%", top: "74%", size: 12 },
  { left: "82%", top: "48%", size: 7 },
  { left: "48%", top: "82%", size: 8 },
  { left: "28%", top: "24%", size: 6 },
];

function TranslucentJellyfish({
  idSuffix,
  className = "",
}: {
  idSuffix: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient
          id={`bellOuter-${idSuffix}`}
          cx="50%"
          cy="32%"
          r="64%"
        >
          <stop offset="0%" stopColor="#f7fcfa" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#77c4b4" stopOpacity="0.62" />
          <stop offset="85%" stopColor="#1b7e70" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#146358" stopOpacity="0.18" />
        </radialGradient>
        <radialGradient
          id={`bellCore-${idSuffix}`}
          cx="50%"
          cy="45%"
          r="50%"
        >
          <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.46" />
          <stop offset="55%" stopColor="#f2b878" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#77c4b4" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`tentacleGrad-${idSuffix}`}
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#1b7e70" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#4da595" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#4da595" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id={`amberTentacle-${idSuffix}`}
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#e48a3b" stopOpacity="0.55" />
          <stop offset="60%" stopColor="#e48a3b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#e48a3b" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Flowing gossamer tentacles */}
      <path
        d="M72 118 C64 162, 82 204, 66 266"
        stroke={`url(#tentacleGrad-${idSuffix})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M90 122 C96 170, 74 220, 92 294"
        stroke={`url(#amberTentacle-${idSuffix})`}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M110 124 C104 176, 124 232, 108 308"
        stroke={`url(#tentacleGrad-${idSuffix})`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M128 122 C138 172, 118 224, 134 290"
        stroke={`url(#amberTentacle-${idSuffix})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M148 118 C158 164, 138 206, 152 260"
        stroke={`url(#tentacleGrad-${idSuffix})`}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Frilled inner oral ribbons */}
      <path
        d="M84 118 C92 146, 100 132, 106 164 C112 184, 102 206, 110 230"
        stroke={`url(#tentacleGrad-${idSuffix})`}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M134 118 C126 146, 118 134, 114 168 C108 190, 120 208, 114 236"
        stroke={`url(#amberTentacle-${idSuffix})`}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.38"
      />

      {/* Translucent outer jellyfish dome */}
      <path
        d="M36 112 C36 52, 72 24, 110 24 C148 24, 184 52, 184 112 C166 124, 146 114, 128 122 C110 130, 92 114, 74 122 C58 128, 44 120, 36 112 Z"
        fill={`url(#bellOuter-${idSuffix})`}
      />

      {/* Warm sunlit inner core glow */}
      <ellipse
        cx="110"
        cy="78"
        rx="44"
        ry="32"
        fill={`url(#bellCore-${idSuffix})`}
      />

      {/* Delicate specular dome rim */}
      <path
        d="M52 98 C56 58, 82 36, 110 36 C138 36, 164 58, 168 98"
        stroke="#f7fcfa"
        strokeOpacity="0.62"
        strokeWidth="1.6"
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
    stiffness: 72,
    damping: 22,
    mass: 0.65,
  });

  // Main jellyfish rises & pulses smoothly ONLY when section is scrolled
  const mainY = useTransform(smooth, [0, 1], [150, -135]);
  const mainX = useTransform(smooth, [0, 0.5, 1], [24, -14, 18]);
  const mainRotate = useTransform(smooth, [0, 0.5, 1], [-11, 4, -7]);
  const mainScaleX = useTransform(smooth, [0, 0.35, 0.68, 1], [0.96, 1.05, 0.95, 1.03]);
  const mainScaleY = useTransform(smooth, [0, 0.35, 0.68, 1], [1.04, 0.95, 1.05, 0.97]);
  const mainOpacity = useTransform(smooth, [0, 0.16, 0.86, 1], [0.1, 0.92, 0.88, 0.15]);

  // Second smaller jellyfish drifting upward on left side
  const leftY = useTransform(smooth, [0, 1], [190, -100]);
  const leftX = useTransform(smooth, [0, 0.5, 1], [-22, 18, -10]);
  const leftRotate = useTransform(smooth, [0, 1], [12, -9]);
  const leftOpacity = useTransform(smooth, [0, 0.2, 0.86, 1], [0.08, 0.78, 0.75, 0.12]);

  // Third distant small jellyfish in deep background
  const farY = useTransform(smooth, [0, 1], [105, -75]);
  const farRotate = useTransform(smooth, [0, 1], [-6, 8]);

  const bubbleY = useTransform(smooth, [0, 1], [85, -130]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Primary ascending jellyfish (right sea margin) */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.65 }
            : {
                y: mainY,
                x: mainX,
                rotate: mainRotate,
                scaleX: mainScaleX,
                scaleY: mainScaleY,
                opacity: mainOpacity,
              }
        }
        className="absolute right-0 top-6 w-36 will-change-transform sm:right-6 sm:w-52 lg:right-10 lg:w-60"
      >
        <TranslucentJellyfish idSuffix="main" className="h-auto w-full" />
      </motion.div>

      {/* Secondary jellyfish (left lower sea margin) */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.52 }
            : {
                y: leftY,
                x: leftX,
                rotate: leftRotate,
                opacity: leftOpacity,
              }
        }
        className="absolute -left-4 bottom-8 w-28 will-change-transform sm:left-4 sm:w-40 lg:w-44"
      >
        <TranslucentJellyfish idSuffix="left" className="h-auto w-full" />
      </motion.div>

      {/* Distant tiny translucent jellyfish */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.35 }
            : { y: farY, rotate: farRotate, opacity: 0.48 }
        }
        className="absolute left-[44%] top-12 w-20 will-change-transform sm:w-24"
      >
        <TranslucentJellyfish idSuffix="far" className="h-auto w-full" />
      </motion.div>

      {/* Scroll-triggered rising sea bubbles */}
      {BUBBLES.map((b, i) => (
        <motion.span
          key={i}
          style={
            reduce
              ? { left: b.left, top: b.top, width: b.size, height: b.size }
              : {
                  left: b.left,
                  top: b.top,
                  width: b.size,
                  height: b.size,
                  y: bubbleY,
                }
          }
          className="absolute rounded-full border border-[#177a6b]/28 bg-[#f7fcfa]/60 will-change-transform"
        />
      ))}
    </div>
  );
}
