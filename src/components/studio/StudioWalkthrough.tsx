"use client";

import { useState } from "react";
import {
  X,
  UploadSimple,
  Palette,
  Layout,
  SlidersHorizontal,
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkle,
} from "@phosphor-icons/react";

interface StudioWalkthroughProps {
  open: boolean;
  onClose: () => void;
  onStartAddArtwork?: () => void;
}

const STEPS = [
  {
    id: "upload",
    eyebrow: "Step 1 of 4",
    title: "Upload Artwork & Auto-Detect Palette",
    summary:
      "Drag and drop any JPG, PNG, WebP, or AVIF image from your computer or phone. Studio handles optimization and color analysis for you automatically.",
    icon: UploadSimple,
    highlights: [
      {
        label: "Smart Web Optimization",
        detail:
          "Large scans or Procreate exports are resized in-browser under 1800px so your gallery loads fast on mobile without losing painterly detail.",
      },
      {
        label: "Automatic 4-Pigment Palette",
        detail:
          "As soon as you drop an image (or click Auto-Detect on a URL), Studio extracts Highlight, Midtone, Deep Ink, and Accent colors for the Lightbox.",
      },
      {
        label: "Natural Frame Detection",
        detail:
          "Portrait, landscape, square, and tall bookmark aspect ratios are suggested automatically from your image dimensions.",
      },
    ],
  },
  {
    id: "metadata",
    eyebrow: "Step 2 of 4",
    title: "Fill Details, Category & Frame Ratio",
    summary:
      "Every artwork has clean museum metadata displayed beneath each plate and inside the full-screen Inspection Lightbox.",
    icon: Palette,
    highlights: [
      {
        label: "Category Filter (Archive Tabs)",
        detail:
          "Choose Posters, Panoramas, Studies, or Bookmarks. Visitors use these tabs to filter your collection in the deep-ocean Archive.",
      },
      {
        label: "Frame Ratio",
        detail:
          "Pick 3:4 Poster, 16:9 Panoramic Spread, 16:9 Study, 9:16 Vertical Bookmark, or 1:1 Square Plate to match your composition.",
      },
      {
        label: "Series, Medium, Dimensions & Notes",
        detail:
          "Add the story behind your artwork, paper/paint medium, and size so collectors and viewers see full context on click.",
      },
    ],
  },
  {
    id: "placement",
    eyebrow: "Step 3 of 4",
    title: "Choose Homepage Placements with Live Preview",
    summary:
      "Your portfolio descends from sunlit sky to deep seabed. Toggle checkboxes to curate where each piece appears, and watch the Live Gallery Preview update in real time.",
    icon: Layout,
    highlights: [
      {
        label: "Hero Poster (Primary Anchor)",
        detail:
          "Pins one signature piece to the top-left Hero Triptych and sets it as the hardcover of the interactive Printed Folio book.",
      },
      {
        label: "Panoramic Spreads",
        detail:
          "Places wide illustrations in the staggered 2-column Spreads gallery and adds them as turnable pages inside the Printed Folio.",
      },
      {
        label: "Vertical Bookmarks & Archive",
        detail:
          "Bookmarks appear as 9:16 vertical strips beside the Printed Folio. Every artwork always appears automatically in the Archive section.",
      },
    ],
  },
  {
    id: "publish",
    eyebrow: "Step 4 of 4",
    title: "Reorder, Customize Site Copy & Publish Live",
    summary:
      "You control both your artworks and all editorial headings from one workspace. Every save goes live in seconds.",
    icon: SlidersHorizontal,
    highlights: [
      {
        label: "Reorder & Duplicate",
        detail:
          "Use the Up/Down arrow buttons on each artwork row to arrange your Archive sequence, or duplicate an item as a template for a new series.",
      },
      {
        label: "Edit Site Copy Tab",
        detail:
          "Switch to the Site Copy tab to customize your brand title, Hero headline (including the italic sea-green accent word), section headings, and footer tagline.",
      },
      {
        label: "Instant Vercel Blob Sync",
        detail:
          "Every save stores your data securely in Vercel Blob and immediately refreshes portofolio-seni.vercel.app with zero rebuild wait.",
      },
    ],
  },
];

export function StudioWalkthrough({
  open,
  onClose,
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
        {/* Top Banner with Ocean Tint */}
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

          {/* Clickable Progress Bar */}
          <div className="mt-4 grid grid-cols-4 gap-2">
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

        {/* Step Content */}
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

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#082e29]/12 bg-[#f3faf7] px-6 py-4 sm:px-7">
          <button
            type="button"
            onClick={handleClose}
            className="text-xs font-medium text-[#3a6860] transition-colors hover:text-[#082e29]"
          >
            Skip guide
          </button>

          <div className="flex items-center gap-2.5">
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
              <div className="flex items-center gap-2">
                {onStartAddArtwork && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onStartAddArtwork();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e48a3b] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#cf772b]"
                  >
                    <span>Add Artwork Now</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#136d5f] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0e574c]"
                >
                  <Check size={14} weight="bold" />
                  <span>Done</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
