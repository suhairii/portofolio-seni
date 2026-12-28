export const Z_INDEX = {
  oceanCanvas: 0,
  content: 10,
  navbar: 40,
  lightbox: 50,
  grainOverlay: 60,
} as const;

export const EASE_OCEAN = [0.16, 1, 0.3, 1] as const;

export const SPRING_TIDE = {
  type: "spring" as const,
  stiffness: 140,
  damping: 22,
  mass: 0.9,
};

export const SPRING_MAGNETIC = {
  stiffness: 180,
  damping: 20,
  mass: 0.6,
};
