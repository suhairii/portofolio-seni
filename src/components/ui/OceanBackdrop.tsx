export function OceanBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Warm Horizon Sun disc inspired by top-right of reference board */}
      <div
        className="animate-sun-breathe absolute -top-6 right-[8%] h-24 w-24 rounded-full sm:top-16 sm:right-[11%] sm:h-28 sm:w-28"
        style={{
          background:
            "radial-gradient(circle at 38% 35%, #f4b266 0%, #e58735 72%, rgba(229, 135, 53, 0) 100%)",
          boxShadow: "0 0 80px 24px rgba(229, 135, 53, 0.16)",
        }}
      />

      {/* Soft sunlit ocean-mist current bands (GPU transform only) */}
      <div
        className="animate-ocean-drift absolute top-[18%] -left-[10%] h-[420px] w-[125%] rounded-[100%] opacity-55"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(247, 251, 252, 0.9) 0%, rgba(186, 221, 224, 0.35) 55%, transparent 76%)",
        }}
      />
      <div
        className="animate-ocean-drift-slow absolute top-[54%] -right-[15%] h-[500px] w-[120%] rounded-[100%] opacity-45"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(124, 185, 182, 0.28) 0%, rgba(194, 218, 224, 0.2) 50%, transparent 75%)",
        }}
      />
    </div>
  );
}
