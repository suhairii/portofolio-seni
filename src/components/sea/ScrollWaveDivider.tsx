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
 * Translucent scroll-triggered layered sea-green wave ribbons.
 * Floats seamlessly over the continuous Chinese ink-wash scroll canvas
 * with zero hard section borders or opacity seams.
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
    stiffness: 85,
    damping: 25,
    mass: 0.55,
  });

  const backX = useTransform(smooth, [0, 1], flip ? ["-9%", "7%"] : ["7%", "-9%"]);
  const midX = useTransform(smooth, [0, 1], flip ? ["8%", "-8%"] : ["-8%", "8%"]);
  const frontX = useTransform(smooth, [0, 1], flip ? ["-6%", "6%"] : ["6%", "-6%"]);
  const crestY = useTransform(smooth, [0, 0.5, 1], [16, -6, 10]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none relative z-20 -my-12 h-28 w-full overflow-hidden sm:-my-14 sm:h-36"
    >
      {/* Back wide ink-wash swell ribbon */}
      <motion.div
        style={reduce ? undefined : { x: backX, y: crestY }}
        className="absolute inset-x-[-14%] inset-y-0 will-change-transform"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,78 C240,18 460,126 760,64 C1040,6 1240,114 1440,56 C1260,132 1020,54 740,104 C440,156 220,62 0,114 Z"
            fill={backColor}
            fillOpacity="0.46"
          />
        </svg>
      </motion.div>

      {/* Mid sea-green silk wave ribbon */}
      <motion.div
        style={reduce ? undefined : { x: midX }}
        className="absolute inset-x-[-14%] inset-y-0 will-change-transform"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,96 C260,144 480,32 760,84 C1040,136 1240,42 1440,86 C1220,76 1010,156 750,112 C470,66 250,158 0,122 Z"
            fill={midColor}
            fillOpacity="0.56"
          />
        </svg>
      </motion.div>

      {/* Front fine ink-crest brushstroke line */}
      <motion.div
        style={reduce ? undefined : { x: frontX }}
        className="absolute inset-x-[-14%] inset-y-0 will-change-transform"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,106 C280,52 540,138 840,90 C1100,48 1280,118 1440,88"
            stroke={frontColor}
            strokeOpacity="0.38"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M0,116 C300,66 560,146 860,102 C1110,64 1290,126 1440,100"
            stroke="#f7fcfa"
            strokeOpacity="0.55"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}
