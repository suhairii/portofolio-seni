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
  { left: "7%", top: "28%", size: 10 },
  { left: "13%", top: "70%", size: 14 },
  { left: "91%", top: "38%", size: 11 },
  { left: "85%", top: "78%", size: 7 },
  { left: "50%", top: "22%", size: 8 },
  { left: "66%", top: "64%", size: 6 },
];

const FISH_OFFSETS = [
  { x: 24, y: 42, scale: 1.0, opacity: 0.42 },
  { x: 64, y: 26, scale: 0.85, opacity: 0.34 },
  { x: 96, y: 52, scale: 1.12, opacity: 0.48 },
  { x: 138, y: 34, scale: 0.9, opacity: 0.38 },
  { x: 174, y: 58, scale: 0.78, opacity: 0.3 },
  { x: 212, y: 40, scale: 1.04, opacity: 0.44 },
  { x: 256, y: 22, scale: 0.72, opacity: 0.28 },
  { x: 292, y: 48, scale: 0.88, opacity: 0.36 },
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
        d="M68 258 C54 206, 84 156, 62 104 C48 70, 62 34, 76 12 C74 44, 66 72, 78 106 C96 158, 70 208, 80 258 Z"
        fill="#177a6b"
        fillOpacity="0.22"
      />
      <path
        d="M108 258 C122 210, 96 162, 118 114 C132 82, 120 48, 108 26 C112 58, 118 82, 104 116 C86 160, 108 212, 96 258 Z"
        fill="#2b9181"
        fillOpacity="0.18"
      />
      <path
        d="M42 258 C34 218, 52 184, 34 146 C26 128, 32 106, 40 90 C40 112, 38 128, 48 148 C62 182, 46 220, 52 258 Z"
        fill="#177a6b"
        fillOpacity="0.15"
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
    stiffness: 70,
    damping: 25,
    mass: 0.65,
  });

  // Poetic shoal of sea-green fish gliding diagonally on scroll
  const shoalX = useTransform(smooth, [0, 1], ["-22%", "28%"]);
  const shoalY = useTransform(smooth, [0, 1], [60, -70]);
  const shoalOpacity = useTransform(smooth, [0, 0.18, 0.85, 1], [0.05, 0.9, 0.85, 0.1]);

  // Swaying coastal kelp fronds driven by scroll
  const kelpLeftRotate = useTransform(smooth, [0, 0.5, 1], [-6, 5, -4]);
  const kelpRightRotate = useTransform(smooth, [0, 0.5, 1], [6, -5, 4]);
  const kelpY = useTransform(smooth, [0, 1], [40, -16]);
  const bubbleY = useTransform(smooth, [0, 1], [90, -135]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Gliding shoal of minimalist ink-wash fish */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.4 }
            : { x: shoalX, y: shoalY, opacity: shoalOpacity }
        }
        className="absolute right-[6%] top-12 w-72 will-change-transform sm:w-96"
      >
        <svg viewBox="0 0 340 88" fill="none" className="h-auto w-full">
          {FISH_OFFSETS.map((fish, idx) => (
            <g
              key={idx}
              transform={`translate(${fish.x} ${fish.y}) scale(${fish.scale})`}
              opacity={fish.opacity}
            >
              <path
                d="M0 6 C8 0, 20 0, 30 6 C20 12, 8 12, 0 6 Z"
                fill="#177a6b"
              />
              <path d="M0 6 L-9 1 L-7 6 L-9 11 Z" fill="#177a6b" />
            </g>
          ))}
        </svg>
      </motion.div>

      {/* Swaying coastal kelp (bottom-left) */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.65 }
            : { rotate: kelpLeftRotate, y: kelpY }
        }
        className="absolute -bottom-6 -left-6 w-40 origin-bottom will-change-transform sm:w-56"
      >
        <KelpFronds className="h-auto w-full" />
      </motion.div>

      {/* Swaying coastal kelp (bottom-right mirrored) */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.55 }
            : { rotate: kelpRightRotate, y: kelpY }
        }
        className="absolute -bottom-8 -right-4 w-36 origin-bottom -scale-x-100 will-change-transform sm:w-48"
      >
        <KelpFronds className="h-auto w-full" />
      </motion.div>

      {/* Rising bubbles */}
      {LAGOON_BUBBLES.map((b, i) => (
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
          className="absolute rounded-full border border-[#0b3832]/20 bg-[#f7fcfa]/55 will-change-transform"
        />
      ))}
    </div>
  );
}
