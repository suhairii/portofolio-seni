"use client";

import { useState, useRef, useEffect } from "react";
import {
  X,
  UploadSimple,
  SpinnerGap,
  Check,
  Sparkle,
  Eyedropper,
  Question,
  Eye,
  PencilSimple,
  Plus,
  ArrowCounterClockwise,
  ArrowClockwise,
} from "@phosphor-icons/react";
import {
  FORMAT_ASPECT_MAP,
  slugifyId,
  type Artwork,
  type ArtworkFormat,
  type HeroSlot,
  type PortfolioSection,
  type SiteSettings,
} from "@/data/artworks";
import {
  extractPaletteFromUrl,
  prepareArtworkImage,
} from "@/lib/image-client";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";
import {
  PlacementLivePreview,
  type PreviewTab,
} from "@/components/studio/PlacementLivePreview";

interface ArtworkFormModalProps {
  open: boolean;
  initialArtwork: Artwork | null;
  site: SiteSettings;
  sections: PortfolioSection[];
  existingArtworks: Artwork[];
  saving: boolean;
  onClose: () => void;
  onOpenWalkthrough: () => void;
  onQuickAddGroup: (sectionId: string, groupTitle: string) => Promise<string | null>;
  onSubmit: (artwork: Artwork) => Promise<void>;
}

const FORMATS: Array<{ value: ArtworkFormat; label: string }> = [
  { value: "poster", label: "Portrait Poster (3:4)" },
  { value: "spread", label: "Panoramic Spread (16:9)" },
  { value: "study", label: "Study Sheet (16:9)" },
  { value: "bookmark", label: "Vertical Strip (9:16)" },
  { value: "square", label: "Square Plate (1:1)" },
];

const HERO_SLOTS: Array<{ value: "" | HeroSlot; label: string }> = [
  { value: "", label: "Not pinned in Hero" },
  { value: "poster", label: "Hero Primary Poster (Left)" },
  { value: "study", label: "Hero Top-Right Plate" },
  { value: "spread", label: "Hero Bottom-Right Plate" },
];

const SWATCH_ROLES = ["Highlight", "Midtone", "Deep Ink", "Accent"];

function createBlankArtwork(sections: PortfolioSection[]): Artwork {
  const defaultSec =
    sections.find((s) => s.source === "section") ?? sections[0];
  const defaultGrp = defaultSec?.groups[0];

  return {
    id: `work-${Date.now()}`,
    title: "",
    series: defaultGrp?.title || "",
    category: "Posters",
    format: "poster",
    year: String(new Date().getFullYear()),
    medium: "",
    dimensions: "",
    image: "",
    aspectClass: FORMAT_ASPECT_MAP.poster,
    description: "",
    palette: ["#D2E0E3", "#6FAAB0", "#1E5966", "#DF8334"],
    rotation: 0,
    sectionId: defaultSec?.id,
    groupId: defaultGrp?.id,
    heroSlot: null,
    featuredInHero: false,
    featuredInSpreads: false,
    featuredInBookmarks: false,
    featuredInBook: false,
  };
}

export function ArtworkFormModal({
  open,
  initialArtwork,
  site,
  sections,
  existingArtworks,
  saving,
  onClose,
  onOpenWalkthrough,
  onQuickAddGroup,
  onSubmit,
}: ArtworkFormModalProps) {
  const [form, setForm] = useState<Artwork>(() => createBlankArtwork(sections));
  const [uploading, setUploading] = useState(false);
  const [detectingPalette, setDetectingPalette] = useState(false);
  const [paletteStatus, setPaletteStatus] = useState<string>("");
  const [uploadInfo, setUploadInfo] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const [previewTab, setPreviewTab] = useState<PreviewTab>("section");
  const [mobilePane, setMobilePane] = useState<"form" | "preview">("form");
  const [inlineGroupOpen, setInlineGroupOpen] = useState(false);
  const [inlineGroupName, setInlineGroupName] = useState("");
  const [creatingGroup, setCreatingGroup] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const contentSections = sections.filter((s) => s.source === "section");
  const selectedSection = contentSections.find((s) => s.id === form.sectionId);

  useEffect(() => {
    if (!open) return;
    const next = initialArtwork
      ? {
          ...initialArtwork,
          palette: [...initialArtwork.palette] as [
            string,
            string,
            string,
            string
          ],
        }
      : createBlankArtwork(sections);
    setForm(next);
    setPreviewTab("section");
    setMobilePane("form");
    setInlineGroupOpen(false);
    setInlineGroupName("");
    setError("");
    setUploadInfo("");
    setPaletteStatus(initialArtwork ? "" : "Auto-detects on image upload");
  }, [open, initialArtwork, sections]);

  if (!open) return null;

  const isEdit = Boolean(initialArtwork);

  const handleFile = async (file: File) => {
    setError("");
    setUploadInfo("Optimizing image & detecting pigment palette...");
    setUploading(true);
    try {
      const prepared = await prepareArtworkImage(file);

      setForm((prev) => {
        const nextFormat = prev.image ? prev.format : prepared.suggestedFormat;
        return {
          ...prev,
          format: nextFormat,
          aspectClass: FORMAT_ASPECT_MAP[nextFormat],
          palette: prepared.extractedPalette,
        };
      });
      setPaletteStatus("Auto-detected from uploaded artwork");

      const fd = new FormData();
      fd.append("file", prepared.file);

      setUploadInfo("Uploading to Vercel Blob...");
      const res = await fetch("/api/studio/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Image upload failed.");
      }

      setForm((prev) => ({
        ...prev,
        image: data.url!,
        palette: prepared.extractedPalette,
      }));
      setUploadInfo(
        `Uploaded (${prepared.width}x${prepared.height}px, 4 pigments auto-detected)`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
      setUploadInfo("");
    } finally {
      setUploading(false);
    }
  };

  const handleDetectPaletteFromCurrentImage = async (targetUrl?: string) => {
    const url = (targetUrl ?? form.image).trim();
    if (!url) return;
    setDetectingPalette(true);
    try {
      const detected = await extractPaletteFromUrl(url);
      if (detected) {
        setForm((prev) => ({ ...prev, palette: detected }));
        setPaletteStatus("Auto-detected from image");
      } else {
        setPaletteStatus(
          "External host blocks color sampling; adjust swatches manually"
        );
      }
    } finally {
      setDetectingPalette(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) void handleFile(dropped);
  };

  const handlePaletteChange = (idx: number, hex: string) => {
    setForm((prev) => {
      const next = [...prev.palette] as [string, string, string, string];
      next[idx] = hex.toUpperCase();
      return { ...prev, palette: next };
    });
    setPaletteStatus("Custom tuned");
  };

  const handleCreateInlineGroup = async () => {
    if (!form.sectionId || !inlineGroupName.trim()) return;
    setCreatingGroup(true);
    try {
      const newGroupId = await onQuickAddGroup(
        form.sectionId,
        inlineGroupName.trim()
      );
      if (newGroupId) {
        setForm((prev) => ({ ...prev, groupId: newGroupId }));
        setInlineGroupName("");
        setInlineGroupOpen(false);
      }
    } finally {
      setCreatingGroup(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Artwork title is required.");
      setMobilePane("form");
      return;
    }
    if (!form.image.trim()) {
      setError("Please upload an artwork image or enter an image URL.");
      setMobilePane("form");
      return;
    }

    const slugId =
      initialArtwork?.id ||
      `${slugifyId(form.title, "work")}-${String(Date.now()).slice(-4)}`;

    await onSubmit({
      ...form,
      id: slugId,
      aspectClass: FORMAT_ASPECT_MAP[form.format],
      featuredInHero: form.heroSlot === "poster",
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEdit ? "Edit Artwork" : "Add New Artwork"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082e29]/48 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#082e29]/15 bg-[#f7fcfa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#082e29]/12 px-5 py-4 sm:px-7">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#082e29] sm:text-3xl">
              {isEdit ? "Edit Artwork" : "Add New Artwork"}
            </h2>
            <p className="text-xs text-[#3b6a62]">
              Upload your image, assign a section &amp; sub-group, and preview live before publishing.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenWalkthrough}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#082e29]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#136d5f] transition-colors hover:border-[#136d5f]"
            >
              <Question size={14} weight="light" />
              <span>Guide</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#082e29]/15 bg-white text-[#082e29] transition-colors hover:border-[#136d5f]"
            >
              <X size={18} weight="light" />
            </button>
          </div>
        </div>

        {/* Mobile Form / Preview Toggle */}
        <div className="flex border-b border-[#082e29]/10 bg-[#edf7f4] px-5 py-2 lg:hidden">
          <div className="grid w-full grid-cols-2 gap-1 rounded-full border border-[#082e29]/12 bg-white p-1">
            <button
              type="button"
              onClick={() => setMobilePane("form")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium transition-colors ${
                mobilePane === "form"
                  ? "bg-[#136d5f] text-white"
                  : "text-[#245750]"
              }`}
            >
              <PencilSimple size={13} weight="light" />
              <span>Details &amp; Upload</span>
            </button>
            <button
              type="button"
              onClick={() => setMobilePane("preview")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-medium transition-colors ${
                mobilePane === "preview"
                  ? "bg-[#136d5f] text-white"
                  : "text-[#245750]"
              }`}
            >
              <Eye size={13} weight="light" />
              <span>Live Preview</span>
            </button>
          </div>
        </div>

        {/* Split Body */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
            {/* LEFT PANE: FORM INPUTS */}
            <div
              className={`space-y-6 px-5 py-5 sm:px-7 lg:col-span-7 lg:overflow-y-auto ${
                mobilePane === "preview" ? "hidden lg:block" : "block"
              }`}
            >
              {error && (
                <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
                  {error}
                </div>
              )}

              {/* Drag & Drop Image Uploader */}
              <div>
                <label className="block text-xs font-semibold text-[#082e29]">
                  Artwork Image
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className={`mt-2 flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-4 transition-colors sm:flex-row ${
                    dragOver
                      ? "border-[#136d5f] bg-[#e2f3ec]"
                      : "border-[#082e29]/20 bg-[#edf7f4]/70"
                  }`}
                >
                  {form.image ? (
                    <div className="book-paper-surface relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#082e29]/15 p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.image}
                        alt={form.title || "Artwork preview"}
                        style={getArtworkRotationStyle(form.rotation)}
                        className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-200"
                      />
                    </div>
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-md border border-[#082e29]/12 bg-white text-[#245750]">
                      <UploadSimple size={26} weight="light" />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
                    <p className="text-sm font-medium text-[#082e29]">
                      Drop artwork here or browse your device
                    </p>
                    <p className="mt-1 text-xs text-[#3b6a62]">
                      JPG, PNG, WebP, or AVIF. Automatically optimized and detects 4 dominant pigments on upload.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleFile(f);
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-full bg-[#136d5f] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0e574c] disabled:opacity-60"
                      >
                        {uploading ? (
                          <>
                            <SpinnerGap size={15} className="animate-spin" />
                            <span>Uploading...</span>
                          </>
                        ) : (
                          <>
                            <UploadSimple size={15} weight="light" />
                            <span>
                              {form.image ? "Replace Image" : "Choose Image"}
                            </span>
                          </>
                        )}
                      </button>

                      {uploadInfo && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#136d5f]">
                          <Sparkle size={14} weight="light" />
                          {uploadInfo}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional Direct URL Input */}
                <div className="mt-2.5">
                  <label
                    htmlFor="artwork-image-url"
                    className="block text-[11px] font-medium text-[#3b6a62]"
                  >
                    Or paste a direct image URL (palette auto-detects when leaving the field)
                  </label>
                  <input
                    id="artwork-image-url"
                    type="text"
                    value={form.image}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, image: e.target.value }))
                    }
                    onBlur={(e) => {
                      if (e.target.value.trim()) {
                        void handleDetectPaletteFromCurrentImage(
                          e.target.value
                        );
                      }
                    }}
                    placeholder="/artworks/... or https://..."
                    className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                {/* Book Image Rotation Controls */}
                <div className="mt-3 rounded-xl border border-[#082e29]/12 bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#082e29]">
                        Book Image Rotation
                      </p>
                      <p className="text-[11px] text-[#3b6a62]">
                        Rotate sideways photos or fine-straighten how this artwork sits on the book page.
                      </p>
                    </div>
                    <span className="rounded-full bg-[#edf7f4] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#136d5f]">
                      {normalizeRotationDeg(form.rotation) > 0
                        ? `+${normalizeRotationDeg(form.rotation)}`
                        : normalizeRotationDeg(form.rotation)}
                      &deg;
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          rotation: normalizeRotationDeg(
                            (prev.rotation ?? 0) - 90
                          ),
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#082e29]/16 bg-[#f7fcfa] px-3 py-1.5 text-[11px] font-medium text-[#082e29] transition-colors hover:border-[#136d5f]"
                    >
                      <ArrowCounterClockwise size={13} weight="bold" />
                      <span>-90&deg;</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          rotation: normalizeRotationDeg(
                            (prev.rotation ?? 0) + 90
                          ),
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#082e29]/16 bg-[#f7fcfa] px-3 py-1.5 text-[11px] font-medium text-[#082e29] transition-colors hover:border-[#136d5f]"
                    >
                      <ArrowClockwise size={13} weight="bold" />
                      <span>+90&deg;</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          rotation: normalizeRotationDeg(
                            (prev.rotation ?? 0) + 180
                          ),
                        }))
                      }
                      className="rounded-full border border-[#082e29]/16 bg-[#f7fcfa] px-3 py-1.5 text-[11px] font-medium text-[#082e29] transition-colors hover:border-[#136d5f]"
                    >
                      180&deg; Flip
                    </button>
                    <button
                      type="button"
                      disabled={normalizeRotationDeg(form.rotation) === 0}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, rotation: 0 }))
                      }
                      className="ml-auto rounded-full border border-[#082e29]/14 bg-white px-3 py-1.5 text-[11px] font-medium text-[#3b6a62] transition-colors hover:border-[#136d5f] hover:text-[#082e29] disabled:opacity-40"
                    >
                      Reset 0&deg;
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <span className="font-mono text-[10px] text-[#5c7872]">
                      -180&deg;
                    </span>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      aria-label="Fine artwork rotation in degrees"
                      value={normalizeRotationDeg(form.rotation)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rotation: normalizeRotationDeg(
                            Number(e.target.value)
                          ),
                        }))
                      }
                      className="h-1.5 flex-1 cursor-pointer accent-[#136d5f]"
                    />
                    <span className="font-mono text-[10px] text-[#5c7872]">
                      +180&deg;
                    </span>
                  </div>
                </div>
              </div>

              {/* Dynamic Section, Sub-Group & Hero Spotlight Placement */}
              <div className="rounded-xl border border-[#082e29]/14 bg-[#edf7f4] p-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#082e29]">
                    Section &amp; Sub-Group Placement
                  </p>
                  <span className="text-[11px] text-[#3b6a62]">
                    Updates live preview on the right
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="artwork-section"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Major Section
                    </label>
                    <select
                      id="artwork-section"
                      value={form.sectionId || ""}
                      onChange={(e) => {
                        const nextSecId = e.target.value || undefined;
                        const nextSec = contentSections.find(
                          (s) => s.id === nextSecId
                        );
                        setForm((prev) => ({
                          ...prev,
                          sectionId: nextSecId,
                          groupId: nextSec?.groups[0]?.id,
                        }));
                        setPreviewTab("section");
                      }}
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                    >
                      <option value="">Unassigned (Archive only)</option>
                      {contentSections.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="artwork-group"
                        className="block text-[11px] font-semibold text-[#082e29]"
                      >
                        Sub-Group (Horizontal Slide)
                      </label>
                      {selectedSection && (
                        <button
                          type="button"
                          onClick={() => setInlineGroupOpen((v) => !v)}
                          className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#136d5f] hover:underline"
                        >
                          <Plus size={10} weight="bold" />
                          <span>New Sub-Group</span>
                        </button>
                      )}
                    </div>
                    <select
                      id="artwork-group"
                      disabled={!selectedSection}
                      value={form.groupId || ""}
                      onChange={(e) => {
                        setForm((prev) => ({
                          ...prev,
                          groupId: e.target.value || undefined,
                        }));
                        setPreviewTab("section");
                      }}
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none disabled:opacity-50"
                    >
                      <option value="">No specific sub-group</option>
                      {(selectedSection?.groups ?? []).map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Inline Sub-Group Creator */}
                {inlineGroupOpen && selectedSection && (
                  <div className="flex items-center gap-2 rounded-lg border border-[#136d5f]/25 bg-white p-2.5">
                    <input
                      type="text"
                      value={inlineGroupName}
                      onChange={(e) => setInlineGroupName(e.target.value)}
                      placeholder={`New sub-group inside ${selectedSection.title}...`}
                      className="flex-1 rounded-md border border-[#082e29]/16 px-2.5 py-1.5 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={creatingGroup || !inlineGroupName.trim()}
                      onClick={() => void handleCreateInlineGroup()}
                      className="rounded-full bg-[#136d5f] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0e574c] disabled:opacity-50"
                    >
                      {creatingGroup ? "Adding..." : "Add & Select"}
                    </button>
                  </div>
                )}

                {/* Optional Hero Spotlight Slot */}
                <div>
                  <label
                    htmlFor="artwork-hero-slot"
                    className="block text-[11px] font-semibold text-[#082e29]"
                  >
                    Hero Board Spotlight (Optional)
                  </label>
                  <select
                    id="artwork-hero-slot"
                    value={form.heroSlot || ""}
                    onChange={(e) => {
                      const val = (e.target.value || null) as HeroSlot | null;
                      setForm((prev) => ({
                        ...prev,
                        heroSlot: val,
                        featuredInHero: val === "poster",
                      }));
                      if (val) setPreviewTab("hero");
                    }}
                    className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  >
                    {HERO_SLOTS.map((slot) => (
                      <option key={slot.value || "none"} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Primary Metadata Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="artwork-title"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Artwork Title
                  </label>
                  <input
                    id="artwork-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="e.g. River Otter Study"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="artwork-series"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Series / Subtitle Label
                  </label>
                  <input
                    id="artwork-series"
                    type="text"
                    value={form.series}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, series: e.target.value }))
                    }
                    placeholder="e.g. Fauna Realism Studies"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="artwork-format"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Natural Frame Aspect Ratio
                  </label>
                  <select
                    id="artwork-format"
                    value={form.format}
                    onChange={(e) => {
                      const fmt = e.target.value as ArtworkFormat;
                      setForm((prev) => ({
                        ...prev,
                        format: fmt,
                        aspectClass: FORMAT_ASPECT_MAP[fmt],
                      }));
                    }}
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  >
                    {FORMATS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="artwork-year"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Year
                  </label>
                  <input
                    id="artwork-year"
                    type="text"
                    value={form.year}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, year: e.target.value }))
                    }
                    placeholder="2026"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="artwork-medium"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Medium &amp; Surface
                  </label>
                  <input
                    id="artwork-medium"
                    type="text"
                    value={form.medium}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, medium: e.target.value }))
                    }
                    placeholder="Colored pencil on cotton paper"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="artwork-dimensions"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Dimensions
                  </label>
                  <input
                    id="artwork-dimensions"
                    type="text"
                    value={form.dimensions}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        dimensions: e.target.value,
                      }))
                    }
                    placeholder="A4 / 30 x 40 cm"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="artwork-description"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Exhibition Notes (shown in Lightbox)
                  </label>
                  <textarea
                    id="artwork-description"
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Write a brief note or story behind this artwork..."
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>
              </div>

              {/* Auto-Detected 4-Color Pigment Swatch Section */}
              <div className="rounded-xl border border-[#082e29]/12 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#082e29]">
                      Auto-Detected Pigment Palette
                    </p>
                    <p className="text-[11px] text-[#3b6a62]">
                      {paletteStatus ||
                        "Extracted from your image. Click any swatch to fine-tune."}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!form.image.trim() || detectingPalette}
                    onClick={() => void handleDetectPaletteFromCurrentImage()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#136d5f]/30 bg-[#edf7f4] px-3 py-1.5 text-[11px] font-medium text-[#136d5f] transition-colors hover:bg-[#dcefe9] disabled:opacity-45"
                  >
                    {detectingPalette ? (
                      <>
                        <SpinnerGap size={13} className="animate-spin" />
                        <span>Detecting...</span>
                      </>
                    ) : (
                      <>
                        <Eyedropper size={13} weight="light" />
                        <span>Auto-Detect from Image</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {form.palette.map((hex, i) => (
                    <label
                      key={i}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#082e29]/14 bg-[#f8fcfa] px-2.5 py-2 transition-colors hover:border-[#136d5f]"
                    >
                      <input
                        type="color"
                        value={hex}
                        onChange={(e) => handlePaletteChange(i, e.target.value)}
                        className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                      />
                      <span className="min-w-0">
                        <span className="block text-[10px] font-medium text-[#3b6a62]">
                          {SWATCH_ROLES[i]}
                        </span>
                        <span className="block font-mono text-[11px] text-[#082e29]">
                          {hex}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT PANE: STICKY LIVE GALLERY PREVIEW */}
            <div
              className={`border-t border-[#082e29]/10 bg-[#f3faf7] p-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:overflow-y-auto ${
                mobilePane === "form" ? "hidden lg:block" : "block"
              }`}
            >
              <PlacementLivePreview
                draft={form}
                site={site}
                sections={sections}
                existingArtworks={existingArtworks}
                activeTab={previewTab}
                onChangeTab={setPreviewTab}
              />
            </div>
          </div>

          {/* Sticky Modal Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#082e29]/12 bg-[#f7fcfa] px-5 py-3.5 sm:px-7">
            <span className="hidden text-[11px] text-[#3b6a62] sm:inline">
              Published artworks appear live on portofolio-seni.vercel.app right away.
            </span>
            <div className="ml-auto flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#082e29]/18 bg-white px-5 py-2 text-xs font-medium text-[#082e29] transition-colors hover:border-[#082e29]/40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 rounded-full bg-[#e48a3b] px-6 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#cf772b] disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <SpinnerGap size={15} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check size={15} weight="bold" />
                    <span>{isEdit ? "Save Changes" : "Publish Artwork"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
