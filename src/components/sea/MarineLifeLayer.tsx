"use client";

import { memo, useRef } from "react";
import { useScroll, useSpring } from "motion/react";
import { ParallaxDepthPlane } from "@/components/sea/ParallaxDepthPlane";

export type MarineZone = "hero" | "spreads" | "edition" | "archive";

/**
 * Translucent watercolor-styled jellyfish with rhythmic bell pulse & tentacle sway.
 */
function DelicateJellyfish({
  idSuffix,
  className = "",
  pulseDuration = "5.6s",
  pulseDelay = "0s",
  bioluminescent = false,
}: {
  idSuffix: string;
  className?: string;
  pulseDuration?: string;
  pulseDelay?: string;
  bioluminescent?: boolean;
}) {
  return (
    <svg viewBox="0 0 180 260" fill="none" className={className}>
      <defs>
        <radialGradient id={`jbO-${idSuffix}`} cx="50%" cy="30%" r="66%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={bioluminescent ? "0.95" : "0.88"} />
          <stop
            offset="46%"
            stopColor={bioluminescent ? "#8ee4f4" : "#6cc4dc"}
            stopOpacity={bioluminescent ? "0.68" : "0.54"}
          />
          <stop
            offset="82%"
            stopColor={bioluminescent ? "#2f9bc0" : "#156892"}
            stopOpacity={bioluminescent ? "0.46" : "0.36"}
          />
          <stop offset="100%" stopColor="#0f4e74" stopOpacity="0.08" />
        </radialGradient>
        <radialGradient id={`jbC-${idSuffix}`} cx="50%" cy="44%" r="48%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#f7be72" : "#e48a3b"}
            stopOpacity={bioluminescent ? "0.62" : "0.38"}
          />
          <stop offset="60%" stopColor="#f3be82" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#72cce0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`jtS-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#8ee4f4" : "#166f94"}
            stopOpacity={bioluminescent ? "0.6" : "0.42"}
          />
          <stop offset="65%" stopColor="#4eb6cc" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#4eb6cc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`jtA-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#f7be72" : "#e48a3b"}
            stopOpacity={bioluminescent ? "0.6" : "0.4"}
          />
          <stop offset="65%" stopColor="#e48a3b" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#e48a3b" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g
        className="animate-jelly-tentacles"
        style={{ animationDuration: pulseDuration, animationDelay: pulseDelay }}
      >
        <path d="M62 98 C56 134, 70 168, 58 218" stroke={`url(#jtS-${idSuffix})`} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M76 100 C82 140, 64 182, 78 242" stroke={`url(#jtA-${idSuffix})`} strokeWidth="1.1" strokeLinecap="round" />
        <path d="M90 102 C86 144, 102 190, 88 252" stroke={`url(#jtS-${idSuffix})`} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M104 100 C112 140, 96 184, 110 238" stroke={`url(#jtA-${idSuffix})`} strokeWidth="1" strokeLinecap="round" />
        <path d="M118 98 C126 134, 112 168, 122 212" stroke={`url(#jtS-${idSuffix})`} strokeWidth="1.1" strokeLinecap="round" />
      </g>

      <g
        className="animate-jelly-bell"
        style={{ animationDuration: pulseDuration, animationDelay: pulseDelay }}
      >
        <path
          d="M34 92 C34 44, 62 22, 90 22 C118 22, 146 44, 146 92 C132 102, 118 94, 104 100 C90 106, 76 94, 62 100 C50 104, 40 98, 34 92 Z"
          fill={`url(#jbO-${idSuffix})`}
        />
        <ellipse cx="90" cy="64" rx="34" ry="24" fill={`url(#jbC-${idSuffix})`} />
        <path
          d="M46 80 C50 48, 68 32, 90 32 C112 32, 130 48, 134 80"
          stroke="#ffffff"
          strokeOpacity={bioluminescent ? "0.78" : "0.58"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Layered Watercolor Sea Turtle with hexagonal scute mosaic and warm amber-jade bloom.
 */
function WatercolorSeaTurtle({
  idSuffix,
  flip = false,
  twilight = false,
  className = "",
}: {
  idSuffix: string;
  flip?: boolean;
  twilight?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 165"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <radialGradient id={`wtShell-${idSuffix}`} cx="44%" cy="38%" r="62%">
          <stop offset="0%" stopColor={twilight ? "#b8ecfa" : "#f7ebd2"} stopOpacity="0.88" />
          <stop offset="38%" stopColor={twilight ? "#4cb4d2" : "#44a6c2"} stopOpacity="0.76" />
          <stop offset="76%" stopColor={twilight ? "#196694" : "#145d88"} stopOpacity="0.7" />
          <stop offset="100%" stopColor="#0c3c5e" stopOpacity="0.5" />
        </radialGradient>
        <radialGradient id={`wtAmber-${idSuffix}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor={twilight ? "#f8c77e" : "#e7994b"} stopOpacity="0.56" />
          <stop offset="68%" stopColor="#f2bf7c" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#48a8c0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`wtFlipper-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={twilight ? "#76d4ec" : "#4aaac4"} stopOpacity="0.68" />
          <stop offset="55%" stopColor={twilight ? "#2278a4" : "#186b94"} stopOpacity="0.58" />
          <stop offset="100%" stopColor="#0e4569" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`wtHead-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={twilight ? "#1e729c" : "#16648c"} stopOpacity="0.72" />
          <stop offset="65%" stopColor={twilight ? "#6ccce4" : "#52b2ca"} stopOpacity="0.64" />
          <stop offset="100%" stopColor="#cfeefa" stopOpacity="0.52" />
        </linearGradient>
      </defs>

      <path
        d="M58 70 C38 56, 22 54, 17 62 C24 72, 42 78, 60 80 Z"
        fill={`url(#wtFlipper-${idSuffix})`}
        opacity="0.78"
      />
      <path
        d="M58 94 C38 108, 22 110, 17 102 C24 92, 42 86, 60 84 Z"
        fill={`url(#wtFlipper-${idSuffix})`}
        opacity="0.78"
      />

      <g className="animate-turtle-flipper">
        <path
          d="M124 62 C132 30, 152 10, 170 14 C178 18, 168 44, 146 70 Z"
          fill={`url(#wtFlipper-${idSuffix})`}
        />
        <path
          d="M134 52 C142 34, 154 22, 166 19"
          stroke="#ffffff"
          strokeOpacity="0.52"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="152" cy="34" r="2.6" fill="#f3c582" fillOpacity="0.52" />
        <circle cx="144" cy="46" r="2.1" fill="#eaf8f4" fillOpacity="0.48" />
      </g>

      <g className="animate-turtle-flipper" style={{ animationDelay: "0.38s" }}>
        <path
          d="M118 102 C126 134, 146 152, 164 148 C172 144, 162 120, 140 94 Z"
          fill={`url(#wtFlipper-${idSuffix})`}
          opacity="0.88"
        />
        <circle cx="146" cy="128" r="2.3" fill="#f3c582" fillOpacity="0.44" />
      </g>

      <path
        d="M158 72 C178 66, 200 71, 206 82 C200 93, 178 98, 158 92 Z"
        fill={`url(#wtHead-${idSuffix})`}
      />
      <path
        d="M168 75 C182 71, 195 74, 202 80"
        stroke="#ffffff"
        strokeOpacity="0.56"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="192" cy="79" r="3" fill="#092c27" fillOpacity="0.84" />
      <circle cx="193" cy="78" r="1" fill="#ffffff" fillOpacity="0.95" />

      <path
        d="M52 82 C58 50, 98 42, 138 52 C156 56, 168 68, 168 82 C168 96, 156 108, 138 112 C98 122, 58 114, 52 82 Z"
        fill={`url(#wtShell-${idSuffix})`}
      />
      <ellipse cx="112" cy="82" rx="44" ry="26" fill={`url(#wtAmber-${idSuffix})`} />

      <g
        stroke={twilight ? "#e8fcf6" : "#fff9eb"}
        strokeOpacity={twilight ? "0.6" : "0.66"}
        strokeWidth="1.1"
        strokeLinejoin="round"
      >
        <polygon points="74,82 86,73 102,73 110,82 102,91 86,91" fill="#e9a152" fillOpacity="0.22" />
        <polygon points="110,82 120,72 138,73 146,82 138,91 120,92" fill="#e9a152" fillOpacity="0.26" />
        <path d="M86 73 L92 58 L114 55 L120 72" fill="#15628a" fillOpacity="0.2" />
        <path d="M120 72 L134 57 L152 63 L146 82" fill="#15628a" fillOpacity="0.16" />
        <path d="M86 91 L92 106 L114 109 L120 92" fill="#15628a" fillOpacity="0.2" />
        <path d="M120 92 L134 107 L152 101 L146 82" fill="#15628a" fillOpacity="0.16" />
      </g>

      <path
        d="M64 72 C76 54, 112 48, 146 58"
        stroke="#ffffff"
        strokeOpacity="0.72"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Layered Watercolor Fish Shoal.
 */
function WatercolorFishShoal({
  idSuffix,
  luminous = false,
  flip = false,
  className = "",
}: {
  idSuffix: string;
  luminous?: boolean;
  flip?: boolean;
  className?: string;
}) {
  const fish = [
    { x: 18, y: 40, s: 0.92, o: 0.85 },
    { x: 64, y: 20, s: 0.76, o: 0.72 },
    { x: 102, y: 48, s: 0.98, o: 0.9 },
    { x: 150, y: 28, s: 0.82, o: 0.78 },
    { x: 196, y: 52, s: 0.72, o: 0.68 },
    { x: 242, y: 32, s: 0.86, o: 0.8 },
  ];

  return (
    <svg
      viewBox="0 0 300 84"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`shBody-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={luminous ? "#8ce4f6" : "#1c759e"} stopOpacity="0.44" />
          <stop offset="55%" stopColor={luminous ? "#e2f8ff" : "#56bad0"} stopOpacity="0.8" />
          <stop offset="100%" stopColor={luminous ? "#ffffff" : "#125c86"} stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={`shAccent-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={luminous ? "#f8c87e" : "#eb9754"} stopOpacity="0.68" />
          <stop offset="100%" stopColor={luminous ? "#8ee4f4" : "#4cb4c8"} stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {fish.map((f, idx) => (
        <g
          key={idx}
          transform={`translate(${f.x} ${f.y}) scale(${f.s})`}
          opacity={f.o}
        >
          <path d="M0 7 L-11 1 C-8 5, -8 9, -11 13 Z" fill={`url(#shAccent-${idSuffix})`} />
          <path d="M0 7 C9 0, 23 0, 34 7 C23 14, 9 14, 0 7 Z" fill={`url(#shBody-${idSuffix})`} />
          <path d="M7 5 C15 2, 23 2, 30 6" stroke="#ffffff" strokeOpacity="0.62" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Layered Watercolor Manta Ray.
 */
function WatercolorMantaRay({
  idSuffix,
  flip = false,
  className = "",
}: {
  idSuffix: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 300 165"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <radialGradient id={`wmWing-${idSuffix}`} cx="38%" cy="50%" r="64%">
          <stop offset="0%" stopColor="#82ddf2" stopOpacity="0.78" />
          <stop offset="42%" stopColor="#1e7ba8" stopOpacity="0.68" />
          <stop offset="82%" stopColor="#0d4870" stopOpacity="0.56" />
          <stop offset="100%" stopColor="#09314f" stopOpacity="0.24" />
        </radialGradient>
        <linearGradient id={`wmShoulder-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="60%" stopColor="#a6e6f6" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#5ec4da" stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d="M174 82 C214 86, 250 94, 290 106"
        stroke="#6ccae0"
        strokeOpacity="0.56"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      <g className="animate-manta-wing">
        <path
          d="M32 82 C48 70, 62 72, 78 60 C100 42, 122 12, 154 8 C148 38, 162 60, 184 82 C162 104, 148 126, 154 156 C122 152, 100 122, 78 104 C62 92, 48 94, 32 82 Z"
          fill={`url(#wmWing-${idSuffix})`}
        />
        <path d="M40 75 L18 66 L35 80 Z" fill={`url(#wmWing-${idSuffix})`} />
        <path d="M40 89 L18 98 L35 84 Z" fill={`url(#wmWing-${idSuffix})`} />
        <path
          d="M68 72 C88 54, 114 36, 138 26 C128 46, 116 62, 92 74 Z"
          fill={`url(#wmShoulder-${idSuffix})`}
        />
        <path
          d="M68 92 C88 110, 114 128, 138 138 C128 118, 116 102, 92 90 Z"
          fill={`url(#wmShoulder-${idSuffix})`}
        />
        <path
          d="M52 73 C84 56, 116 26, 150 12"
          stroke="#e8fbf6"
          strokeOpacity="0.58"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Layered Watercolor Deep Whale.
 */
function WatercolorDeepWhale({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 540 205" fill="none" className={className}>
      <defs>
        <linearGradient id="deepWhaleBody" x1="0%" y1="30%" x2="100%" y2="70%">
          <stop offset="0%" stopColor="#082842" stopOpacity="0.18" />
          <stop offset="38%" stopColor="#0c3c61" stopOpacity="0.52" />
          <stop offset="76%" stopColor="#17618c" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#4db0cc" stopOpacity="0.36" />
        </linearGradient>
        <linearGradient id="deepWhaleBelly" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#68c6dc" stopOpacity="0.12" />
          <stop offset="50%" stopColor="#b0e4f4" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#e8f9ff" stopOpacity="0.24" />
        </linearGradient>
      </defs>

      <path
        d="M58 112 C32 98, 14 78, 8 62 C26 68, 44 78, 60 92 C64 76, 76 56, 88 48 C84 66, 80 82, 78 96 C128 96, 188 78, 272 58 C342 42, 422 44, 476 64 C504 75, 520 90, 516 104 C510 118, 480 128, 430 130 C372 132, 322 126, 276 120 C254 142, 228 166, 202 182 C206 160, 216 136, 232 118 C168 116, 112 122, 58 112 Z"
        fill="url(#deepWhaleBody)"
      />
      <path
        d="M310 122 C376 128, 452 124, 504 108 C472 114, 396 116, 324 112 Z"
        fill="url(#deepWhaleBelly)"
      />
      <g stroke="#d5f5ec" strokeOpacity="0.32" strokeWidth="1.2" strokeLinecap="round">
        <path d="M354 116 C404 120, 456 116, 496 105" />
        <path d="M368 121 C414 124, 460 120, 492 111" />
      </g>
      <path
        d="M174 82 C246 64, 356 44, 464 64"
        stroke="#c5f3e7"
        strokeOpacity="0.46"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Quiet Watercolor Seahorse for subtle margin accents.
 */
function WatercolorSeahorse({
  idSuffix,
  flip = false,
  bioluminescent = false,
  className = "",
}: {
  idSuffix: string;
  flip?: boolean;
  bioluminescent?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 90 155"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`wshBody-${idSuffix}`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={bioluminescent ? "#f9cf89" : "#f0a960"} stopOpacity="0.72" />
          <stop offset="48%" stopColor={bioluminescent ? "#7edcf0" : "#44acc8"} stopOpacity="0.74" />
          <stop offset="100%" stopColor={bioluminescent ? "#1f7aa8" : "#125b84"} stopOpacity="0.58" />
        </linearGradient>
      </defs>
      <g className="animate-fin-flutter" style={{ transformOrigin: "34px 72px" }}>
        <path
          d="M34 58 C18 54, 10 64, 12 74 C14 82, 24 84, 34 80 Z"
          fill={bioluminescent ? "#f8c97d" : "#f2af6a"}
          fillOpacity="0.5"
        />
      </g>
      <path
        d="M44 18 C52 12, 60 16, 62 24 C66 25, 76 26, 80 30 C76 34, 66 34, 58 34 C56 42, 62 52, 62 66 C62 82, 48 94, 48 112 C48 124, 58 130, 64 124 C68 120, 66 112, 60 112 C56 112, 55 117, 58 119 C60 120, 62 118, 60 116 C64 114, 72 120, 68 130 C64 140, 48 142, 40 130 C32 118, 34 100, 38 86 C32 72, 30 56, 36 42 C34 32, 36 22, 44 18 Z"
        fill={`url(#wshBody-${idSuffix})`}
      />
      <circle cx="53.6" cy="26" r="1.6" fill="#092c27" fillOpacity="0.82" />
    </svg>
  );
}

function BubbleCluster({
  items,
  light = false,
}: {
  items: Array<{ left: string; top: string; size: number; delay: string; dur: string }>;
  light?: boolean;
}) {
  return (
    <>
      {items.map((b, i) => (
        <span
          key={i}
          style={{
            left: b.left,
            top: b.top,
            width: b.size,
            height: b.size,
            animationDuration: b.dur,
            animationDelay: b.delay,
          }}
          className={`animate-bubble-idle absolute block rounded-full border ${
            light
              ? "border-[#e2f5fc]/44 bg-[#ffffff]/20"
              : "border-[#126288]/24 bg-[#f4fafe]/52"
          }`}
        />
      ))}
    </>
  );
}

interface MarineLifeLayerProps {
  zone: MarineZone;
}

/**
 * V29 Ocean Blue Watercolor Marine Life (Memoized + Tasteful +2 Margin Boost per Zone):
 * - Memoized so book hover events never re-render marine life.
 * - Balanced 5 / 5 / 4 watercolor fauna tucked cleanly along left & right margins
 *   (center stays 100% uncluttered around the books & artworks).
 */
export const MarineLifeLayer = memo(function MarineLifeLayer({
  zone,
}: MarineLifeLayerProps) {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 74,
    damping: 26,
    mass: 0.6,
  });

  if (zone === "hero") {
    return null;
  }

  // SHALLOW SUNLIT WATERS (Traditional Arts - 5 serene margin creatures)
  if (zone === "spreads") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Left upper margin: Watercolor Sea Turtle */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={1}
          className="absolute -left-2 top-14 w-30 opacity-74 sm:left-4 sm:w-42 lg:w-48"
        >
          <div className="animate-turtle-glide">
            <WatercolorSeaTurtle idSuffix="sp-turtle" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* Left lower margin (+1 V29): Gentle drifting watercolor fish shoal */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={1}
          className="absolute left-1 bottom-20 w-28 opacity-48 sm:left-5 sm:w-38 lg:w-44"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "11.5s", animationDelay: "1.4s" }}>
            <WatercolorFishShoal idSuffix="sp-shoal-l" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* Right upper margin: Serene Delicate Jellyfish */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          driftDir={-1}
          className="absolute right-0 top-14 w-16 opacity-74 sm:right-5 sm:w-24 lg:right-8 lg:w-28"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "7.8s" }}>
            <DelicateJellyfish idSuffix="sp-jelly-r" pulseDuration="5.8s" />
          </div>
        </ParallaxDepthPlane>

        {/* Right mid margin (+1 V29): Smaller translucent drifting jellyfish */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={-1}
          className="absolute right-2 top-[54%] hidden w-12 opacity-54 sm:block sm:right-6 sm:w-16 lg:right-10 lg:w-18"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "9.2s", animationDelay: "2.2s" }}>
            <DelicateJellyfish idSuffix="sp-jelly-r2" pulseDuration="6.4s" pulseDelay="1.2s" />
          </div>
        </ParallaxDepthPlane>

        {/* Subtle distant fish shoal near lower-right margin */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={-1}
          className="absolute right-2 bottom-16 hidden w-32 opacity-46 sm:block sm:right-6 sm:w-40"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "10s" }}>
            <WatercolorFishShoal idSuffix="sp-shoal-r" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
          <BubbleCluster
            items={[
              { left: "6%", top: "62%", size: 7, delay: "0.8s", dur: "7.4s" },
              { left: "93%", top: "48%", size: 8, delay: "2.2s", dur: "8.0s" },
              { left: "90%", top: "78%", size: 5, delay: "3.4s", dur: "6.8s" },
              { left: "10%", top: "36%", size: 5, delay: "1.6s", dur: "7.1s" },
            ]}
          />
        </ParallaxDepthPlane>
      </div>
    );
  }

  // TWILIGHT PELAGIC OCEAN BLUE WATERS (Digital Arts - 5 serene margin creatures)
  if (zone === "edition") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Left upper margin (+1 V29): Twilight Ocean Sea Turtle gliding calmly */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={1}
          className="absolute -left-2 top-8 hidden w-24 opacity-52 sm:block sm:left-4 sm:w-32 lg:w-36"
        >
          <div className="animate-turtle-glide" style={{ animationDuration: "12s", animationDelay: "1.5s" }}>
            <WatercolorSeaTurtle idSuffix="ed-turtle-l" twilight className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* Left mid margin: Gliding Watercolor Manta Ray */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={1}
          className="absolute -left-5 top-[34%] w-36 opacity-68 sm:left-2 sm:w-48 lg:w-56"
        >
          <div className="animate-manta-glide" style={{ animationDuration: "15s" }}>
            <WatercolorMantaRay idSuffix="ed-manta-l" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* Right upper margin: Luminous Bioluminescent Jellyfish */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          driftDir={-1}
          className="absolute right-0 top-10 w-20 opacity-80 sm:right-5 sm:w-28 lg:right-8 lg:w-32"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "7.4s" }}>
            <DelicateJellyfish idSuffix="ed-jelly-r" pulseDuration="5.4s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        {/* Right lower margin (+1 V29): Luminous ocean fish shoal */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={-1}
          className="absolute right-1 bottom-20 w-30 opacity-54 sm:right-6 sm:w-40 lg:w-44"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "11s", animationDelay: "0.9s" }}>
            <WatercolorFishShoal idSuffix="ed-shoal-r" luminous flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* Subtle seahorse tucked quietly near lower-left margin */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={1}
          className="absolute left-3 bottom-16 hidden w-11 opacity-54 sm:block sm:left-7 sm:w-14"
        >
          <div className="animate-seahorse-bob">
            <WatercolorSeahorse idSuffix="ed-sh-l" bioluminescent className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
          <BubbleCluster
            light
            items={[
              { left: "6%", top: "48%", size: 7, delay: "0.6s", dur: "7.6s" },
              { left: "93%", top: "64%", size: 8, delay: "1.9s", dur: "8.2s" },
              { left: "89%", top: "30%", size: 5, delay: "3.1s", dur: "6.9s" },
              { left: "9%", top: "76%", size: 6, delay: "1.3s", dur: "7.5s" },
            ]}
          />
        </ParallaxDepthPlane>
      </div>
    );
  }

  // DEEP BATHYPELAGIC OCEAN BLUE ZONE (Above Seabed Coral Reef - 4 serene deep-sea presences)
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <ParallaxDepthPlane
        progress={smooth}
        depth="abyss"
        className="absolute left-[12%] top-20 w-[280px] opacity-46 sm:left-[20%] sm:w-[440px] lg:w-[540px]"
      >
        <div className="animate-whale-drift">
          <WatercolorDeepWhale className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      {/* Left upper margin (+1 V29): Luminous deep-ocean fish shoal */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="far"
        driftDir={1}
        className="absolute left-2 top-16 hidden w-28 opacity-48 sm:block sm:left-6 sm:w-38"
      >
        <div className="animate-fish-idle" style={{ animationDuration: "12.5s" }}>
          <WatercolorFishShoal idSuffix="arc-shoal-l" luminous className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      {/* Left lower margin (+1 V29): Small bioluminescent jellyfish */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="near"
        driftDir={1}
        className="absolute left-1 bottom-14 w-14 opacity-64 sm:left-6 sm:w-20"
      >
        <div className="animate-jelly-float-alt" style={{ animationDuration: "8.8s", animationDelay: "1.6s" }}>
          <DelicateJellyfish idSuffix="arc-jelly-l" pulseDuration="6.0s" pulseDelay="0.8s" bioluminescent />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane
        progress={smooth}
        depth="near"
        driftDir={-1}
        className="absolute right-0 top-[34%] w-18 opacity-74 sm:right-5 sm:w-26 lg:w-30"
      >
        <div className="animate-jelly-float" style={{ animationDuration: "7.8s" }}>
          <DelicateJellyfish idSuffix="arc-jelly-r" pulseDuration="5.6s" bioluminescent />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
        <BubbleCluster
          light
          items={[
            { left: "7%", top: "52%", size: 7, delay: "0.9s", dur: "8.0s" },
            { left: "92%", top: "66%", size: 7, delay: "2.4s", dur: "7.4s" },
            { left: "12%", top: "78%", size: 5, delay: "1.7s", dur: "7.1s" },
          ]}
        />
      </ParallaxDepthPlane>
    </div>
  );
});
