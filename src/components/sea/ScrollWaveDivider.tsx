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
 * Pure soft-fade translucent sea-green wave swells between underwater sections
 * (zero harsh white lines or crisp stroke outlines).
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
        className="absolute inset-x-[-12%] inset-y-0 will-change-transform"
      >
        <div className="animate-wave-idle-a h-full w-full">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0,58 C240,20 480,92 760,52 C1040,12 1240,84 1440,48 C1250,96 1020,40 740,76 C450,112 220,46 0,82 Z"
              fill={backColor}
              fillOpacity="0.28"
            />
          </svg>
        </div>
      </motion.div>

      {/* Mid translucent celadon swell */}
      <motion.div
        style={reduce ? undefined : { x: midX }}
        className="absolute inset-x-[-12%] inset-y-0 will-change-transform"
      >
        <div className="animate-wave-idle-b h-full w-full">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0,70 C260,104 490,26 760,64 C1040,102 1240,34 1440,66 C1220,60 1010,112 750,82 C470,48 250,112 0,86 Z"
              fill={midColor}
              fillOpacity="0.32"
            />
          </svg>
        </div>
      </motion.div>

      {/* Front soft-fade whisper current (no hard strokes) */}
      <motion.div
        style={reduce ? undefined : { x: frontX }}
        className="absolute inset-x-[-12%] inset-y-0 will-change-transform"
      >
        <div
          className="animate-wave-idle-a h-full w-full"
          style={{ animationDuration: "13s", animationDelay: "1.8s" }}
        >
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0,74 C280,44 540,96 840,68 C1100,42 1280,86 1440,66 C1270,98 1090,60 830,84 C530,108 270,62 0,90 Z"
              fill={frontColor}
              fillOpacity="0.16"
            />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}
