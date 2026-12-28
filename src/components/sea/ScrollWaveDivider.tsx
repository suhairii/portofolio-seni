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
  fromColor: string;
  midColor: string;
  backColor: string;
  toColor: string;
  flip?: boolean;
}

export function ScrollWaveDivider({
  fromColor,
  midColor,
  backColor,
  toColor,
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
    damping: 26,
    mass: 0.5,
  });

  const backX = useTransform(smooth, [0, 1], flip ? ["-8%", "6%"] : ["6%", "-8%"]);
  const midX = useTransform(smooth, [0, 1], flip ? ["7%", "-7%"] : ["-7%", "7%"]);
  const frontX = useTransform(smooth, [0, 1], flip ? ["-5%", "5%"] : ["5%", "-5%"]);
  const crestY = useTransform(smooth, [0, 0.5, 1], [14, -4, 8]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative z-10 -my-px h-24 w-full overflow-hidden sm:h-32"
      style={{ backgroundColor: fromColor }}
    >
      {/* Back translucent crest */}
      <motion.div
        style={reduce ? undefined : { x: backX, y: crestY }}
        className="absolute inset-x-[-14%] bottom-0 h-full will-change-transform"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,78 C220,18 420,126 720,66 C1020,6 1220,114 1440,56 L1440,160 L0,160 Z"
            fill={backColor}
            fillOpacity="0.62"
          />
        </svg>
      </motion.div>

      {/* Mid sea-green rolling swell */}
      <motion.div
        style={reduce ? undefined : { x: midX }}
        className="absolute inset-x-[-14%] bottom-0 h-[92%] will-change-transform"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,96 C260,144 480,32 760,84 C1040,136 1240,42 1440,86 L1440,160 L0,160 Z"
            fill={midColor}
            fillOpacity="0.78"
          />
        </svg>
      </motion.div>

      {/* Front wave seamlessly merging into next section */}
      <motion.div
        style={reduce ? undefined : { x: frontX }}
        className="absolute inset-x-[-14%] bottom-0 h-[82%] will-change-transform"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,108 C280,54 540,142 840,94 C1100,52 1280,122 1440,92 L1440,160 L0,160 Z"
            fill={toColor}
          />
        </svg>
      </motion.div>
    </div>
  );
}
