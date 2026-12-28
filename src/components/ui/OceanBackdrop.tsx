export function OceanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Warm Amber Horizon Sun disc inspired by top-right of reference board */}
      <div
        className="animate-sun-breathe absolute top-14 right-[8%] h-24 w-24 rounded-full sm:top-16 sm:right-[11%] sm:h-28 sm:w-28"
        style={{
          background:
            "radial-gradient(circle at 38% 35%, #f5b96f 0%, #e48a3b 72%, rgba(228, 138, 59, 0) 100%)",
          boxShadow: "0 0 85px 24px rgba(228, 138, 59, 0.16)",
        }}
      />
    </div>
  );
}
