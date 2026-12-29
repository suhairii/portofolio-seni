"use client";

import { useRef } from "react";
import { useScroll, useSpring } from "motion/react";
import { ParallaxDepthPlane } from "@/components/sea/ParallaxDepthPlane";

export type MarineZone = "hero" | "spreads" | "edition" | "archive";

/**
 * Translucent watercolor-styled jellyfish with rhythmic bell pulse & tentacle sway.
 * Supports bioluminescent glow for darker deeper zones (edition / archive).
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
            stopColor={bioluminescent ? "#9de8d8" : "#78c4b5"}
            stopOpacity={bioluminescent ? "0.68" : "0.52"}
          />
          <stop
            offset="82%"
            stopColor={bioluminescent ? "#43a898" : "#156e60"}
            stopOpacity={bioluminescent ? "0.45" : "0.34"}
          />
          <stop offset="100%" stopColor="#125c51" stopOpacity="0.08" />
        </radialGradient>
        <radialGradient id={`jbC-${idSuffix}`} cx="50%" cy="44%" r="48%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#f7be72" : "#e48a3b"}
            stopOpacity={bioluminescent ? "0.62" : "0.38"}
          />
          <stop offset="60%" stopColor="#f3be82" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#88cfc0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`jtS-${idSuffix}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor={bioluminescent ? "#9de8d8" : "#177567"}
            stopOpacity={bioluminescent ? "0.6" : "0.42"}
          />
          <stop offset="65%" stopColor="#65bfb0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#65bfb0" stopOpacity="0" />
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
 * V20 Layered Watercolor Sea Turtle matching DelicateJellyfish translucency:
 * Hexagonal scute mosaic shell, warm amber-jade radial bloom, dappled flippers,
 * specular dome highlight, and glossy dark eye with catchlight.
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
          <stop offset="0%" stopColor={twilight ? "#c5f4e8" : "#f7ebd2"} stopOpacity="0.88" />
          <stop offset="38%" stopColor={twilight ? "#68c7b6" : "#5cb4a3"} stopOpacity="0.76" />
          <stop offset="76%" stopColor={twilight ? "#1f7a6d" : "#166f61"} stopOpacity="0.68" />
          <stop offset="100%" stopColor="#0d4a41" stopOpacity="0.48" />
        </radialGradient>
        <radialGradient id={`wtAmber-${idSuffix}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor={twilight ? "#f8c77e" : "#e7994b"} stopOpacity="0.58" />
          <stop offset="68%" stopColor="#f2bf7c" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#58b1a0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`wtFlipper-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={twilight ? "#89dfd0" : "#59b4a3"} stopOpacity="0.68" />
          <stop offset="55%" stopColor={twilight ? "#2d8d7e" : "#1d7a6c"} stopOpacity="0.56" />
          <stop offset="100%" stopColor="#0f5349" stopOpacity="0.26" />
        </linearGradient>
        <linearGradient id={`wtHead-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={twilight ? "#288476" : "#1b7466"} stopOpacity="0.72" />
          <stop offset="65%" stopColor={twilight ? "#7bd4c4" : "#62b9a8"} stopOpacity="0.64" />
          <stop offset="100%" stopColor="#d7f3eb" stopOpacity="0.52" />
        </linearGradient>
      </defs>

      {/* Rear steering flippers */}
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

      {/* Front upper sweeping flipper with watercolor mottling */}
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
        <circle cx="160" cy="26" r="1.8" fill="#104e45" fillOpacity="0.34" />
      </g>

      {/* Front lower flipper */}
      <g className="animate-turtle-flipper" style={{ animationDelay: "0.38s" }}>
        <path
          d="M118 102 C126 134, 146 152, 164 148 C172 144, 162 120, 140 94 Z"
          fill={`url(#wtFlipper-${idSuffix})`}
          opacity="0.88"
        />
        <path
          d="M128 112 C136 128, 148 140, 160 143"
          stroke="#ffffff"
          strokeOpacity="0.42"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <circle cx="146" cy="128" r="2.3" fill="#f3c582" fillOpacity="0.44" />
        <circle cx="138" cy="116" r="1.9" fill="#eaf8f4" fillOpacity="0.42" />
      </g>

      {/* Head with watercolor speckles & glossy eye */}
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
      <circle cx="182" cy="78" r="1.7" fill="#f4c47e" fillOpacity="0.55" />
      <circle cx="174" cy="84" r="1.5" fill="#104e45" fillOpacity="0.34" />
      <circle cx="192" cy="79" r="3" fill="#092c27" fillOpacity="0.84" />
      <circle cx="193" cy="78" r="1" fill="#ffffff" fillOpacity="0.95" />

      {/* Main Carapace Dome */}
      <path
        d="M52 82 C58 50, 98 42, 138 52 C156 56, 168 68, 168 82 C168 96, 156 108, 138 112 C98 122, 58 114, 52 82 Z"
        fill={`url(#wtShell-${idSuffix})`}
      />
      {/* Warm translucent amber glow inside carapace center */}
      <ellipse cx="112" cy="82" rx="44" ry="26" fill={`url(#wtAmber-${idSuffix})`} />

      {/* Hexagonal Scute Mosaic Pattern */}
      <g
        stroke={twilight ? "#e8fcf6" : "#fff9eb"}
        strokeOpacity={twilight ? "0.6" : "0.66"}
        strokeWidth="1.1"
        strokeLinejoin="round"
      >
        {/* Vertebral central hexagons */}
        <polygon points="74,82 86,73 102,73 110,82 102,91 86,91" fill="#e9a152" fillOpacity="0.22" />
        <polygon points="110,82 120,72 138,73 146,82 138,91 120,92" fill="#e9a152" fillOpacity="0.26" />
        {/* Upper costal plates */}
        <path d="M86 73 L92 58 L114 55 L120 72" fill="#187264" fillOpacity="0.18" />
        <path d="M120 72 L134 57 L152 63 L146 82" fill="#187264" fillOpacity="0.14" />
        {/* Lower costal plates */}
        <path d="M86 91 L92 106 L114 109 L120 92" fill="#187264" fillOpacity="0.18" />
        <path d="M120 92 L134 107 L152 101 L146 82" fill="#187264" fillOpacity="0.14" />
        {/* Tail-end scute lines */}
        <path d="M74 82 L60 72 M74 82 L60 92" strokeOpacity="0.45" />
      </g>

      {/* Luminous specular rim on carapace */}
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
 * V20 Layered Watercolor Reef Fish with pearlescent translucent wash,
 * coral-amber dorsal blush, veined fluttering fins, and expressive eye.
 */
function WatercolorReefFish({
  idSuffix,
  palette = "coral-jade",
  flip = false,
  className = "",
}: {
  idSuffix: string;
  palette?: "coral-jade" | "amber-teal" | "pearlescent";
  flip?: boolean;
  className?: string;
}) {
  const cTop =
    palette === "coral-jade"
      ? "#f2a264"
      : palette === "amber-teal"
      ? "#f7c774"
      : "#bdf2e5";
  const cMid =
    palette === "coral-jade"
      ? "#63bfb0"
      : palette === "amber-teal"
      ? "#389c8d"
      : "#7bd5c6";
  const cDeep =
    palette === "coral-jade"
      ? "#156d60"
      : palette === "amber-teal"
      ? "#125b51"
      : "#258779";
  const cStripe =
    palette === "coral-jade"
      ? "#e88848"
      : palette === "amber-teal"
      ? "#f4b962"
      : "#ffffff";

  return (
    <svg
      viewBox="0 0 140 84"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <radialGradient id={`rfBody-${idSuffix}`} cx="58%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="36%" stopColor={cMid} stopOpacity="0.76" />
          <stop offset="78%" stopColor={cDeep} stopOpacity="0.58" />
          <stop offset="100%" stopColor={cDeep} stopOpacity="0.24" />
        </radialGradient>
        <linearGradient id={`rfFin-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={cTop} stopOpacity="0.16" />
          <stop offset="58%" stopColor={cTop} stopOpacity="0.58" />
          <stop offset="100%" stopColor={cMid} stopOpacity="0.72" />
        </linearGradient>
      </defs>

      {/* Fluttering translucent veined tail fin */}
      <g className="animate-fin-flutter" style={{ transformOrigin: "36px 42px" }}>
        <path
          d="M36 42 C24 30, 12 18, 6 14 C12 28, 14 36, 12 42 C14 48, 12 56, 6 70 C12 66, 24 54, 36 42 Z"
          fill={`url(#rfFin-${idSuffix})`}
        />
        <path d="M34 42 L13 24 M34 42 L15 42 M34 42 L13 60" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="0.9" />
      </g>

      {/* Flowing dorsal & ventral translucent fins */}
      <path
        d="M46 28 C58 10, 84 8, 102 22 C88 24, 68 26, 46 28 Z"
        fill={`url(#rfFin-${idSuffix})`}
        opacity="0.86"
      />
      <path
        d="M52 56 C64 70, 84 72, 98 60 C84 58, 66 57, 52 56 Z"
        fill={`url(#rfFin-${idSuffix})`}
        opacity="0.74"
      />

      {/* Main pearlescent fish body */}
      <path
        d="M34 42 C44 22, 74 16, 102 24 C118 29, 128 36, 132 42 C128 48, 118 55, 102 60 C74 68, 44 62, 34 42 Z"
        fill={`url(#rfBody-${idSuffix})`}
      />

      {/* Soft watercolor reef stripes */}
      <path
        d="M66 22 C62 34, 62 50, 66 62"
        stroke={cStripe}
        strokeOpacity="0.44"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M84 21 C80 34, 80 50, 84 63"
        stroke={cStripe}
        strokeOpacity="0.34"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Translucent pectoral fin + gill arc */}
      <path
        d="M92 44 C82 52, 76 58, 74 62 C84 60, 94 54, 98 46 Z"
        fill="#ffffff"
        fillOpacity="0.42"
      />
      <path
        d="M102 31 C97 38, 97 46, 102 53"
        stroke="#ffffff"
        strokeOpacity="0.58"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Dorsal shimmer highlight */}
      <path
        d="M48 31 C68 21, 96 22, 118 33"
        stroke="#ffffff"
        strokeOpacity="0.72"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Luminous eye */}
      <circle cx="114" cy="39" r="3.6" fill="#ffffff" fillOpacity="0.75" />
      <circle cx="114.6" cy="39" r="2.1" fill="#092d28" fillOpacity="0.88" />
      <circle cx="115.4" cy="38.2" r="0.8" fill="#ffffff" />
    </svg>
  );
}

/**
 * V20 Layered Watercolor Fish Shoal (replaces flat monochrome fish arrows).
 * Each fish has translucent dual-tone wash, warm coral/aqua fin accent, and eye.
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
    { x: 18, y: 40, s: 0.92, o: 0.88 },
    { x: 64, y: 20, s: 0.78, o: 0.76 },
    { x: 102, y: 48, s: 1.0, o: 0.94 },
    { x: 148, y: 28, s: 0.84, o: 0.82 },
    { x: 192, y: 54, s: 0.74, o: 0.72 },
    { x: 234, y: 32, s: 0.9, o: 0.86 },
    { x: 274, y: 18, s: 0.66, o: 0.64 },
  ];

  return (
    <svg
      viewBox="0 0 330 88"
      fill="none"
      className={`${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`shBody-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={luminous ? "#9eead9" : "#228576"} stopOpacity="0.45" />
          <stop offset="55%" stopColor={luminous ? "#e6fbf5" : "#67c2b3"} stopOpacity="0.82" />
          <stop offset="100%" stopColor={luminous ? "#ffffff" : "#156d60"} stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={`shAccent-${idSuffix}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={luminous ? "#f8c87e" : "#eb9754"} stopOpacity="0.72" />
          <stop offset="100%" stopColor={luminous ? "#a6ecdc" : "#58b5a6"} stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {fish.map((f, idx) => (
        <g
          key={idx}
          transform={`translate(${f.x} ${f.y}) scale(${f.s})`}
          opacity={f.o}
        >
          {/* Translucent tail fin */}
          <path d="M0 7 L-11 1 C-8 5, -8 9, -11 13 Z" fill={`url(#shAccent-${idSuffix})`} />
          {/* Dorsal whisper fin */}
          <path d="M8 2 C14 -3, 21 -2, 26 2 Z" fill={`url(#shAccent-${idSuffix})`} opacity="0.7" />
          {/* Pearlescent body */}
          <path d="M0 7 C9 0, 23 0, 34 7 C23 14, 9 14, 0 7 Z" fill={`url(#shBody-${idSuffix})`} />
          {/* Dorsal highlight */}
          <path d="M7 5 C15 2, 23 2, 30 6" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="0.9" strokeLinecap="round" />
          {/* Tiny eye */}
          <circle cx="27" cy="6.2" r="1.2" fill="#092d28" fillOpacity="0.8" />
        </g>
      ))}
    </svg>
  );
}

/**
 * V20 Layered Watercolor Manta Ray with luminous pearlescent shoulder chevrons,
 * mottled wing washes, glowing aqua rim, and cephalic lobes.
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
          <stop offset="0%" stopColor="#92e5d5" stopOpacity="0.78" />
          <stop offset="42%" stopColor="#268778" stopOpacity="0.66" />
          <stop offset="82%" stopColor="#0f5349" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#0b3c35" stopOpacity="0.22" />
        </radialGradient>
        <linearGradient id={`wmShoulder-${idSuffix}`} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="60%" stopColor="#b5f0e2" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#72cbbd" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Long slender whip tail */}
      <path
        d="M174 82 C214 86, 250 94, 290 106"
        stroke="#7bd3c4"
        strokeOpacity="0.58"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      <g className="animate-manta-wing">
        {/* Main sweeping manta wings */}
        <path
          d="M32 82 C48 70, 62 72, 78 60 C100 42, 122 12, 154 8 C148 38, 162 60, 184 82 C162 104, 148 126, 154 156 C122 152, 100 122, 78 104 C62 92, 48 94, 32 82 Z"
          fill={`url(#wmWing-${idSuffix})`}
        />
        {/* Cephalic lobes */}
        <path d="M40 75 L18 66 L35 80 Z" fill={`url(#wmWing-${idSuffix})`} />
        <path d="M40 89 L18 98 L35 84 Z" fill={`url(#wmWing-${idSuffix})`} />

        {/* Pearlescent shoulder chevron markings */}
        <path
          d="M68 72 C88 54, 114 36, 138 26 C128 46, 116 62, 92 74 Z"
          fill={`url(#wmShoulder-${idSuffix})`}
        />
        <path
          d="M68 92 C88 110, 114 128, 138 138 C128 118, 116 102, 92 90 Z"
          fill={`url(#wmShoulder-${idSuffix})`}
        />

        {/* Delicate bioluminescent spots along wingtips */}
        <circle cx="116" cy="48" r="2.2" fill="#f6fbf9" fillOpacity="0.56" />
        <circle cx="132" cy="36" r="1.8" fill="#f8cc84" fillOpacity="0.52" />
        <circle cx="126" cy="58" r="1.6" fill="#d9f7ef" fillOpacity="0.5" />
        <circle cx="116" cy="116" r="2.2" fill="#f6fbf9" fillOpacity="0.56" />
        <circle cx="132" cy="128" r="1.8" fill="#f8cc84" fillOpacity="0.52" />
        <circle cx="126" cy="106" r="1.6" fill="#d9f7ef" fillOpacity="0.5" />

        {/* Glowing aqua rim & dorsal spine */}
        <path
          d="M52 73 C84 56, 116 26, 150 12"
          stroke="#e8fbf6"
          strokeOpacity="0.62"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M54 82 C92 80, 128 80, 168 82"
          stroke="#ffffff"
          strokeOpacity="0.5"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * V20 Layered Watercolor Deep Whale with ventral throat pleats,
 * bioluminescent dorsal rim shimmer, and drifting plankton flecks.
 */
function WatercolorDeepWhale({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 540 205" fill="none" className={className}>
      <defs>
        <linearGradient id="deepWhaleBody" x1="0%" y1="30%" x2="100%" y2="70%">
          <stop offset="0%" stopColor="#0a322d" stopOpacity="0.16" />
          <stop offset="38%" stopColor="#0f4740" stopOpacity="0.52" />
          <stop offset="76%" stopColor="#1c6c60" stopOpacity="0.64" />
          <stop offset="100%" stopColor="#5db5a6" stopOpacity="0.38" />
        </linearGradient>
        <linearGradient id="deepWhaleBelly" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7ad1c2" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#bdece1" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#eefcf8" stopOpacity="0.24" />
        </linearGradient>
      </defs>

      {/* Main whale silhouette & sweeping fluke */}
      <path
        d="M58 112 C32 98, 14 78, 8 62 C26 68, 44 78, 60 92 C64 76, 76 56, 88 48 C84 66, 80 82, 78 96 C128 96, 188 78, 272 58 C342 42, 422 44, 476 64 C504 75, 520 90, 516 104 C510 118, 480 128, 430 130 C372 132, 322 126, 276 120 C254 142, 228 166, 202 182 C206 160, 216 136, 232 118 C168 116, 112 122, 58 112 Z"
        fill="url(#deepWhaleBody)"
      />

      {/* Luminous belly & ventral throat pleats */}
      <path
        d="M310 122 C376 128, 452 124, 504 108 C472 114, 396 116, 324 112 Z"
        fill="url(#deepWhaleBelly)"
      />
      <g stroke="#d5f5ec" strokeOpacity="0.34" strokeWidth="1.2" strokeLinecap="round">
        <path d="M354 116 C404 120, 456 116, 496 105" />
        <path d="M368 121 C414 124, 460 120, 492 111" />
        <path d="M388 126 C428 127, 464 124, 486 117" />
      </g>

      {/* Bioluminescent dorsal rim & flipper edge */}
      <path
        d="M174 82 C246 64, 356 44, 464 64"
        stroke="#c5f3e7"
        strokeOpacity="0.5"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M236 122 C222 140, 212 158, 206 174"
        stroke="#c5f3e7"
        strokeOpacity="0.4"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Subtle glowing eye + bioluminescent flecks */}
      <circle cx="468" cy="98" r="2.2" fill="#e6fbf5" fillOpacity="0.68" />
      <circle cx="312" cy="76" r="2" fill="#f7ca82" fillOpacity="0.42" />
      <circle cx="364" cy="68" r="1.5" fill="#d9f8f0" fillOpacity="0.52" />
      <circle cx="424" cy="74" r="1.8" fill="#d9f8f0" fillOpacity="0.48" />
    </svg>
  );
}

/**
 * V20 New Watercolor Seahorse for left & right screen margins:
 * Translucent jade-amber wash, ringed belly ridges, curled tail, and fluttering dorsal fin.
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
          <stop offset="0%" stopColor={bioluminescent ? "#f9cf89" : "#f0a960"} stopOpacity="0.78" />
          <stop offset="48%" stopColor={bioluminescent ? "#8ee4d4" : "#53b1a0"} stopOpacity="0.76" />
          <stop offset="100%" stopColor={bioluminescent ? "#2a8c7e" : "#156a5d"} stopOpacity="0.62" />
        </linearGradient>
      </defs>

      {/* Fluttering translucent dorsal fin */}
      <g className="animate-fin-flutter" style={{ transformOrigin: "34px 72px" }}>
        <path
          d="M34 58 C18 54, 10 64, 12 74 C14 82, 24 84, 34 80 Z"
          fill={bioluminescent ? "#f8c97d" : "#f2af6a"}
          fillOpacity="0.56"
        />
        <path d="M32 64 L16 64 M32 70 L15 72 M32 76 L18 78" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="0.9" />
      </g>

      {/* Seahorse graceful S-body & curled tail */}
      <path
        d="M44 18 C52 12, 60 16, 62 24 C66 25, 76 26, 80 30 C76 34, 66 34, 58 34 C56 42, 62 52, 62 66 C62 82, 48 94, 48 112 C48 124, 58 130, 64 124 C68 120, 66 112, 60 112 C56 112, 55 117, 58 119 C60 120, 62 118, 60 116 C64 114, 72 120, 68 130 C64 140, 48 142, 40 130 C32 118, 34 100, 38 86 C32 72, 30 56, 36 42 C34 32, 36 22, 44 18 Z"
        fill={`url(#wshBody-${idSuffix})`}
      />

      {/* Coronet crown spikes */}
      <path
        d="M40 20 L38 11 L45 16 L49 9 L53 17"
        stroke="#fff6e3"
        strokeOpacity="0.72"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Delicate segmented belly rings */}
      <g stroke="#ffffff" strokeOpacity="0.48" strokeWidth="1" strokeLinecap="round">
        <path d="M40 50 C48 52, 54 52, 60 50" />
        <path d="M38 62 C46 64, 54 64, 61 62" />
        <path d="M38 74 C46 76, 52 75, 58 72" />
        <path d="M40 86 C46 88, 50 86, 54 84" />
        <path d="M40 98 C44 100, 48 99, 50 97" />
      </g>

      {/* Glossy eye */}
      <circle cx="53" cy="26" r="2.8" fill="#ffffff" fillOpacity="0.78" />
      <circle cx="53.6" cy="26" r="1.6" fill="#092c27" fillOpacity="0.88" />
      <circle cx="54.2" cy="25.4" r="0.6" fill="#ffffff" />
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
              ? "border-[#e6f7f2]/52 bg-[#ffffff]/28"
              : "border-[#146c5f]/28 bg-[#f8fcfa]/62"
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
 * V20 Underwater Marine Life Ecosystem:
 * - Hero zone returns null (100% above water; underwater begins at Traditional Arts!).
 * - Detailed layered watercolor illustrations for every creature (turtles, reef fish,
 *   fish shoals, manta rays, seahorses, deep whale, and jellyfish).
 * - Margin-focused abundance (left 0%-14% & right 86%-100%) keeping center corridor
 *   clean & uncluttered for books and artworks.
 * - Enhanced 4-tier depth parallax (abyss / far / mid / near) with subtle lateral drift.
 */
export function MarineLifeLayer({ zone }: MarineLifeLayerProps) {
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

  // Hero is strictly ABOVE WATER in V20!
  if (zone === "hero") {
    return null;
  }

  // SHALLOW SUNLIT WATERS (Traditional Arts & upper underwater zone right below OceanSurfaceHorizon)
  if (zone === "spreads") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* ABYSS (Center-safe sparse background silhouette) */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="abyss"
          className="absolute left-[44%] top-20 hidden w-36 opacity-34 sm:block sm:w-44"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "11s" }}>
            <WatercolorFishShoal idSuffix="sp-abyss" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* FAR MARGINS: Baby moon jellies & far reef fish tucked along side edges */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={1}
          className="absolute left-[5%] top-[62%] hidden w-12 opacity-48 md:block lg:w-16"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "9.8s" }}>
            <DelicateJellyfish idSuffix="sp-far-l" pulseDuration="6.8s" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={-1}
          className="absolute right-[5%] top-[34%] hidden w-20 opacity-56 sm:block sm:w-24"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "9.4s" }}>
            <WatercolorReefFish idSuffix="sp-far-rf" palette="amber-teal" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={-1}
          className="absolute right-[8%] bottom-20 hidden w-14 opacity-46 md:block"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "9.2s" }}>
            <DelicateJellyfish idSuffix="sp-far-r" pulseDuration="6.5s" />
          </div>
        </ParallaxDepthPlane>

        {/* MID MARGINS: Detailed Watercolor Sea Turtle (left), Jellyfish (right), Seahorse (left), Fish Shoal (right) */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={1}
          className="absolute -left-2 top-14 w-32 opacity-86 sm:left-3 sm:w-44 lg:w-52"
        >
          <div className="animate-turtle-glide">
            <WatercolorSeaTurtle idSuffix="sp-turtle" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={-1}
          className="absolute right-0 top-8 w-18 opacity-80 sm:right-4 sm:w-26 lg:right-8 lg:w-30"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "7.6s" }}>
            <DelicateJellyfish idSuffix="sp-mid-r" pulseDuration="5.8s" pulseDelay="0.6s" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={1}
          className="absolute left-1 top-[46%] hidden w-12 opacity-78 sm:block sm:left-5 sm:w-16"
        >
          <div className="animate-seahorse-bob">
            <WatercolorSeahorse idSuffix="sp-sh-l" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={-1}
          className="absolute -right-2 bottom-[24%] w-36 opacity-78 sm:right-3 sm:w-48 lg:w-56"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "8.8s" }}>
            <WatercolorFishShoal idSuffix="sp-mid-sh" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* NEAR MARGINS (Pronounced parallax velocity along screen flanks) */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          driftDir={1}
          className="absolute -left-2 bottom-12 w-22 opacity-86 sm:left-2 sm:w-30"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "7.0s", animationDelay: "1.1s" }}>
            <DelicateJellyfish idSuffix="sp-near-l" pulseDuration="5.2s" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          driftDir={-1}
          className="absolute right-0 bottom-10 w-24 opacity-84 sm:right-3 sm:w-32 lg:w-36"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "7.4s", animationDelay: "0.7s" }}>
            <WatercolorReefFish idSuffix="sp-near-rf1" palette="coral-jade" flip className="h-auto w-full" />
          </div>
          <div
            className="animate-fish-idle -mt-3 ml-8 w-16 opacity-82 sm:w-20"
            style={{ animationDuration: "8.2s", animationDelay: "1.6s" }}
          >
            <WatercolorReefFish idSuffix="sp-near-rf2" palette="pearlescent" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* Edge-weighted rising bubble curtains */}
        <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
          <BubbleCluster
            items={[
              { left: "4%", top: "30%", size: 7, delay: "0.2s", dur: "6.8s" },
              { left: "9%", top: "54%", size: 9, delay: "1.5s", dur: "7.4s" },
              { left: "6%", top: "78%", size: 6, delay: "2.9s", dur: "6.4s" },
              { left: "94%", top: "24%", size: 8, delay: "0.9s", dur: "7.1s" },
              { left: "90%", top: "62%", size: 10, delay: "2.2s", dur: "8.0s" },
              { left: "95%", top: "82%", size: 6, delay: "3.4s", dur: "6.6s" },
            ]}
          />
        </ParallaxDepthPlane>
      </div>
    );
  }

  // TWILIGHT EMERALD WATERS (Digital Arts & deeper mid-ocean zone)
  if (zone === "edition") {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* ABYSS (Center-safe distant glowing manta) */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="abyss"
          className="absolute left-[26%] top-16 w-44 opacity-36 sm:left-[32%] sm:w-64 lg:w-72"
        >
          <div className="animate-manta-glide">
            <WatercolorMantaRay idSuffix="ed-abyss-manta" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* FAR MARGINS: Baby bioluminescent jellies & far glowing fish */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={1}
          className="absolute left-[7%] top-20 hidden w-12 opacity-50 sm:block"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "10.0s" }}>
            <DelicateJellyfish idSuffix="ed-far-l" pulseDuration="6.8s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={-1}
          className="absolute right-[7%] bottom-24 hidden w-14 opacity-52 sm:block"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "9.2s", animationDelay: "1.1s" }}>
            <DelicateJellyfish idSuffix="ed-far-r" pulseDuration="6.4s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="far"
          driftDir={-1}
          className="absolute right-[3%] top-[44%] hidden w-24 opacity-58 md:block"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "9.6s" }}>
            <WatercolorReefFish idSuffix="ed-far-rf" palette="pearlescent" flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* MID MARGINS: Watercolor Manta (left), Twilight Sea Turtle (right), Bioluminescent Jelly & Seahorse */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={1}
          className="absolute -left-5 top-[34%] w-36 opacity-78 sm:left-2 sm:w-52 lg:w-60"
        >
          <div className="animate-manta-glide" style={{ animationDuration: "15s" }}>
            <WatercolorMantaRay idSuffix="ed-mid-manta" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={-1}
          className="absolute -right-2 top-[56%] w-30 opacity-82 sm:right-3 sm:w-44 lg:w-48"
        >
          <div className="animate-turtle-glide" style={{ animationDelay: "1.4s" }}>
            <WatercolorSeaTurtle idSuffix="ed-mid-turtle" flip twilight className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={1}
          className="absolute left-1 bottom-14 w-18 opacity-84 sm:left-5 sm:w-26 lg:w-28"
        >
          <div className="animate-jelly-float-alt" style={{ animationDuration: "7.8s", animationDelay: "0.7s" }}>
            <DelicateJellyfish idSuffix="ed-mid-j" pulseDuration="5.8s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="mid"
          driftDir={-1}
          className="absolute right-2 top-[24%] hidden w-12 opacity-76 sm:block sm:right-6 sm:w-16"
        >
          <div className="animate-seahorse-bob" style={{ animationDelay: "1.2s" }}>
            <WatercolorSeahorse idSuffix="ed-mid-sh" flip bioluminescent className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        {/* NEAR MARGINS: Prominent bioluminescent jellyfish (top-right), luminous fish pair (top-left), shoal (bottom-right) */}
        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          driftDir={-1}
          className="absolute right-0 top-2 w-24 opacity-90 sm:right-3 sm:w-34 lg:right-6 lg:w-40"
        >
          <div className="animate-jelly-float" style={{ animationDuration: "7.0s" }}>
            <DelicateJellyfish idSuffix="ed-near-r" pulseDuration="5.2s" bioluminescent />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          driftDir={1}
          className="absolute left-0 top-10 w-24 opacity-86 sm:left-3 sm:w-32"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "7.8s" }}>
            <WatercolorReefFish idSuffix="ed-near-rf1" palette="amber-teal" className="h-auto w-full" />
          </div>
          <div
            className="animate-fish-idle -mt-2 ml-6 w-16 opacity-80 sm:w-20"
            style={{ animationDuration: "8.6s", animationDelay: "1.2s" }}
          >
            <WatercolorReefFish idSuffix="ed-near-rf2" palette="coral-jade" className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane
          progress={smooth}
          depth="near"
          driftDir={-1}
          className="absolute right-1 bottom-10 w-36 opacity-78 sm:right-5 sm:w-48"
        >
          <div className="animate-fish-idle" style={{ animationDuration: "8.4s" }}>
            <WatercolorFishShoal idSuffix="ed-near-sh" luminous flip className="h-auto w-full" />
          </div>
        </ParallaxDepthPlane>

        <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
          <BubbleCluster
            light
            items={[
              { left: "4%", top: "26%", size: 7, delay: "0.2s", dur: "7.0s" },
              { left: "8%", top: "68%", size: 9, delay: "1.4s", dur: "7.6s" },
              { left: "12%", top: "48%", size: 5, delay: "2.6s", dur: "6.4s" },
              { left: "94%", top: "38%", size: 8, delay: "0.8s", dur: "7.2s" },
              { left: "90%", top: "68%", size: 10, delay: "1.9s", dur: "8.2s" },
              { left: "86%", top: "22%", size: 6, delay: "3.1s", dur: "6.8s" },
            ]}
          />
        </ParallaxDepthPlane>
      </div>
    );
  }

  // DEEP BATHYPELAGIC ZONE (Above the Unclipped Seabed Coral Reef)
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* ABYSS (Center-safe majestic distant whale gliding quietly) */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="abyss"
        className="absolute left-[10%] top-20 w-[300px] opacity-52 sm:left-[18%] sm:w-[460px] lg:w-[580px]"
      >
        <div className="animate-whale-drift">
          <WatercolorDeepWhale className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      {/* FAR MARGINS: Deep luminous jellies & far shoal */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="far"
        driftDir={1}
        className="absolute left-[6%] top-12 hidden w-14 opacity-54 sm:block"
      >
        <div className="animate-jelly-float" style={{ animationDuration: "9.6s" }}>
          <DelicateJellyfish idSuffix="arc-far-l" pulseDuration="6.6s" bioluminescent />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane
        progress={smooth}
        depth="far"
        driftDir={-1}
        className="absolute right-[5%] bottom-24 hidden w-36 opacity-52 sm:block sm:w-48"
      >
        <div className="animate-fish-idle" style={{ animationDuration: "10.2s" }}>
          <WatercolorFishShoal idSuffix="arc-far-r" luminous flip className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      {/* MID MARGINS: Glowing Manta (right), Bioluminescent Jelly & Seahorse (left) */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="mid"
        driftDir={-1}
        className="absolute -right-4 top-8 w-36 opacity-76 sm:right-2 sm:w-52 lg:w-60"
      >
        <div className="animate-manta-glide">
          <WatercolorMantaRay idSuffix="arc-mid-manta" flip className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane
        progress={smooth}
        depth="mid"
        driftDir={1}
        className="absolute left-1 top-[40%] w-18 opacity-78 sm:left-5 sm:w-26"
      >
        <div className="animate-jelly-float-alt" style={{ animationDuration: "8.4s", animationDelay: "1.2s" }}>
          <DelicateJellyfish idSuffix="arc-mid-l" pulseDuration="6.0s" bioluminescent />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane
        progress={smooth}
        depth="mid"
        driftDir={1}
        className="absolute left-2 bottom-16 hidden w-12 opacity-74 sm:block sm:left-7 sm:w-16"
      >
        <div className="animate-seahorse-bob" style={{ animationDelay: "0.9s" }}>
          <WatercolorSeahorse idSuffix="arc-mid-sh" bioluminescent className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      {/* NEAR MARGINS: Bioluminescent jellyfish (right) & luminous fish shoal (left) */}
      <ParallaxDepthPlane
        progress={smooth}
        depth="near"
        driftDir={-1}
        className="absolute right-0 top-[34%] w-22 opacity-88 sm:right-4 sm:w-32 lg:w-36"
      >
        <div className="animate-jelly-float" style={{ animationDuration: "7.4s" }}>
          <DelicateJellyfish idSuffix="arc-near-r" pulseDuration="5.4s" bioluminescent />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane
        progress={smooth}
        depth="near"
        driftDir={1}
        className="absolute left-0 top-[14%] w-36 opacity-80 sm:left-4 sm:w-48"
      >
        <div className="animate-fish-idle" style={{ animationDuration: "8.0s" }}>
          <WatercolorFishShoal idSuffix="arc-near-l" luminous className="h-auto w-full" />
        </div>
      </ParallaxDepthPlane>

      <ParallaxDepthPlane progress={smooth} depth="near" className="absolute inset-0">
        <BubbleCluster
          light
          items={[
            { left: "5%", top: "28%", size: 8, delay: "0.4s", dur: "7.8s" },
            { left: "11%", top: "68%", size: 10, delay: "2.3s", dur: "8.4s" },
            { left: "93%", top: "38%", size: 8, delay: "1.1s", dur: "7.0s" },
            { left: "88%", top: "74%", size: 7, delay: "3.5s", dur: "6.6s" },
          ]}
        />
      </ParallaxDepthPlane>
    </div>
  );
}
