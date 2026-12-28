/**
 * Delicate bathymetric ocean & coastal island topographic contours.
 * Ultra-subtle 8% opacity so artworks remain unmistakably primary.
 */
export function SeaMapContours() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.08]"
    >
      <svg
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        className="h-full w-full"
      >
        <g stroke="#0f5c51" strokeWidth="1">
          <path d="M-90 140 C40 96, 178 134, 232 238 C286 342, 190 456, 72 478 C-46 500, -140 390, -90 140 Z" />
          <path d="M-120 96 C62 36, 236 92, 304 228 C372 364, 248 518, 86 544 C-76 570, -184 432, -120 96 Z" />
          <path d="M-40 198 C44 176, 128 198, 158 264 C188 330, 126 398, 54 410" />
          <path d="M1040 740 C1080 612, 1228 532, 1368 572 C1508 612, 1564 762, 1492 886 C1420 1010, 1216 1024, 1106 942" />
          <path d="M1116 756 C1148 666, 1252 612, 1346 640 C1440 668, 1478 766, 1428 848" />
        </g>
      </svg>
    </div>
  );
}
