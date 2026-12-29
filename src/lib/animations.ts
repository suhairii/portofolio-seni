import type { TargetAndTransition, Transition } from "motion/react";
import type { RevealAnimation, SlideAnimation } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";

export interface SlidePresetMeta {
  id: SlideAnimation;
  label: string;
  shortDesc: string;
}

export interface RevealPresetMeta {
  id: RevealAnimation;
  label: string;
  shortDesc: string;
}

export const SLIDE_ANIMATION_PRESETS: SlidePresetMeta[] = [
  {
    id: "glide",
    label: "Ocean Glide",
    shortDesc: "Smooth lateral drift with soft fade",
  },
  {
    id: "cards-depth",
    label: "Depth Cards",
    shortDesc: "Layered scale & horizontal float",
  },
  {
    id: "book-turn",
    label: "Folio Page Turn",
    shortDesc: "Editorial perspective unfold like cotton pages",
  },
  {
    id: "curtain-wipe",
    label: "Archival Curtain",
    shortDesc: "Lateral gallery mask wipe reveal",
  },
  {
    id: "fade-drift",
    label: "Soft Mist Drift",
    shortDesc: "Calm vertical float & mist crossfade",
  },
  {
    id: "spring-snap",
    label: "Tactile Spring",
    shortDesc: "Crisp physical spring lateral snap",
  },
];

export const REVEAL_ANIMATION_PRESETS: RevealPresetMeta[] = [
  {
    id: "curtain",
    label: "Archival Curtain",
    shortDesc: "Signature museum veil + subtle counter-zoom",
  },
  {
    id: "slide-up",
    label: "Tide Rise",
    shortDesc: "Clean upward float on scroll",
  },
  {
    id: "slide-side",
    label: "Current Drift",
    shortDesc: "Gentle lateral slide-in across the current",
  },
  {
    id: "zoom-soft",
    label: "Depth Focus",
    shortDesc: "Soft scale bloom into clarity",
  },
  {
    id: "none",
    label: "Instant Calm",
    shortDesc: "Immediate display with minimal motion",
  },
];

export function getSlideMotionConfig(
  style: SlideAnimation,
  direction: 1 | -1,
  reduce: boolean
): {
  initial: TargetAndTransition | false;
  animate: TargetAndTransition;
  exit: TargetAndTransition | undefined;
  transition: Transition;
} {
  if (reduce) {
    return {
      initial: false,
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.15 },
    };
  }

  switch (style) {
    case "cards-depth":
      return {
        initial: { opacity: 0, x: direction * 76, scale: 0.94 },
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: { opacity: 0, x: direction * -64, scale: 0.96 },
        transition: { duration: 0.48, ease: EASE_OCEAN },
      };

    case "book-turn":
      return {
        initial: {
          opacity: 0,
          x: direction * 34,
          scaleX: 0.92,
          rotateY: direction * 12,
        },
        animate: {
          opacity: 1,
          x: 0,
          scaleX: 1,
          rotateY: 0,
        },
        exit: {
          opacity: 0,
          x: direction * -28,
          scaleX: 0.93,
          rotateY: direction * -10,
        },
        transition: { duration: 0.52, ease: EASE_OCEAN },
      };

    case "curtain-wipe":
      return {
        initial: {
          opacity: 0.35,
          clipPath:
            direction > 0
              ? "inset(0% 0% 0% 100%)"
              : "inset(0% 100% 0% 0%)",
        },
        animate: {
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
        },
        exit: {
          opacity: 0.2,
          clipPath:
            direction > 0
              ? "inset(0% 100% 0% 0%)"
              : "inset(0% 0% 0% 100%)",
        },
        transition: { duration: 0.5, ease: EASE_OCEAN },
      };

    case "fade-drift":
      return {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -12 },
        transition: { duration: 0.45, ease: EASE_OCEAN },
      };

    case "spring-snap":
      return {
        initial: { opacity: 0, x: direction * 84 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: direction * -72 },
        transition: { type: "spring", stiffness: 260, damping: 26, mass: 0.8 },
      };

    case "glide":
    default:
      return {
        initial: { opacity: 0, x: direction * 52 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: direction * -52 },
        transition: { duration: 0.42, ease: EASE_OCEAN },
      };
  }
}

export function getRevealMotionProps(
  style: RevealAnimation,
  index: number,
  reduce: boolean
): {
  initial: TargetAndTransition | false;
  whileInView: TargetAndTransition;
  counterZoom: boolean;
  duration: number;
} {
  if (reduce || style === "none") {
    return {
      initial: false,
      whileInView: { opacity: 1, x: 0, y: 0, scale: 1 },
      counterZoom: false,
      duration: 0.2,
    };
  }

  switch (style) {
    case "slide-up":
      return {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        counterZoom: false,
        duration: 0.72,
      };
    case "slide-side":
      return {
        initial: { opacity: 0, x: index % 2 === 0 ? -34 : 34 },
        whileInView: { opacity: 1, x: 0 },
        counterZoom: false,
        duration: 0.78,
      };
    case "zoom-soft":
      return {
        initial: { opacity: 0, scale: 0.93 },
        whileInView: { opacity: 1, scale: 1 },
        counterZoom: false,
        duration: 0.76,
      };
    case "curtain":
    default:
      return {
        initial: {
          opacity: 0,
          y: 20,
          clipPath: "inset(8% 0% 0% 0%)",
        },
        whileInView: {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
        },
        counterZoom: true,
        duration: 0.9,
      };
  }
}
