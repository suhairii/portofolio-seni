"use client";

export type FloraZone = "hero" | "spreads" | "edition" | "archive" | "footer";

/**
 * Branching staghorn coral silhouette in translucent sea-green & soft amber tips.
 */
function BranchingCoral({
  idSuffix,
  className = "",
}: {
  idSuffix: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 220 200" fill="none" className={className}>
      <defs>
        <linearGradient id={`coralG-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#146a5d" stopOpacity="0.34" />
          <stop offset="68%" stopColor="#3c9b8b" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#e48a3b" stopOpacity="0.36" />
        </linearGradient>
      </defs>
      <path
        d="M110 198 C108 164, 100 138, 86 112 C74 90, 56 76, 40 62 C34 56, 38 48, 46 54 C60 64, 74 78, 86 96 C82 74, 80 54, 72 34 C68 25, 78 21, 82 30 C90 48, 96 72, 102 98 C108 72, 118 46, 128 22 C132 13, 142 18, 138 27 C130 46, 122 68, 118 92 C134 78, 154 64, 174 52 C182 47, 188 55, 180 61 C160 75, 140 90, 124 114 C136 112, 152 108, 166 100 C174 96, 178 104, 170 110 C152 122, 132 128, 118 142 C116 160, 118 180, 120 198 Z"
        fill={`url(#coralG-${idSuffix})`}
      />
      {/* Smaller secondary coral sprig */}
      <path
        d="M66 198 C64 176, 54 158, 40 142 C34 136, 40 129, 46 135 C56 145, 64 156, 70 170 C74 152, 78 134, 84 118 C88 110, 96 114, 92 122 C84 142, 80 168, 80 198 Z"
        fill={`url(#coralG-${idSuffix})`}
        opacity="0.72"
      />
    </svg>
  );
}

/**
 * Delicate lacy Sea Fan (Gorgonian) swaying organically in underwater current.
 */
function LaceSeaFan({
  idSuffix,
  className = "",
}: {
  idSuffix: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 200 220" fill="none" className={className}>
      <defs>
        <linearGradient id={`fanG-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#126155" stopOpacity="0.32" />
          <stop offset="62%" stopColor="#46a394" stopOpacity="0.26" />
          <stop offset="100%" stopColor="#8ed3c5" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <g
        stroke={`url(#fanG-${idSuffix})`}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M100 216 C100 176, 98 140, 100 92 C101 66, 104 42, 100 20" strokeWidth="3.4" />
        <path d="M100 172 C82 146, 56 122, 34 88" strokeWidth="2.4" />
        <path d="M100 164 C118 138, 144 116, 168 82" strokeWidth="2.4" />
        <path d="M99 138 C76 112, 58 84, 54 46" strokeWidth="2.1" />
        <path d="M101 132 C124 106, 144 80, 148 42" strokeWidth="2.1" />
        <path d="M99 102 C82 78, 76 52, 82 24" strokeWidth="1.7" />
        <path d="M101 98 C118 76, 126 52, 122 24" strokeWidth="1.7" />
        {/* Fine gorgonian side twigs */}
        <path d="M68 134 C54 130, 42 122, 26 116" strokeWidth="1.4" />
        <path d="M52 110 C42 98, 36 82, 36 66" strokeWidth="1.3" />
        <path d="M132 128 C148 124, 162 116, 176 108" strokeWidth="1.4" />
        <path d="M148 104 C158 92, 166 76, 166 60" strokeWidth="1.3" />
        <path d="M74 96 C64 84, 62 70, 68 56" strokeWidth="1.2" />
        <path d="M126 92 C136 80, 138 66, 132 52" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/**
 * Soft Sea Anemone pulsing gently atop a smooth reef stone.
 */
function SeaAnemone({
  idSuffix,
  className = "",
}: {
  idSuffix: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 180 140" fill="none" className={className}>
      <defs>
        <linearGradient id={`anemG-${idSuffix}`} x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#167466" stopOpacity="0.34" />
          <stop offset="72%" stopColor="#66beb0" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#e48a3b" stopOpacity="0.46" />
        </linearGradient>
      </defs>
      {/* Reef stone cushion */}
      <path
        d="M26 138 C34 114, 62 104, 90 104 C118 104, 146 114, 154 138 Z"
        fill="#156b5e"
        fillOpacity="0.16"
      />
      {/* Breathing anemone tentacles */}
      <g
        className="animate-anemone-crown"
        stroke={`url(#anemG-${idSuffix})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      >
        <path d="M56 112 C40 94, 30 74, 24 52" />
        <path d="M66 108 C54 84, 52 60, 48 34" />
        <path d="M78 106 C74 78, 72 52, 74 24" />
        <path d="M90 106 C92 78, 90 50, 94 20" />
        <path d="M102 106 C108 80, 110 54, 114 28" />
        <path d="M114 108 C126 84, 132 62, 138 38" />
        <path d="M124 112 C140 94, 150 76, 158 56" />
      </g>
    </svg>
  );
}

/**
 * Slender undulating Kelp & Seagrass blades (tall underwater ribbons).
 */
function KelpMeadow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 190 270" fill="none" className={className}>
      <path
        d="M52 268 C40 218, 66 168, 48 114 C36 78, 48 40, 60 18 C58 48, 52 78, 62 114 C78 166, 54 218, 62 268 Z"
        fill="#177a6b"
        fillOpacity="0.2"
      />
      <path
        d="M94 268 C108 220, 84 170, 102 120 C116 86, 106 50, 94 28 C98 58, 102 86, 90 122 C74 168, 94 220, 84 268 Z"
        fill="#2b9181"
        fillOpacity="0.18"
      />
      <path
        d="M132 268 C122 228, 144 190, 128 148 C120 126, 128 102, 138 84 C136 108, 132 126, 140 150 C154 190, 136 228, 142 268 Z"
        fill="#14695c"
        fillOpacity="0.16"
      />
      {/* Fine seagrass blades */}
      <path
        d="M28 268 C22 232, 32 200, 18 166"
        stroke="#177a6b"
        strokeOpacity="0.22"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M158 268 C166 234, 156 202, 170 170"
        stroke="#2b9181"
        strokeOpacity="0.2"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface SeaFloraLayerProps {
  zone: FloraZone;
}

/**
 * Rich, lightweight pure-CSS GPU animated underwater coral & plant ambience.
 * Tucked gracefully along bottom seabed & quiet side margins so artworks stay
 * unobstructed on both Desktop (1440px) and Mobile (390px).
 */
export function SeaFloraLayer({ zone }: SeaFloraLayerProps) {
  if (zone === "hero") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-52 overflow-hidden sm:h-64"
      >
        {/* Soft coastal seagrass tufts emerging quietly along hero shoreline */}
        <div className="animate-flora-gentle absolute -bottom-4 -left-4 w-28 opacity-75 sm:left-2 sm:w-36">
          <KelpMeadow className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute -bottom-5 right-1 w-24 opacity-65 sm:right-6 sm:w-32"
          style={{ animationDelay: "1.4s" }}
        >
          <LaceSeaFan idSuffix="hero-fan" className="h-auto w-full" />
        </div>
      </div>
    );
  }

  if (zone === "spreads") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-56 overflow-hidden sm:h-64"
      >
        <div
          className="animate-coral-breathe absolute -bottom-4 -left-3 w-32 opacity-80 sm:left-4 sm:w-44"
          style={{ animationDelay: "0.8s" }}
        >
          <BranchingCoral idSuffix="sp-left" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-gentle absolute -bottom-5 left-24 hidden w-24 opacity-65 md:block"
          style={{ animationDelay: "2.1s" }}
        >
          <SeaAnemone idSuffix="sp-anem" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute -bottom-4 -right-3 w-28 opacity-75 sm:right-5 sm:w-40"
          style={{ animationDelay: "1.6s" }}
        >
          <KelpMeadow className="h-auto w-full -scale-x-100" />
        </div>
      </div>
    );
  }

  if (zone === "edition") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-60 overflow-hidden sm:h-72"
      >
        {/* Reef coral & sea fan garden flanking bottom of Printed Folio sanctuary */}
        <div
          className="animate-flora-deep absolute -bottom-4 -left-4 w-28 opacity-80 sm:left-2 sm:w-40"
          style={{ animationDelay: "0.4s" }}
        >
          <LaceSeaFan idSuffix="ed-fan" className="h-auto w-full" />
        </div>
        <div
          className="animate-coral-breathe absolute -bottom-3 left-[22%] hidden w-28 opacity-72 lg:block"
          style={{ animationDelay: "1.9s" }}
        >
          <SeaAnemone idSuffix="ed-anem" className="h-auto w-full" />
        </div>
        <div
          className="animate-coral-breathe absolute -bottom-4 -right-3 w-36 opacity-82 sm:right-4 sm:w-48"
          style={{ animationDelay: "1.1s" }}
        >
          <BranchingCoral idSuffix="ed-coral" className="h-auto w-full -scale-x-100" />
        </div>
        <div
          className="animate-flora-gentle absolute -bottom-5 right-32 hidden w-28 opacity-65 sm:block sm:right-40"
          style={{ animationDelay: "2.6s" }}
        >
          <KelpMeadow className="h-auto w-full" />
        </div>
      </div>
    );
  }

  if (zone === "archive") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-64 overflow-hidden sm:h-80"
      >
        {/* Full lush lagoon coral reef meadow across Archive seabed */}
        <div className="animate-flora-gentle absolute -bottom-5 -left-4 w-28 opacity-85 sm:left-2 sm:w-40">
          <KelpMeadow className="h-auto w-full" />
        </div>
        <div
          className="animate-coral-breathe absolute -bottom-3 left-16 w-32 opacity-80 sm:left-28 sm:w-44"
          style={{ animationDelay: "1.2s" }}
        >
          <BranchingCoral idSuffix="arc-coral-l" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-gentle absolute -bottom-2 left-[44%] hidden w-28 opacity-75 md:block"
          style={{ animationDelay: "2.4s" }}
        >
          <SeaAnemone idSuffix="arc-anem-mid" className="h-auto w-full" />
        </div>
        <div
          className="animate-flora-deep absolute -bottom-4 right-20 hidden w-32 opacity-75 sm:block sm:right-32 sm:w-40"
          style={{ animationDelay: "0.7s" }}
        >
          <LaceSeaFan idSuffix="arc-fan-r" className="h-auto w-full" />
        </div>
        <div
          className="animate-coral-breathe absolute -bottom-4 -right-4 w-32 opacity-82 sm:right-2 sm:w-44"
          style={{ animationDelay: "1.8s" }}
        >
          <BranchingCoral idSuffix="arc-coral-r" className="h-auto w-full -scale-x-100" />
        </div>
      </div>
    );
  }

  // zone === "footer"
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 overflow-hidden opacity-60"
    >
      <div className="animate-flora-gentle absolute -bottom-4 left-4 w-20 sm:left-10 sm:w-24">
        <SeaAnemone idSuffix="ft-anem" className="h-auto w-full" />
      </div>
      <div
        className="animate-flora-deep absolute -bottom-6 right-6 w-20 sm:right-12 sm:w-24"
        style={{ animationDelay: "1.3s" }}
      >
        <LaceSeaFan idSuffix="ft-fan" className="h-auto w-full" />
      </div>
    </div>
  );
}
