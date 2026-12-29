"use client";

import { useMemo } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { isExternalUnoptimizedUrl, type Artwork } from "@/data/artworks";
import { EASE_OCEAN } from "@/lib/motion";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";
import { SoftCloud } from "@/components/sea/SurfaceAtmosphereTop";

interface SilkFilmstripHeroProps {
  artworks: Artwork[];
  onInspect: (art: Artwork) => void;
}

interface RibbonRowProps {
  items: Artwork[];
  direction: "ltr" | "rtl";
  durationSec: number;
  tiltClass: string;
  frameSizeClass: string;
  onInspect: (art: Artwork) => void;
}

function FilmstripBand({
  items,
  direction,
  durationSec,
  tiltClass,
  frameSizeClass,
  onInspect,
}: RibbonRowProps) {
  const reduce = useReducedMotion();

  // Ensure enough items so the seamless -50% loop spans wide ultra-wide screens cleanly
  const baseStrip = useMemo(() => {
    if (items.length === 0) return [];
    const out: Artwork[] = [];
    while (out.length < Math.max(8, items.length)) {
      out.push(...items);
    }
    return out;
  }, [items]);

  const doubled = useMemo(() => [...baseStrip, ...baseStrip], [baseStrip]);

  return (
    <div
      className={`film-ribbon-track relative -mx-8 sm:-mx-14 ${tiltClass}`}
      style={{
        maskImage:
          "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.88) 7%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 82%, rgba(0,0,0,0.88) 93%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.88) 7%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 82%, rgba(0,0,0,0.88) 93%, transparent 100%)",
      }}
    >
      {/* Translucent Silk-Filmstrip Track Backing with Warm Ivory-Gold Film Borders */}
      <div className="relative border-y border-[#fff9ec]/75 bg-gradient-to-b from-[#f8f5ec]/58 via-[#edf6f2]/32 to-[#d8eee7]/20 py-2 shadow-[0_22px_48px_-26px_rgba(12,62,54,0.22)] backdrop-blur-[1px] sm:py-2.5">
        {/* Subtle fine-art cinema reel hairline ticks along top & bottom silk borders */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[3px] h-[3px] opacity-35"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(19,109,95,0.45) 0px, rgba(19,109,95,0.45) 10px, transparent 10px, transparent 22px)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[3px] h-[3px] opacity-30"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(19,109,95,0.4) 0px, rgba(19,109,95,0.4) 10px, transparent 10px, transparent 22px)",
          }}
        />

        {/* Soft bottom atmospheric mist dissolution across each ribbon band (poster-style blend) */}
        <div
          className="overflow-hidden py-1"
          style={{
            maskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0.42) 100%)",
            WebkitMaskImage:
              "linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,1) 70%, rgba(0,0,0,0.42) 100%)",
          }}
        >
          <div
            className={`flex w-max items-stretch gap-2.5 sm:gap-3.5 ${
              reduce
                ? ""
                : direction === "ltr"
                ? "animate-film-ltr"
                : "animate-film-rtl"
            }`}
            style={
              reduce
                ? undefined
                : { animationDuration: `${durationSec}s` }
            }
          >
            {doubled.map((art, idx) => {
              const deg = normalizeRotationDeg(art.rotation);
              const isRotated = deg !== 0;

              return (
                <button
                  key={`${art.id}-${idx}`}
                  type="button"
                  onClick={() => onInspect(art)}
                  aria-label={`Inspect ${art.title}`}
                  className={`group relative shrink-0 cursor-pointer overflow-hidden rounded-[2px] border border-[#ffffff]/65 bg-[#f9f7f2]/85 p-1 shadow-[0_8px_22px_-12px_rgba(8,46,41,0.28)] transition-all duration-500 hover:z-10 hover:scale-[1.035] hover:border-[#e48a3b]/70 hover:bg-[#f9f7f2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#136d5f] ${frameSizeClass}`}
                >
                  <div className="relative h-full w-full overflow-hidden bg-[#f4f1ea]">
                    <div
                      className={`relative h-full w-full ${
                        isRotated ? "flex items-center justify-center" : ""
                      }`}
                      style={
                        isRotated ? getArtworkRotationStyle(deg) : undefined
                      }
                    >
                      <Image
                        src={art.image}
                        alt={art.title}
                        fill
                        sizes="(max-width: 640px) 150px, 230px"
                        unoptimized={isExternalUnoptimizedUrl(art.image)}
                        className={`${
                          isRotated ? "object-contain" : "object-cover"
                        } opacity-[0.92] transition-all duration-700 ease-out group-hover:scale-[1.05] group-hover:opacity-100`}
                      />
                    </div>

                    {/* Painterly pastel sky-mist wash softening edges into background */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#dff0ea]/50 via-transparent to-[#ffffff]/12 transition-opacity duration-500 group-hover:opacity-0"
                    />

                    {/* Subtle hover title ribbon */}
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-[#082e29]/82 via-[#082e29]/45 to-transparent px-2.5 pb-1.5 pt-5 text-left font-display text-xs font-medium text-[#f8fcfa] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:text-sm">
                      <span className="block truncate">{art.title}</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * V20 Signature Hero Showcase - Serpentine Silk Filmstrip Ribbon:
 * Inspired by flowing silk exhibition posters: ALL live portfolio artworks flow
 * slowly across 3 gracefully angled silk-filmstrip tiers linked by translucent
 * S-curve ribbon bends, softly veiled by drifting foreground sky clouds, with the
 * lowest ribbon plunging naturally behind the foaming ocean waterline waves.
 */
export function SilkFilmstripHero({
  artworks,
  onInspect,
}: SilkFilmstripHeroProps) {
  const reduce = useReducedMotion();

  // Distribute ALL artworks evenly across 3 flowing ribbon bands (100% of library previewed!)
  const [bandTop, bandMid, bandBottom] = useMemo(() => {
    const a: Artwork[] = [];
    const b: Artwork[] = [];
    const c: Artwork[] = [];
    artworks.forEach((art, idx) => {
      if (idx % 3 === 0) a.push(art);
      else if (idx % 3 === 1) b.push(art);
      else c.push(art);
    });
    const fallback = artworks;
    return [
      a.length > 0 ? a : fallback,
      b.length > 0 ? b : fallback,
      c.length > 0 ? c : fallback,
    ];
  }, [artworks]);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.95, delay: 0.12, ease: EASE_OCEAN }}
      className="relative -mx-5 pb-16 sm:-mx-10 sm:pb-24"
    >
      {/* Subtle Whisper Gallery Count Tag tucked cleanly above Band 1 */}
      <div className="relative z-30 mx-auto mb-3.5 flex max-w-[1380px] items-center justify-between px-5 text-[11px] font-medium text-[#2c5d55] sm:mb-5 sm:px-10">
        <span className="font-mono uppercase tracking-wider opacity-85">
          {artworks.length} Exhibited Works in Continuous Flow
        </span>
        <span className="hidden opacity-75 sm:inline">
          Hover to pause · Click any frame to inspect
        </span>
      </div>

      {/* Sweeping Translucent Silk S-Curve Connector Ribbon Behind the 3 Bands */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 620"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-80"
      >
        <defs>
          <linearGradient id="silkConnectorRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffdf7" stopOpacity="0.82" />
            <stop offset="35%" stopColor="#f3f8f4" stopOpacity="0.65" />
            <stop offset="72%" stopColor="#d9efe8" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#a7d7cc" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        {/* Serpentine S-curve silk fold echoing the exhibition poster references */}
        <path
          d="M-60 90 C380 42, 920 62, 1310 132 C1430 156, 1435 244, 1260 272 C880 332, 340 248, 110 326 C-30 374, 10 472, 240 502 C620 552, 1060 492, 1500 562"
          stroke="url(#silkConnectorRibbon)"
          strokeWidth="62"
          strokeLinecap="round"
        />
        <path
          d="M-60 90 C380 42, 920 62, 1310 132 C1430 156, 1435 244, 1260 272 C880 332, 340 248, 110 326 C-30 374, 10 472, 240 502 C620 552, 1060 492, 1500 562"
          stroke="#e48a3b"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      {/* 3 Flowing Silk-Filmstrip Artwork Tiers */}
      <div className="relative z-10 space-y-5 sm:space-y-7">
        {/* Band 1: Upper flowing ribbon drifting Left -> Right */}
        <FilmstripBand
          items={bandTop}
          direction="ltr"
          durationSec={56}
          tiltClass="-rotate-[1.6deg]"
          frameSizeClass="h-[118px] w-[142px] sm:h-[154px] sm:w-[192px] lg:h-[172px] lg:w-[218px]"
          onInspect={onInspect}
        />

        {/* Band 2: Main sweeping focal center ribbon drifting Right -> Left */}
        <FilmstripBand
          items={bandMid}
          direction="rtl"
          durationSec={64}
          tiltClass="rotate-[1.15deg]"
          frameSizeClass="h-[136px] w-[166px] sm:h-[178px] sm:w-[224px] lg:h-[202px] lg:w-[258px]"
          onInspect={onInspect}
        />

        {/* Band 3: Lower ribbon drifting Left -> Right and plunging behind the Ocean Waves */}
        <FilmstripBand
          items={bandBottom}
          direction="ltr"
          durationSec={52}
          tiltClass="-rotate-[1.25deg]"
          frameSizeClass="h-[124px] w-[150px] sm:h-[164px] sm:w-[206px] lg:h-[184px] lg:w-[234px]"
          onInspect={onInspect}
        />
      </div>

      {/* FOREGROUND VEILING SKY CLOUDS & ATMOSPHERIC MIST SOFTLY BRUSHING OVER THE RIBBON */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {/* Top-left silky cloud wisp softly veiling Band 1 left fold */}
        <div
          className="animate-cloud-a absolute -top-10 -left-16 w-[250px] opacity-82 sm:-left-10 sm:w-[370px]"
          style={{ animationDuration: "32s" }}
        >
          <SoftCloud idPrefix="ribbon-cl-tl" className="h-auto w-full" />
        </div>

        {/* Mid-right sunlit backlit cloud brushing across Band 1-2 bend */}
        <div
          className="animate-cloud-b absolute top-[22%] -right-20 w-[260px] opacity-78 sm:-right-12 sm:w-[390px]"
          style={{ animationDuration: "38s" }}
        >
          <SoftCloud idPrefix="ribbon-cl-mr" backlit className="h-auto w-full" />
        </div>

        {/* Lower-left soft coastal mist veiling Band 2-3 fold */}
        <div
          className="animate-cloud-a absolute bottom-[22%] -left-20 w-[240px] opacity-72 sm:-left-10 sm:w-[350px]"
          style={{ animationDuration: "34s", animationDelay: "3s" }}
        >
          <SoftCloud idPrefix="ribbon-cl-bl" className="h-auto w-full" />
        </div>

        {/* Subtle warm atmospheric sky mist along bottom so Band 3 melts into the ocean surface waves */}
        <div
          className="absolute inset-x-0 bottom-0 h-28 sm:h-36"
          style={{
            background:
              "linear-gradient(180deg, rgba(218,238,231,0) 0%, rgba(218,238,231,0.52) 60%, rgba(168,216,204,0.85) 100%)",
          }}
        />
      </div>
    </motion.div>
  );
}
