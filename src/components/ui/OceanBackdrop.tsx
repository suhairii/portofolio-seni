export function OceanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      {/* Subtle warm Amber Horizon Sun disc inspired by top-right of reference board */}
      <div
        className="animate-sun-breathe absolute top-14 right-[6%] h-16 w-16 rounded-full sm:top-16 sm:right-[10%] sm:h-24 sm:w-24"
        style={{
          background:
            "radial-gradient(circle at 38% 35%, #f5be79 0%, #e48a3b 70%, rgba(228, 138, 59, 0) 100%)",
          boxShadow: "0 0 70px 18px rgba(228, 138, 59, 0.14)",
        }}
      />
    </div>
  );
}
