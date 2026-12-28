"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

interface ScrollWaveDividerProps {
  backColor: string;
  midColor: string;
  frontColor: string;
  flip?: boolean;
}

/**
 * Slim, silky translucent sea-green wave ribbons scrubbed gently on scroll.
 * Zero hard white gaps or clunky vertical seams on desktop or mobile.
 */
export function ScrollWaveDivider({
  backColor,
  midColor,
  frontColor,
  flip = false,
}: ScrollWaveDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.5,
  });

  const backX = useTransform(smooth, [0, 1], flip ? ["-6%", "5%"] : ["5%", "-6%"]);
  const midX = useTransform(smooth, [0, 1], flip ? ["5%", "-5%"] : ["-5%", "5%"]);
  const frontX = useTransform(smooth, [0, 1], flip ? ["-4%", "4%"] : ["4%", "-4%"]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-10 -my-6 h-16 w-full overflow-hidden sm:-my-8 sm:h-20"
    >
      {/* Soft back swell */}
      <motion.div
        style={reduce ? undefined : { x: backX }}
        className="absolute inset-x-[-10%] inset-y-0 will-change-transform"
      >
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0,58 C240,20 480,92 760,52 C1040,12 1240,84 1440,48 C1250,96 1020,40 740,76 C450,112 220,46 0,82 Z"
            fill={backColor}
            fillOpacity="0.34"
          />
        </svg>
      </motion.div>

      {/* Mid translucent celadon ribbon */}
      <motion.div
        style={reduce ? undefined : { x: midX }}
        className="absolute inset-x-[-10%] inset-y-0 will-change-transform"
      >
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0,70 C260,104 490,26 760,64 C1040,102 1240,34 1440,66 C1220,60 1010,112 750,82 C470,48 250,112 0,86 Z"
            fill={midColor}
            fillOpacity="0.4"
          />
        </svg>
      </motion.div>

      {/* Delicate ink & white foam crest lines */}
      <motion.div
        style={reduce ? undefined : { x: frontX }}
        className="absolute inset-x-[-10%] inset-y-0 will-change-transform"
      >
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0,74 C280,38 540,98 840,66 C1100,36 1280,86 1440,64"
            stroke={frontColor}
            strokeOpacity="0.28"
            strokeWidth="1.8"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M0,82 C300,48 560,104 860,74 C1110,46 1290,92 1440,72"
            stroke="#f8fcfa"
            strokeOpacity="0.52"
            strokeWidth="1.4"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}
