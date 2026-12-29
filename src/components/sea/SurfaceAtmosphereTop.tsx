"use client";

import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "motion/react";

/**
 * Velvety soft-feathered watercolor cloud cluster (ZERO harsh edges).
 * Restored directly from the pre-V20 sun & cloud composition (ee11a99).
 */
export function SoftCloud({
  idPrefix,
  backlit = false,
  className = "",
}: {
  idPrefix: string;
  backlit?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 420 170" fill="none" className={className}>
      <defs>
        <radialGradient id={`${idPrefix}-crown`} cx="52%" cy="28%" r="60%">
          <stop offset="0%" stopColor={backlit ? "#fffaf0" : "#ffffff"} stopOpacity="0.96" />
          <stop offset="48%" stopColor={backlit ? "#fff1d2" : "#f5fbf8"} stopOpacity="0.82" />
          <stop offset="78%" stopColor="#e5f4ee" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ddf0ea" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`${idPrefix}-belly`} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor={backlit ? "#f6fbf8" : "#f8fcfa"} stopOpacity="0.92" />
          <stop offset="56%" stopColor="#e4f3ee" stopOpacity="0.68" />
          <stop offset="84%" stopColor="#d4ece5" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ddf0ea" stopOpacity="0" />
        </radialGradient>

        {backlit && (
          <radialGradient id={`${idPrefix}-rim`} cx="54%" cy="32%" r="50%">
            <stop offset="0%" stopColor="#ffe5ad" stopOpacity="0.72" />
            <stop offset="52%" stopColor="#f9cf86" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f9cf86" stopOpacity="0" />
          </radialGradient>
        )}
      </defs>

      {backlit && <ellipse cx="222" cy="70" rx="132" ry="56" fill={`url(#${idPrefix}-rim)`} />}
      <ellipse cx="136" cy="96" rx="108" ry="44" fill={`url(#${idPrefix}-belly)`} />
      <ellipse cx="294" cy="98" rx="106" ry="42" fill={`url(#${idPrefix}-belly)`} />
      <ellipse cx="212" cy="74" rx="124" ry="56" fill={`url(#${idPrefix}-crown)`} />
      <ellipse cx="174" cy="86" rx="92" ry="44" fill={`url(#${idPrefix}-crown)`} />
      <ellipse cx="256" cy="88" rx="96" ry="44" fill={`url(#${idPrefix}-belly)`} />
      <ellipse cx="210" cy="112" rx="166" ry="38" fill={`url(#${idPrefix}-belly)`} />
    </svg>
  );
}

/**
 * Exact Pre-V20 Sun & Veiling Clouds Atmosphere (V10.1 / ee11a99):
 * - Luminous golden sun nestled behind 3 velvety backlit cloud layers.
 * - 4 soft-feathered crepuscular sunbeams radiating smoothly downward.
 * - Pure sky atmosphere (zero boats, zero birds, zero top wave strip so the
 *   sea surface sits cleanly at the Hero bottom above Traditional Arts).
 */
export function SurfaceAtmosphereTop() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 26,
    mass: 0.55,
  });

  const skyY = useTransform(smooth, [0, 1], [0, 48]);
  const raysOpacity = useTransform(smooth, [0, 0.85], [1, 0.16]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[780px] overflow-hidden sm:h-[880px]"
    >
      {/* 1. FEATHERED ATMOSPHERIC SUNLIGHT CORONA & 4 CREPUSCULAR RAYS (Exact pre-V20) */}
      <motion.div
        style={reduce ? undefined : { y: skyY, opacity: raysOpacity }}
        className="absolute inset-x-0 top-0 h-[760px] will-change-transform"
      >
        <div
          className="animate-sun-breathe absolute -top-24 right-[-6%] h-[420px] w-[520px] rounded-full sm:-top-20 sm:right-[1%] sm:h-[520px] sm:w-[680px]"
          style={{
            background:
              "radial-gradient(ellipse at 54% 46%, rgba(255, 244, 212, 0.72) 0%, rgba(248, 206, 134, 0.34) 26%, rgba(235, 178, 110, 0.12) 52%, rgba(221, 240, 234, 0) 76%)",
          }}
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.95) 22%, rgba(0,0,0,0.55) 62%, transparent 96%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.95) 22%, rgba(0,0,0,0.55) 62%, transparent 96%)",
          }}
        >
          <div
            className="animate-sunbeam-a absolute top-14 right-[10%] h-[700px] w-[220px] origin-top rotate-[24deg] sm:right-[14%] sm:w-[300px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 247, 222, 0.14) 24%, rgba(255, 251, 236, 0.42) 50%, rgba(255, 247, 222, 0.14) 76%, transparent 100%)",
            }}
          />

          <div
            className="animate-sunbeam-b absolute top-16 right-[2%] h-[640px] w-[170px] origin-top rotate-[8deg] sm:right-[6%] sm:w-[230px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(255, 244, 210, 0.12) 25%, rgba(255, 249, 230, 0.34) 50%, rgba(255, 244, 210, 0.12) 75%, transparent 100%)",
            }}
          />

          <div
            className="animate-sunbeam-b absolute top-24 right-[20%] h-[620px] w-[200px] origin-top rotate-[33deg] sm:right-[24%] sm:w-[260px]"
            style={{
              background:
                "linear-gradient(90deg, transparent 0%, rgba(242, 252, 248, 0.1) 25%, rgba(255, 253, 245, 0.28) 50%, rgba(242, 252, 248, 0.1) 75%, transparent 100%)",
            }}
          />

          <div
            className="animate-sunbeam-a absolute top-28 right-[36%] hidden h-[540px] w-[190px] origin-top rotate-[38deg] sm:block"
            style={{
              animationDelay: "2.2s",
              background:
                "linear-gradient(90deg, transparent 0%, rgba(240, 252, 248, 0.08) 28%, rgba(255, 252, 242, 0.22) 50%, rgba(240, 252, 248, 0.08) 72%, transparent 100%)",
            }}
          />
        </div>
      </motion.div>

      {/* 2. THE SUN NESTLED BEHIND VELVETY LAYERED CLOUDS (Exact pre-V20) */}
      <motion.div
        style={reduce ? undefined : { y: skyY }}
        className="absolute inset-x-0 top-0 h-60 will-change-transform sm:h-68"
      >
        <div className="animate-cloud-b absolute top-8 -left-10 w-[260px] opacity-80 sm:left-[2%] sm:w-[340px]">
          <SoftCloud idPrefix="cl-left" className="h-auto w-full" />
        </div>

        <div
          className="animate-cloud-a absolute top-4 left-[30%] hidden w-[260px] opacity-60 md:block"
          style={{ animationDuration: "36s", animationDelay: "4s" }}
        >
          <SoftCloud idPrefix="cl-mid" className="h-auto w-full" />
        </div>

        <div
          className="animate-cloud-b absolute top-6 right-[3%] w-[280px] opacity-75 sm:right-[7%] sm:w-[360px]"
          style={{ animationDuration: "38s" }}
        >
          <SoftCloud idPrefix="cl-sun-back" backlit className="h-auto w-full" />
        </div>

        {/* Luminous Soft-Edged Golden Sun Orb peeking softly from behind the clouds */}
        <div
          className="animate-sun-breathe absolute top-11 right-[11%] h-24 w-24 rounded-full sm:top-12 sm:right-[14.5%] sm:h-32 sm:w-32"
          style={{
            background:
              "radial-gradient(circle at 46% 44%, #fffcf2 0%, #fce0a4 34%, #f1aa59 64%, rgba(232, 144, 62, 0.35) 82%, rgba(232, 144, 62, 0) 100%)",
          }}
        />

        {/* MAIN VEILING CLOUD passing directly IN FRONT OF & COVERING the lower-center of the Sun */}
        <div className="animate-cloud-a absolute top-12 right-[1%] w-[310px] sm:top-14 sm:right-[4.5%] sm:w-[420px]">
          <SoftCloud idPrefix="cl-sun-veil" backlit className="h-auto w-full" />
        </div>

        {/* Fine translucent foreground wisp gently brushing across the glowing upper sun rim */}
        <div
          className="animate-cloud-b absolute top-10 right-[6%] w-[220px] opacity-68 sm:top-11 sm:right-[10%] sm:w-[300px]"
          style={{ animationDuration: "30s", animationDelay: "1.8s" }}
        >
          <SoftCloud idPrefix="cl-sun-wisp" backlit className="h-auto w-full" />
        </div>
      </motion.div>
    </div>
  );
}
