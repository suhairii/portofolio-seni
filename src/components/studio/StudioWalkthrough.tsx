"use client";

import { useState } from "react";
import {
  X,
  Layout,
  Slideshow,
  UploadSimple,
  BookOpen,
  SlidersHorizontal,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkle,
} from "@phosphor-icons/react";

interface StudioWalkthroughProps {
  open: boolean;
  onClose: () => void;
  onStartSections?: () => void;
  onStartHero?: () => void;
  onStartAddArtwork?: () => void;
}

const STEPS = [
  {
    id: "hero",
    eyebrow: "Step 1 of 5",
    title: "Customize Your Hero Showcase (6 Modes)",
    summary:
      "Open Hero & Site to transform the very top of your portfolio whenever you like, from a 3-plate triptych to an Interactive Art Book or Side-Sliding Carousel.",
    icon: BookOpen,
    highlights: [
      {
        label: "6 Hero Showcase Modes",
        detail:
          "Switch freely between Editorial Triptych, Interactive Art Book, Horizontal Slide Carousel, Asymmetric Spotlight, 4-Plate Strip, or Minimal Sky Masthead.",
      },
      {
        label: "Masthead Alignment & Ambience",
        detail:
          "Choose Split, Left, or Centered typography, curate featured Hero artworks, and toggle sky clouds, marine life, tap calligraphy brush, or seabed coral.",
      },
    ],
  },
  {
    id: "sections",
    eyebrow: "Step 2 of 5",
    title: "Build Unlimited Sections & Sub-Groups",
    summary:
      "Open Sections & Layout to create, rename, reorder, hide, or delete exhibition rooms and sub-groups with live homepage blueprint preview.",
    icon: Layout,
    highlights: [
      {
        label: "8 Exhibition Layout Engines",
        detail:
          "Assign any section to Horizontal Sub-Group Deck, Horizontal Rails, Cinematic Center Carousel, Open Exhibition Book, Hardcover Folio & Strips, Spotlight + Filmstrip, Staggered Spreads, or Curated Grid.",
      },
      {
        label: "Custom Sub-Groups & Slide Order",
        detail:
          "Group pieces into Colored Pencil, Black and White Pencil, Watercolor, Shirts Design, Infographic, Buildings & Goods, or any custom series you add.",
      },
    ],
  },
  {
    id: "animations",
    eyebrow: "Step 3 of 5",
    title: "Choose Side-Slide & Scroll Animations",
    summary:
      "Every sliding section and Hero carousel lets you pick and live-test your favorite motion style right inside Studio.",
    icon: Slideshow,
    highlights: [
      {
        label: "12 Side-Slide Transition Models",
        detail:
          "Test 4 Book & Paper turns (Hardcover Page Flip, Orihon Accordion Fold, Archival Sheet Lift, Center Folio Unfold), 4 3D Cards & Cube models (3D Coverflow, Card Deck Fan, Gallery Cube Turn, Tactile Spring), and 4 Ocean & Editorial reveals right inside Studio.",
      },
      {
        label: "5 Scroll Reveal Presets & Optional Auto-Slide",
        detail:
          "Pair each section with Archival Curtain, Tide Rise, Current Drift, Depth Focus, or Instant Calm, plus an optional 5s / 8s / 12s auto-slide timer.",
      },
    ],
  },
  {
    id: "upload",
    eyebrow: "Step 4 of 5",
    title: "Upload Artworks & Auto-Detect 4 Pigments",
    summary:
      "Drop JPG, PNG, WebP, or AVIF artworks in the Artworks tab. Studio optimizes resolution and extracts colors automatically.",
    icon: UploadSimple,
    highlights: [
      {
        label: "Automatic 4-Pigment Palette",
        detail:
          "Highlight, Midtone, Deep Ink, and Accent pigments are extracted automatically on upload (or via Auto-Detect from Image on URLs) for the Lightbox.",
      },
      {
        label: "Inline Sub-Groups & Live Preview",
        detail:
          "Assign Section & Sub-Group (or create a new sub-group inline) while inspecting the real-time Section, Hero, and Lightbox preview side by side.",
      },
    ],
  },
  {
    id: "publish",
    eyebrow: "Step 5 of 5",
    title: "Instant Live Publishing & JSON Backup",
    summary:
      "Every save updates portofolio-seni.vercel.app instantly through Vercel Blob without waiting for a code redeploy.",
    icon: SlidersHorizontal,
    highlights: [
      {
        label: "Safe Non-Destructive Editing",
        detail:
          "Hiding or removing a section keeps your uploaded images intact in your library, and Export JSON Backup lets you save a local copy anytime.",
      },
      {
        label: "Optional Footer Contact Links",
        detail:
          "Add your Instagram URL or Email in Hero & Site whenever you want subtle exhibition links to appear in the footer.",
      },
    ],
  },
];

export function StudioWalkthrough({
  open,
  onClose,
  onStartSections,
  onStartHero,
  onStartAddArtwork,
}: StudioWalkthroughProps) {
  const [stepIndex, setStepIndex] = useState(0);

  if (!open) return null;

  const step = STEPS[stepIndex];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  const handleClose = () => {
    setStepIndex(0);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Walkthrough Guide"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#082e29]/50 p-4 backdrop-blur-sm sm:p-6"
      onClick={handleClose}
    >
      <div
        className="relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#082e29]/15 bg-[#f7fcfa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative border-b border-[#082e29]/12 px-6 py-5 sm:px-7"
          style={{
            background:
              "linear-gradient(135deg, #e2f3ec 0%, #f5fbf9 60%, #edf7f4 100%)",
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#136d5f] text-white shadow-xs">
                <Icon size={20} weight="light" />
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#136d5f]">
                  <Sparkle size={12} weight="fill" />
                  <span>Studio Walkthrough · {step.eyebrow}</span>
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-medium text-[#082e29] sm:text-[1.75rem]">
                  {step.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close walkthrough"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#082e29]/15 bg-white text-[#082e29] transition-colors hover:border-[#136d5f]"
            >
              <X size={16} weight="light" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {STEPS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Go to ${item.eyebrow}`}
                className="group flex flex-col gap-1 text-left"
              >
                <span
                  className={`h-1.5 w-full rounded-full transition-colors ${
                    idx <= stepIndex
                      ? "bg-[#136d5f]"
                      : "bg-[#082e29]/12 group-hover:bg-[#082e29]/25"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-7">
          <p className="text-sm leading-relaxed text-[#2b5b53]">
            {step.summary}
          </p>

          <div className="mt-5 space-y-3">
            {step.highlights.map((item, idx) => (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-xl border border-[#082e29]/10 bg-white p-4"
              >
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e2f3ec] font-mono text-[11px] font-semibold text-[#136d5f]">
                  0{idx + 1}
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-[#082e29]">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#3a6860]">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#082e29]/12 bg-[#f3faf7] px-6 py-4 sm:px-7">
          <button
            type="button"
            onClick={handleClose}
            className="text-xs font-medium text-[#3a6860] transition-colors hover:text-[#082e29]"
          >
            Skip guide
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#082e29]/18 bg-white px-4 py-2 text-xs font-medium text-[#082e29] transition-colors hover:border-[#136d5f]"
              >
                <ArrowLeft size={14} weight="light" />
                <span>Previous</span>
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() =>
                  setStepIndex((i) => Math.min(STEPS.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#136d5f] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0e574c]"
              >
                <span>Next Step</span>
                <ArrowRight size={14} weight="bold" />
              </button>
            ) : (
              <>
                {onStartHero && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onStartHero();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#136d5f]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#136d5f] transition-colors hover:bg-[#edf7f4]"
                  >
                    <span>Hero Studio</span>
                  </button>
                )}
                {onStartSections && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onStartSections();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#136d5f]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#136d5f] transition-colors hover:bg-[#edf7f4]"
                  >
                    <span>Sections &amp; Motion</span>
                  </button>
                )}
                {onStartAddArtwork && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onStartAddArtwork();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e48a3b] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#cf772b]"
                  >
                    <span>Add Artwork</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#136d5f] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0e574c]"
                >
                  <Check size={14} weight="bold" />
                  <span>Done</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
