"use client";

import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  X,
  InstagramLogo,
  EnvelopeSimple,
} from "@phosphor-icons/react";
import {
  DEFAULT_BIO_LETTER,
  type BioLetterSettings,
} from "@/data/artworks";

interface BioLetterModalProps {
  open: boolean;
  bio?: BioLetterSettings;
  brandName?: string;
  instagramUrl?: string;
  contactEmail?: string;
  onClose: () => void;
}

const SILK_UNFURL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SILK_REFURL_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];

/**
 * V51 Clean Floating Sea-Dampened Archival Bio Letter:
 * - Clean editorial letter face (zero eyebrow/role/location clutter).
 * - True pixel-locked synchronized scroll unfurl: top & bottom 3D rolled parchment cylinders
 *   start pressed together as a single sealed scroll with a terracotta ribbon clasp, then
 *   silky-smoothly unroll outward (height: 0 -> auto) while settling from a gentle 3D pitch.
 * - Reverse close rolls both cylinders cleanly back together before sinking back to the bottle.
 */
export function BioLetterModal({
  open,
  bio,
  brandName,
  instagramUrl,
  contactEmail,
  onClose,
}: BioLetterModalProps) {
  const reduce = useReducedMotion();

  const letter: BioLetterSettings = {
    ...DEFAULT_BIO_LETTER,
    ...(bio || {}),
    greeting:
      bio?.greeting ||
      (brandName ? `Hello, I'm ${brandName}` : DEFAULT_BIO_LETTER.greeting),
    specialties:
      bio?.specialties && Array.isArray(bio.specialties)
        ? bio.specialties
        : DEFAULT_BIO_LETTER.specialties,
  };

  const paragraphs = letter.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bio-letter-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0.14 : 0.36, ease: "easeOut" }}
          onClick={onClose}
          style={{ perspective: 1200 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041b2c]/36 px-4 py-8 backdrop-blur-[2.5px] sm:px-6"
        >
          {/* Floating Parchment Scroll Stage (bounded centered sheet, never full-screen) */}
          <motion.div
            initial={
              reduce
                ? { opacity: 0, scale: 0.96 }
                : {
                    opacity: 0,
                    y: 54,
                    scale: 0.86,
                    rotateZ: -4.5,
                    rotateX: 14,
                  }
            }
            animate={
              reduce
                ? { opacity: 1, scale: 1 }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    rotateZ: -0.35,
                    rotateX: 0,
                  }
            }
            exit={
              reduce
                ? { opacity: 0, scale: 0.96 }
                : {
                    opacity: 0,
                    y: 44,
                    scale: 0.84,
                    rotateZ: 3,
                    rotateX: 10,
                  }
            }
            transition={{
              duration: reduce ? 0.16 : 0.62,
              ease: SILK_UNFURL_EASE,
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[530px] will-change-transform sm:max-w-[560px]"
          >
            {/* Gentle hovering buoyancy wrapper while open */}
            <div className={reduce ? "" : "animate-parchment-float-idle"}>
              {/* TOP ROLLED PARCHMENT CYLINDER (pixel-locked to top edge of unfurling paper!) */}
              <div
                aria-hidden="true"
                className="relative z-20 mx-[-7px] h-[19px] rounded-full border border-[#b49b74]/58 shadow-[0_6px_14px_-4px_rgba(12,34,48,0.34),inset_0_2px_4px_rgba(255,252,244,0.88),inset_0_-4px_6px_rgba(138,108,68,0.36)] sm:mx-[-11px] sm:h-[21px]"
                style={{
                  background:
                    "linear-gradient(180deg, #dfcda9 0%, #fbf5e7 34%, #efe0c2 68%, #bfa379 100%)",
                }}
              >
                <span className="absolute top-[2px] bottom-[2px] left-1.5 w-2.5 rounded-full bg-[#b99b70]/75 shadow-[inset_1px_0_2px_rgba(74,52,28,0.45)]" />
                <span className="absolute top-[2px] right-1.5 bottom-[2px] w-2.5 rounded-full bg-[#b99b70]/75 shadow-[inset_-1px_0_2px_rgba(74,52,28,0.45)]" />
                <span className="absolute top-[3px] right-[16%] left-[12%] h-[2px] rounded-full bg-white/70" />
              </div>

              {/* TRUE SYNCHRONIZED UNFURLING PAPER BODY (height: 0 -> auto keeps rollers glued to paper edges!) */}
              <motion.div
                initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0.92 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : {
                        height: 0,
                        opacity: 0.85,
                        transition: {
                          height: { duration: 0.42, delay: 0.08, ease: SILK_REFURL_EASE },
                          opacity: { duration: 0.36, delay: 0.14, ease: "easeIn" },
                        },
                      }
                }
                transition={{
                  height: {
                    duration: reduce ? 0.16 : 0.72,
                    delay: reduce ? 0 : 0.12,
                    ease: SILK_UNFURL_EASE,
                  },
                  opacity: { duration: reduce ? 0.12 : 0.24, ease: "easeOut" },
                }}
                className="damp-parchment-sheet relative z-10 -my-[7px] overflow-hidden border-x border-[#b89f78]/48 shadow-[0_28px_68px_-16px_rgba(3,20,34,0.58),0_0_30px_-6px_rgba(148,228,248,0.20)]"
              >
                {/* SVG OVERLAY: SEA-DAMPENED WATER-STAIN MARGINS ("BASAH-BASAH DIKIT") + 5 GLISTENING 3D DROPLETS */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 560 480"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full"
                >
                  <defs>
                    <radialGradient id="dampStainTR" cx="88%" cy="10%" r="34%">
                      <stop offset="0%" stopColor="#8dbcc9" stopOpacity="0.22" />
                      <stop offset="46%" stopColor="#bca47d" stopOpacity="0.18" />
                      <stop offset="76%" stopColor="#a2865c" stopOpacity="0.24" />
                      <stop offset="84%" stopColor="#947850" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#f5ecda" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="dampStainBL" cx="8%" cy="90%" r="38%">
                      <stop offset="0%" stopColor="#7eb8c9" stopOpacity="0.24" />
                      <stop offset="52%" stopColor="#b89f76" stopOpacity="0.17" />
                      <stop offset="80%" stopColor="#9e825a" stopOpacity="0.25" />
                      <stop offset="88%" stopColor="#967a52" stopOpacity="0.05" />
                      <stop offset="100%" stopColor="#f5ecda" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="dampStainMR" cx="96%" cy="68%" r="22%">
                      <stop offset="0%" stopColor="#8ac2d1" stopOpacity="0.18" />
                      <stop offset="68%" stopColor="#b79f78" stopOpacity="0.16" />
                      <stop offset="82%" stopColor="#a4885e" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#f5ecda" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="paperDropletFill" cx="34%" cy="30%" r="68%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                      <stop offset="35%" stopColor="#e4f9ff" stopOpacity="0.46" />
                      <stop offset="76%" stopColor="#9ed5e4" stopOpacity="0.26" />
                      <stop offset="100%" stopColor="#6a9fae" stopOpacity="0.42" />
                    </radialGradient>
                  </defs>

                  <path
                    d="M 356,0 L 560,0 L 560,176 C 520,166 486,148 456,116 C 424,82 394,44 356,0 Z"
                    fill="url(#dampStainTR)"
                  />
                  <path
                    d="M 0,290 C 36,308 74,338 106,376 C 138,414 184,438 236,480 L 0,480 Z"
                    fill="url(#dampStainBL)"
                  />
                  <path
                    d="M 560,234 C 516,262 494,300 504,342 C 512,374 532,394 560,414 Z"
                    fill="url(#dampStainMR)"
                  />

                  <path
                    d="M 382,0 C 414,40 442,74 472,102 C 498,126 528,142 560,150"
                    fill="none"
                    stroke="#9f835a"
                    strokeOpacity="0.22"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M 0,320 C 34,336 68,362 98,394 C 128,426 166,450 206,480"
                    fill="none"
                    stroke="#9a7f58"
                    strokeOpacity="0.20"
                    strokeWidth="1.2"
                  />

                  {/* 5 Glistening 3D Sea-Water Droplets resting along the paper margins */}
                  {[
                    { cx: 486, cy: 48, rx: 6.2, ry: 5.4, rot: -18 },
                    { cx: 516, cy: 80, rx: 3.8, ry: 3.4, rot: 12 },
                    { cx: 46, cy: 396, rx: 5.8, ry: 5.0, rot: 22 },
                    { cx: 80, cy: 428, rx: 3.4, ry: 3.1, rot: -10 },
                    { cx: 518, cy: 340, rx: 4.4, ry: 3.9, rot: 14 },
                  ].map((d, i) => (
                    <g key={i} transform={`rotate(${d.rot} ${d.cx} ${d.cy})`}>
                      <ellipse
                        cx={d.cx + 1.2}
                        cy={d.cy + 1.7}
                        rx={d.rx * 0.96}
                        ry={d.ry * 0.92}
                        fill="#5d4b33"
                        fillOpacity="0.22"
                      />
                      <ellipse
                        cx={d.cx}
                        cy={d.cy}
                        rx={d.rx}
                        ry={d.ry}
                        fill="url(#paperDropletFill)"
                        stroke="#ffffff"
                        strokeOpacity="0.65"
                        strokeWidth="0.7"
                      />
                      <circle
                        cx={d.cx - d.rx * 0.34}
                        cy={d.cy - d.ry * 0.30}
                        r={Math.max(1.0, d.rx * 0.24)}
                        fill="#ffffff"
                        fillOpacity="0.94"
                      />
                      <circle
                        cx={d.cx + d.rx * 0.30}
                        cy={d.cy + d.ry * 0.30}
                        r={Math.max(0.8, d.rx * 0.18)}
                        fill="#fff8e0"
                        fillOpacity="0.72"
                      />
                    </g>
                  ))}
                </svg>

                {/* Top & bottom cylindrical roll crease shadows */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-8 bg-gradient-to-b from-[#7a5f3b]/24 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-[#7a5f3b]/24 to-transparent"
                />

                {/* Subtle hairline archival frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3.5 z-10 rounded-[2px] border border-[#9e835c]/26 sm:inset-4.5"
                />

                {/* Close button in upper-right corner */}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close bio letter and return to bottle"
                  className="absolute top-5 right-5 z-30 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#8c724d]/28 bg-[#faf4e8]/85 text-[#344d5c] transition-all hover:border-[#156982] hover:bg-white hover:text-[#0b344a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#156982] sm:top-6 sm:right-6"
                >
                  <X size={15} weight="bold" />
                </button>

                {/* SCROLLABLE LETTER CONTENT with silky staggered ink reveal */}
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reduce
                      ? undefined
                      : {
                          opacity: 0,
                          y: -4,
                          transition: { duration: 0.14, ease: "easeIn" },
                        }
                  }
                  transition={{
                    duration: reduce ? 0.12 : 0.46,
                    delay: reduce ? 0 : 0.30,
                    ease: SILK_UNFURL_EASE,
                  }}
                  className="no-scrollbar relative z-20 max-h-[70dvh] overflow-y-auto px-7 py-8 sm:px-10 sm:py-9"
                >
                  {/* Clean Greeting / Artist Heading (zero eyebrow or role/location lines) */}
                  <h2
                    id="bio-letter-heading"
                    className="pr-8 font-display text-3xl font-medium leading-[1.14] tracking-tight text-[#112c3c] sm:text-[2.2rem]"
                  >
                    {letter.greeting}
                  </h2>

                  {/* Delicate ink divider */}
                  <div
                    aria-hidden="true"
                    className="mt-3.5 h-px w-16 bg-gradient-to-r from-[#d4803d]/78 via-[#a6895f]/45 to-transparent"
                  />

                  {/* Multi-paragraph Artist Bio */}
                  <div className="mt-5 space-y-3.5 text-[13.5px] leading-[1.78] text-[#1d3948] sm:text-[14.5px]">
                    {paragraphs.map((para, idx) => (
                      <p key={idx} className="whitespace-pre-line">
                        {para}
                      </p>
                    ))}
                  </div>

                  {/* Optional Specialty Tags */}
                  {letter.specialties.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {letter.specialties.map((tag, idx) => (
                        <span
                          key={`${tag}-${idx}`}
                          className="rounded-full border border-[#196c84]/22 bg-[#e8f4f7]/65 px-2.5 py-0.5 text-[11px] font-medium text-[#154c61]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Signature, Wax Seal & Optional Social/Contact Footer */}
                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#9e835c]/24 pt-5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f5be96]/70 bg-gradient-to-br from-[#de7946] via-[#c85e32] to-[#9b411f] text-[#fff2e4] shadow-[0_3px_10px_-2px_rgba(120,46,20,0.48),inset_0_1px_2px_rgba(255,232,212,0.55)]"
                      >
                        <span className="font-display text-sm italic">
                          {(brandName || letter.signature || "F")
                            .trim()
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      </span>
                      <div>
                        <p className="font-display text-xl italic leading-tight text-[#143040]">
                          {letter.signature}
                        </p>
                        {(instagramUrl || contactEmail) && (
                          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#1d647a]">
                            {instagramUrl && (
                              <a
                                href={instagramUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 transition-colors hover:text-[#0d3b4e]"
                              >
                                <InstagramLogo size={13} weight="light" />
                                <span>Instagram</span>
                              </a>
                            )}
                            {contactEmail && (
                              <a
                                href={`mailto:${contactEmail}`}
                                className="inline-flex items-center gap-1 transition-colors hover:text-[#0d3b4e]"
                              >
                                <EnvelopeSimple size={13} weight="light" />
                                <span>Email</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#8f744e]/32 bg-[#fbf5e9]/85 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-[#244354] shadow-2xs transition-all hover:border-[#156982] hover:bg-white hover:text-[#0c3549] active:scale-95"
                    >
                      <span>Roll &amp; Return</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>

              {/* BOTTOM ROLLED PARCHMENT CYLINDER (pixel-locked to bottom edge of unfurling paper!) */}
              <div
                aria-hidden="true"
                className="relative z-20 mx-[-7px] h-[19px] rounded-full border border-[#b49b74]/58 shadow-[0_12px_24px_-6px_rgba(6,24,38,0.44),inset_0_2px_4px_rgba(255,252,244,0.84),inset_0_-4px_6px_rgba(138,108,68,0.38)] sm:mx-[-11px] sm:h-[21px]"
                style={{
                  background:
                    "linear-gradient(180deg, #dfcda9 0%, #f8f0df 36%, #ebdcbe 70%, #b89b70 100%)",
                }}
              >
                <span className="absolute top-[2px] bottom-[2px] left-1.5 w-2.5 rounded-full bg-[#b99b70]/75 shadow-[inset_1px_0_2px_rgba(74,52,28,0.45)]" />
                <span className="absolute top-[2px] right-1.5 bottom-[2px] w-2.5 rounded-full bg-[#b99b70]/75 shadow-[inset_-1px_0_2px_rgba(74,52,28,0.45)]" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
