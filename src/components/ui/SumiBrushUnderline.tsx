interface SumiBrushUnderlineProps {
  active?: boolean;
  color?: string;
  className?: string;
}

/**
 * Ghost of Tsushima menu-style tapered Sumi-e brush underline.
 * Slashes cleanly from left to right via clip-path on hover or active state.
 */
export function SumiBrushUnderline({
  active = false,
  color = "#e48a3b",
  className = "",
}: SumiBrushUnderlineProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -bottom-1.5 left-0 right-0 block h-[7px] transition-[clip-path,opacity] duration-300 ease-out ${
        active
          ? "opacity-100 [clip-path:inset(0_0%_0_0)]"
          : "opacity-0 [clip-path:inset(0_100%_0_0)] group-hover:opacity-95 group-hover:[clip-path:inset(0_0%_0_0)]"
      } ${className}`}
    >
      <svg
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        fill="none"
        className="h-full w-full"
      >
        <path
          d="M2 7.5 C24 3.5, 58 4, 88 5.2 C102 5.8, 112 6.8, 119 6.2 C106 8.8, 80 8.5, 48 9.2 C24 9.7, 9 9.5, 2 7.5 Z"
          fill={color}
        />
      </svg>
    </span>
  );
}
