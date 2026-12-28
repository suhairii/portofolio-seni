/**
 * Minimalist bathymetric ocean & coastal island topographic contour lines
 * etched faintly into the bright sea-green washi map backdrop.
 * Pure static SVG, zero animation overhead.
 */
export function SeaMapContours() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.11]"
    >
      <svg
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="h-full w-full"
      >
        {/* Upper-left archipelago bathymetry rings */}
        <g stroke="#0f5c51" strokeWidth="1.1">
          <path d="M-90 140 C40 96, 178 134, 232 238 C286 342, 190 456, 72 478 C-46 500, -140 390, -90 140 Z" />
          <path d="M-120 96 C62 36, 236 92, 304 228 C372 364, 248 518, 86 544 C-76 570, -184 432, -120 96 Z" />
          <path d="M-154 52 C88 -22, 298 48, 378 218 C458 388, 304 580, 100 612" />
          <path d="M-40 198 C44 176, 128 198, 158 264 C188 330, 126 398, 54 410" />
        </g>

        {/* Lower-right sea trench & islet elevation contours */}
        <g stroke="#0f5c51" strokeWidth="1.1">
          <path d="M1040 740 C1080 612, 1228 532, 1368 572 C1508 612, 1564 762, 1492 886 C1420 1010, 1216 1024, 1106 942 C1026 882, 1014 824, 1040 740 Z" />
          <path d="M968 726 C1020 558, 1216 458, 1396 508 C1576 558, 1638 756, 1546 920" />
          <path d="M1116 756 C1148 666, 1252 612, 1346 640 C1440 668, 1478 766, 1428 848 C1378 930, 1244 940, 1168 884" />
          <path d="M1196 772 C1218 716, 1284 686, 1338 704 C1392 722, 1412 782, 1380 828" />
        </g>

        {/* Faint sea-chart rhumb arcs */}
        <g stroke="#14695c" strokeWidth="0.75" strokeDasharray="5 9" opacity="0.7">
          <path d="M180 -40 Q620 420 1280 980" />
          <path d="M-40 620 Q720 460 1500 220" />
        </g>
      </svg>
    </div>
  );
}
