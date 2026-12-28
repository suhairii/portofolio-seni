"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

const LAGOON_BUBBLES = [
  { left: "7%", top: "30%", size: 7 },
  { left: "12%", top: "70%", size: 9 },
  { left: "91%", top: "40%", size: 7 },
  { left: "86%", top: "76%", size: 5 },
];

const FISH_OFFSETS = [
  { x: 24, y: 42, scale: 0.85, opacity: 0.34 },
  { x: 64, y: 26, scale: 0.72, opacity: 0.28 },
  { x: 98, y: 50, scale: 0.94, opacity: 0.38 },
  { x: 140, y: 34, scale: 0.76, opacity: 0.3 },
  { x: 178, y: 54, scale: 0.66, opacity: 0.24 },
  { x: 216, y: 38, scale: 0.88, opacity: 0.34 },
  { x: 258, y: 24, scale: 0.62, opacity: 0.22 },
];

function KelpFronds({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M68 258 C56 208, 82 158, 64 106 C52 72, 64 36, 76 16 C74 46, 68 74, 78 108 C94 158, 70 208, 78 258 Z"
        fill="#177a6b"
        fillOpacity="0.16"
      />
      <path
        d="M106 258 C118 212, 96 164, 114 118 C126 86, 116 54, 106 34 C110 64, 114 86, 102 120 C86 162, 106 212, 96 258 Z"
        fill="#2b9181"
        fillOpacity="0.13"
      />
    </svg>
  );
}

export function LagoonCurrentLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 72,
    damping: 26,
    mass: 0.6,
  });

  const shoalX = useTransform(smooth, [0, 1], ["-16%", "22%"]);
  const shoalY = useTransform(smooth, [0, 1], [38, -44]);
  const shoalOpacity = useTransform(smooth, [0, 0.2, 0.84, 1], [0.05, 0.85, 0.78, 0.1]);

  const kelpLeftRotate = useTransform(smooth, [0, 0.5, 1], [-4, 3, -3]);
  const kelpRightRotate = useTransform(smooth, [0, 0.5, 1], [4, -3, 3]);
  const bubbleY = useTransform(smooth, [0, 1], [60, -90]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Delicate gliding ink-wash fish shoal */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.35 }
            : { x: shoalX, y: shoalY, opacity: shoalOpacity }
        }
        className="absolute right-[5%] top-8 w-44 will-change-transform sm:w-64"
      >
        <svg viewBox="0 0 310 82" fill="none" className="h-auto w-full">
          {FISH_OFFSETS.map((fish, idx) => (
            <g
              key={idx}
              transform={`translate(${fish.x} ${fish.y}) scale(${fish.scale})`}
              opacity={fish.opacity}
            >
              <path d="M0 5 C8 0, 20 0, 28 5 C20 10, 8 10, 0 5 Z" fill="#177a6b" />
              <path d="M0 5 L-8 1 L-6 5 L-8 9 Z" fill="#177a6b" />
            </g>
          ))}
        </svg>
      </motion.div>

      {/* Subtle coastal kelp tucked cleanly in lower corners */}
      <motion.div
        style={reduce ? { opacity: 0.5 } : { rotate: kelpLeftRotate }}
        className="absolute -bottom-6 -left-4 w-24 origin-bottom will-change-transform sm:w-36"
      >
        <KelpFronds className="h-auto w-full" />
      </motion.div>

      <motion.div
        style={reduce ? { opacity: 0.4 } : { rotate: kelpRightRotate }}
        className="absolute -bottom-8 -right-4 w-24 origin-bottom -scale-x-100 will-change-transform sm:w-32"
      >
        <KelpFronds className="h-auto w-full" />
      </motion.div>

      {LAGOON_BUBBLES.map((b, i) => (
        <motion.span
          key={i}
          style={
            reduce
              ? { left: b.left, top: b.top, width: b.size, height: b.size }
              : { left: b.left, top: b.top, width: b.size, height: b.size, y: bubbleY }
          }
          className="absolute rounded-full border border-[#0b3832]/16 bg-[#f8fcfa]/50 will-change-transform"
        />
      ))}
    </div>
  );
}
