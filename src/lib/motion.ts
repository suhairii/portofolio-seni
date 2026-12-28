export const Z_INDEX = {
  contours: 0,
  backdrop: 1,
  wind: 2,
  content: 10,
  tapBrush: 25,
  navbar: 40,
  progressBar: 50,
  lightbox: 60,
} as const;

// Signature Awwwards silky deceleration curve (fast crisp entrance, long graceful settle)
export const EASE_OCEAN = [0.22, 1, 0.36, 1] as const;

export const SPRING_TIDE = {
  type: "spring" as const,
  stiffness: 150,
  damping: 24,
  mass: 0.85,
};
