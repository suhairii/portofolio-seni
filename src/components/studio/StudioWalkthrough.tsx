"use client";

import { useState } from "react";
import {
  X,
  Layout,
  Slideshow,
  UploadSimple,
  Eye,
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
  onStartAddArtwork?: () => void;
}

const STEPS = [
  {
    id: "sections",
    eyebrow: "Step 1 of 5",
    title: "Build Unlimited Sections & Sub-Groups",
    summary:
      "Your homepage structure is completely dynamic. Open the Sections & Layout tab to create, rename, reorder, hide, or delete exhibition rooms anytime.",
    icon: Layout,
    highlights: [
      {
        label: "Major Exhibition Sections",
        detail:
          "Group your work into Traditional Arts, Digital Arts, Archive, or any new custom room you imagine. Top Navbar links update automatically.",
      },
      {
        label: "Custom Sub-Groups Inside Each Section",
        detail:
          "Add sub-groups like Colored Pencil, Black and White Pencil, and Watercolor inside Traditional Arts, or Shirts Design, Infographic, and Buildings & Goods inside Digital Arts.",
      },
      {
        label: "Zero-Risk Editing",
        detail:
          "Deleting or hiding a section never deletes your uploaded artworks. Every piece stays safe in your library so you can reassign it anytime.",
      },
    ],
  },
  {
    id: "layouts",
    eyebrow: "Step 2 of 5",
    title: "Slide Sub-Groups Sideways & Choose Layouts",
    summary:
      "Every section has its own selectable layout engine, card ratio, column density, and automatic ocean-depth contrast.",
    icon: Slideshow,
    highlights: [
      {
        label: "Horizontal Sub-Group Deck (Default)",
        detail:
          "Visitors click sub-group tabs, press left/right arrows, or swipe sideways to glide smoothly between Colored Pencil, Black and White Pencil, and Watercolor.",
      },
      {
        label: "Horizontal Rails per Group",
        detail:
          "Prefer showing every sub-group heading stacked at once? Switch to Horizontal Rails so each sub-group has its own side-scrolling artwork track.",
      },
      {
        label: "Staggered Spreads, Printed Folio & Curated Grid",
        detail:
          "Mix layout families across sections and watch the Live Homepage Blueprint update instantly on the right before you hit Publish Layout.",
      },
    ],
  },
  {
    id: "upload",
    eyebrow: "Step 3 of 5",
    title: "Upload Artworks & Auto-Detect Pigment Palette",
    summary:
      "Drag and drop JPG, PNG, WebP, or AVIF files from desktop or mobile. Studio optimizes size and extracts colors automatically.",
    icon: UploadSimple,
    highlights: [
      {
        label: "Automatic 4-Pigment Detection",
        detail:
          "Highlight, Midtone, Deep Ink, and Accent colors are sampled automatically on upload (or via Auto-Detect from Image for pasted URLs) and displayed in the Lightbox.",
      },
      {
        label: "Assign Section & Create Sub-Groups Inline",
        detail:
          "Pick the artwork's major section and sub-group right in the modal, or click + New Sub-Group without leaving your upload flow.",
      },
      {
        label: "Independent Hero Spotlight",
        detail:
          "Pin any work to the top Hero Board (Primary Poster, Top-Right, or Bottom-Right) while keeping it cleanly organized in its section and sub-group.",
      },
    ],
  },
  {
    id: "preview",
    eyebrow: "Step 4 of 5",
    title: "Inspect with Real-Time Live Gallery Preview",
    summary:
      "Never guess how an artwork or layout change will look. Both the Artwork Modal and Sections & Layout Builder include real-time ocean previews.",
    icon: Eye,
    highlights: [
      {
        label: "Section, Hero & Lightbox Preview Tabs",
        detail:
          "Switch preview tabs inside the artwork editor to inspect how your piece sits inside its sub-group, Hero Triptych, and deep-water Lightbox card.",
      },
      {
        label: "Interactive Mini Ocean Blueprint",
        detail:
          "In Sections & Layout, click sub-group pills right inside the blueprint preview to verify navigation labels, slide order, and ink contrast.",
      },
    ],
  },
  {
    id: "publish",
    eyebrow: "Step 5 of 5",
    title: "Customize Site Copy, Backup & Instant Publish",
    summary:
      "Use the Site & Hero tab to tune your brand name, Hero composition (3-Plate Triptych, Single Spotlight, or Minimal), and footer tagline.",
    icon: SlidersHorizontal,
    highlights: [
      {
        label: "Instant Live Sync via Vercel Blob",
        detail:
          "Every publish saves straight to Vercel Blob and updates portofolio-seni.vercel.app immediately without any code deploy.",
      },
      {
        label: "One-Click JSON Backup",
        detail:
          "Download a complete backup snapshot of your sections, settings, and artwork catalog anytime from Site & Hero.",
      },
    ],
  },
];

export function StudioWalkthrough({
  open,
  onClose,
  onStartSections,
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
        {/* Header */}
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

        {/* Step Body */}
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
                {onStartSections && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onStartSections();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#136d5f]/30 bg-white px-4 py-2 text-xs font-semibold text-[#136d5f] transition-colors hover:bg-[#edf7f4]"
                  >
                    <span>Open Sections Builder</span>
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
