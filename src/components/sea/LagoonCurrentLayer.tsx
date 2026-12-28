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
  { left: "7%", top: "28%", size: 7, delay: "0.4s", dur: "7.8s" },
  { left: "13%", top: "68%", size: 9, delay: "2.3s", dur: "8.4s" },
  { left: "91%", top: "38%", size: 7, delay: "1.1s", dur: "7.0s" },
  { left: "85%", top: "74%", size: 5, delay: "3.7s", dur: "6.5s" },
  { left: "52%", top: "48%", size: 5, delay: "4.6s", dur: "7.4s" },
];

const FISH_OFFSETS = [
  { x: 24, y: 42, scale: 0.85, opacity: 0.36 },
  { x: 64, y: 26, scale: 0.72, opacity: 0.3 },
  { x: 98, y: 50, scale: 0.94, opacity: 0.4 },
  { x: 140, y: 34, scale: 0.76, opacity: 0.32 },
  { x: 178, y: 54, scale: 0.66, opacity: 0.26 },
  { x: 216, y: 38, scale: 0.88, opacity: 0.36 },
  { x: 258, y: 24, scale: 0.62, opacity: 0.24 },
];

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
  const shoalOpacity = useTransform(smooth, [0, 0.2, 0.84, 1], [0.05, 0.88, 0.8, 0.1]);
  const bubbleScrollY = useTransform(smooth, [0, 1], [44, -76]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Ink-wash fish shoal with BOTH idle swimming glide AND scroll travel */}
      <motion.div
        style={
          reduce
            ? { opacity: 0.38 }
            : { x: shoalX, y: shoalY, opacity: shoalOpacity }
        }
        className="absolute right-[5%] top-8 w-44 will-change-transform sm:w-64"
      >
        <div className="animate-fish-idle">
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
        </div>
      </motion.div>

      {/* Continuously rising idle bubbles + scroll drift */}
      {LAGOON_BUBBLES.map((b, i) => (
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
            className="animate-bubble-idle block rounded-full border border-[#0b3832]/18 bg-[#f8fcfa]/56"
          />
        </motion.div>
      ))}
    </div>
  );
}
