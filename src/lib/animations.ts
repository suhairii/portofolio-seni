import type { TargetAndTransition, Transition } from "motion/react";
import type { RevealAnimation, SlideAnimation } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";

export type SlidePresetGroup = "book" | "cards" | "editorial";

export interface SlidePresetMeta {
  id: SlideAnimation;
  group: SlidePresetGroup;
  label: string;
  shortDesc: string;
}

export interface RevealPresetMeta {
  id: RevealAnimation;
  label: string;
  shortDesc: string;
}

export const SLIDE_PRESET_GROUPS: Array<{
  id: "all" | SlidePresetGroup;
  label: string;
}> = [
  { id: "all", label: "All (12)" },
  { id: "book", label: "Book & Paper (4)" },
  { id: "cards", label: "Cards & 3D (4)" },
  { id: "editorial", label: "Editorial & Ocean (4)" },
];

export const SLIDE_ANIMATION_PRESETS: SlidePresetMeta[] = [
  // Book & Paper Models (4)
  {
    id: "book-turn",
    group: "book",
    label: "Hardcover Page Flip",
    shortDesc: "Real double-sided 3D cotton paper turn with live drag & cast shadows",
  },
  {
    id: "book-fold",
    group: "book",
    label: "Orihon Accordion Fold",
    shortDesc: "Japanese concertina paper fold unfolding sideways",
  },
  {
    id: "book-sheet",
    group: "book",
    label: "Archival Sheet Lift",
    shortDesc: "Top cotton sheet lifts up and glides off the folio stack",
  },
  {
    id: "folio-spread",
    group: "book",
    label: "Center Folio Unfold",
    shortDesc: "Opens outward symmetrically from the book center crease",
  },

  // Cards & 3D Perspective Models (4)
  {
    id: "cards-depth",
    group: "cards",
    label: "3D Coverflow",
    shortDesc: "Angled 3D lateral perspective glide with depth scale",
  },
  {
    id: "deck-shuffle",
    group: "cards",
    label: "Card Deck Fan",
    shortDesc: "Tilted exhibition card fans out while the next swings in",
  },
  {
    id: "cube-swing",
    group: "cards",
    label: "Gallery Cube Turn",
    shortDesc: "Architectural 3D cube-like swing across vertical gallery walls",
  },
  {
    id: "spring-snap",
    group: "cards",
    label: "Tactile Spring Snap",
    shortDesc: "Crisp physical spring lateral snap with lively bounce",
  },

  // Editorial & Ocean Models (4)
  {
    id: "glide",
    group: "editorial",
    label: "Ocean Glide",
    shortDesc: "Refined, effortless horizontal slide with gentle fade",
  },
  {
    id: "curtain-wipe",
    group: "editorial",
    label: "Archival Curtain Wipe",
    shortDesc: "Directional gallery mask sweep revealing the next plate",
  },
  {
    id: "ink-dissolve",
    group: "editorial",
    label: "Watercolor Ink Blur",
    shortDesc: "Painterly soft-focus optical dissolve with lateral drift",
  },
  {
    id: "ocean-swell",
    group: "editorial",
    label: "Ocean Wave Swell",
    shortDesc: "Buoyant lateral arc riding a gentle coastal wave crest",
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

export function getSlidePresetLabel(id: SlideAnimation): string {
  if (id === "fade-drift") return "Soft Mist Drift";
  return (
    SLIDE_ANIMATION_PRESETS.find((p) => p.id === id)?.label ?? "Ocean Glide"
  );
}

export function getSlideMotionConfig(
  style: SlideAnimation,
  direction: 1 | -1,
  reduce: boolean
): {
  initial: TargetAndTransition | false;
  animate: TargetAndTransition;
  exit: TargetAndTransition | undefined;
  transition: Transition;
  transformOrigin: string;
} {
  if (reduce) {
    return {
      initial: false,
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.15 },
      transformOrigin: "50% 50%",
    };
  }

  switch (style) {
    // 1. BOOK & PAPER MODELS
    case "book-turn":
      // True hinged spine flip: pivots on left edge when turning forward, right edge when going back
      return {
        initial: {
          opacity: 0,
          rotateY: direction > 0 ? 78 : -78,
          scale: 0.96,
          x: direction * 18,
        },
        animate: {
          opacity: 1,
          rotateY: 0,
          scale: 1,
          x: 0,
        },
        exit: {
          opacity: 0,
          rotateY: direction > 0 ? -74 : 74,
          scale: 0.96,
          x: direction * -16,
        },
        transition: { duration: 0.56, ease: EASE_OCEAN },
        transformOrigin: direction > 0 ? "0% 50%" : "100% 50%",
      };

    case "book-fold":
      return {
        initial: {
          opacity: 0,
          rotateY: direction * 52,
          scaleX: 0.72,
          skewY: direction * 2.5,
        },
        animate: {
          opacity: 1,
          rotateY: 0,
          scaleX: 1,
          skewY: 0,
        },
        exit: {
          opacity: 0,
          rotateY: direction * -52,
          scaleX: 0.72,
          skewY: direction * -2.5,
        },
        transition: { duration: 0.54, ease: EASE_OCEAN },
        transformOrigin: direction > 0 ? "100% 50%" : "0% 50%",
      };

    case "book-sheet":
      return {
        initial: {
          opacity: 0,
          y: 26,
          scale: 0.93,
          rotateZ: direction * 1.8,
        },
        animate: {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateZ: 0,
        },
        exit: {
          opacity: 0,
          x: direction * -110,
          y: -22,
          rotateZ: direction * -4.5,
          scale: 0.96,
        },
        transition: { duration: 0.52, ease: EASE_OCEAN },
        transformOrigin: "50% 60%",
      };

    case "folio-spread":
      return {
        initial: {
          opacity: 0.2,
          scaleX: 0.88,
          clipPath: "inset(0% 50% 0% 50%)",
        },
        animate: {
          opacity: 1,
          scaleX: 1,
          clipPath: "inset(0% 0% 0% 0%)",
        },
        exit: {
          opacity: 0.15,
          scaleX: 0.9,
          clipPath: "inset(0% 50% 0% 50%)",
        },
        transition: { duration: 0.5, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
      };

    // 2. CARDS & 3D PERSPECTIVE MODELS
    case "cards-depth":
      return {
        initial: {
          opacity: 0,
          x: direction * 105,
          rotateY: direction * -28,
          scale: 0.88,
        },
        animate: {
          opacity: 1,
          x: 0,
          rotateY: 0,
          scale: 1,
        },
        exit: {
          opacity: 0,
          x: direction * -95,
          rotateY: direction * 26,
          scale: 0.88,
        },
        transition: { duration: 0.52, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
      };

    case "deck-shuffle":
      return {
        initial: {
          opacity: 0,
          x: direction * 96,
          y: 22,
          rotateZ: direction * 6.5,
          scale: 0.92,
        },
        animate: {
          opacity: 1,
          x: 0,
          y: 0,
          rotateZ: 0,
          scale: 1,
        },
        exit: {
          opacity: 0,
          x: direction * -96,
          y: 20,
          rotateZ: direction * -6.5,
          scale: 0.92,
        },
        transition: { type: "spring", stiffness: 210, damping: 24, mass: 0.85 },
        transformOrigin: "50% 90%",
      };

    case "cube-swing":
      return {
        initial: {
          opacity: 0,
          rotateY: direction * 64,
          x: direction * 68,
          scale: 0.86,
        },
        animate: {
          opacity: 1,
          rotateY: 0,
          x: 0,
          scale: 1,
        },
        exit: {
          opacity: 0,
          rotateY: direction * -64,
          x: direction * -68,
          scale: 0.86,
        },
        transition: { duration: 0.56, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
      };

    case "spring-snap":
      return {
        initial: { opacity: 0, x: direction * 104, scale: 0.96 },
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: { opacity: 0, x: direction * -86, scale: 0.96 },
        transition: { type: "spring", stiffness: 280, damping: 24, mass: 0.78 },
        transformOrigin: "50% 50%",
      };

    // 3. EDITORIAL & OCEAN MODELS
    case "curtain-wipe":
      return {
        initial: {
          opacity: 0.3,
          scale: 1.04,
          clipPath:
            direction > 0
              ? "inset(0% 0% 0% 100%)"
              : "inset(0% 100% 0% 0%)",
        },
        animate: {
          opacity: 1,
          scale: 1,
          clipPath: "inset(0% 0% 0% 0%)",
        },
        exit: {
          opacity: 0.2,
          scale: 0.98,
          clipPath:
            direction > 0
              ? "inset(0% 100% 0% 0%)"
              : "inset(0% 0% 0% 100%)",
        },
        transition: { duration: 0.52, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
      };

    case "ink-dissolve":
      return {
        initial: {
          opacity: 0,
          x: direction * 36,
          scale: 1.03,
          filter: "blur(9px)",
        },
        animate: {
          opacity: 1,
          x: 0,
          scale: 1,
          filter: "blur(0px)",
        },
        exit: {
          opacity: 0,
          x: direction * -32,
          scale: 0.98,
          filter: "blur(8px)",
        },
        transition: { duration: 0.5, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
      };

    case "ocean-swell":
      return {
        initial: {
          opacity: 0,
          x: direction * 86,
          y: 26,
          rotateZ: direction * 2.4,
        },
        animate: {
          opacity: 1,
          x: 0,
          y: 0,
          rotateZ: 0,
        },
        exit: {
          opacity: 0,
          x: direction * -86,
          y: -16,
          rotateZ: direction * -2.2,
        },
        transition: { duration: 0.56, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
      };

    case "fade-drift":
      return {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -12 },
        transition: { duration: 0.45, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
      };

    case "glide":
    default:
      return {
        initial: { opacity: 0, x: direction * 62 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: direction * -62 },
        transition: { duration: 0.44, ease: EASE_OCEAN },
        transformOrigin: "50% 50%",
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
