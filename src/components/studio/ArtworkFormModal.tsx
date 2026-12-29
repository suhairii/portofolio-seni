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
} from "@phosphor-icons/react";
import {
  FORMAT_ASPECT_MAP,
  type Artwork,
  type ArtworkCategory,
  type ArtworkFormat,
  type SiteSettings,
} from "@/data/artworks";
import {
  extractPaletteFromUrl,
  prepareArtworkImage,
} from "@/lib/image-client";
import {
  PlacementLivePreview,
  type PreviewScene,
} from "@/components/studio/PlacementLivePreview";

interface ArtworkFormModalProps {
  open: boolean;
  initialArtwork: Artwork | null;
  site: SiteSettings;
  existingArtworks: Artwork[];
  saving: boolean;
  onClose: () => void;
  onOpenWalkthrough: () => void;
  onSubmit: (artwork: Artwork) => Promise<void>;
}

const CATEGORIES: ArtworkCategory[] = [
  "Posters",
  "Panoramas",
  "Studies",
  "Bookmarks",
];

const FORMATS: Array<{ value: ArtworkFormat; label: string }> = [
  { value: "poster", label: "Portrait Poster (3:4)" },
  { value: "spread", label: "Panoramic Spread (16:9)" },
  { value: "study", label: "Study Sheet (16:9)" },
  { value: "bookmark", label: "Vertical Bookmark (9:16)" },
  { value: "square", label: "Square Plate (1:1)" },
];

const SWATCH_ROLES = ["Highlight", "Midtone", "Deep Ink", "Accent"];

function createBlankArtwork(): Artwork {
  return {
    id: `work-${Date.now()}`,
    title: "",
    series: "",
    category: "Posters",
    format: "poster",
    year: String(new Date().getFullYear()),
    medium: "",
    dimensions: "",
    image: "",
    aspectClass: FORMAT_ASPECT_MAP.poster,
    description: "",
    palette: ["#D2E0E3", "#6FAAB0", "#1E5966", "#DF8334"],
    featuredInHero: false,
    featuredInSpreads: false,
    featuredInBookmarks: false,
    featuredInBook: false,
  };
}

function getDefaultSceneForArtwork(art: Artwork | null): PreviewScene {
  if (!art) return "hero";
  if (art.featuredInHero) return "hero";
  if (art.featuredInSpreads) return "spreads";
  if (art.featuredInBookmarks) return "edition";
  return "archive";
}

export function ArtworkFormModal({
  open,
  initialArtwork,
  site,
  existingArtworks,
  saving,
  onClose,
  onOpenWalkthrough,
  onSubmit,
}: ArtworkFormModalProps) {
  const [form, setForm] = useState<Artwork>(createBlankArtwork());
  const [uploading, setUploading] = useState(false);
  const [detectingPalette, setDetectingPalette] = useState(false);
  const [paletteStatus, setPaletteStatus] = useState<string>("");
  const [uploadInfo, setUploadInfo] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const [previewScene, setPreviewScene] = useState<PreviewScene>("hero");
  const [mobilePane, setMobilePane] = useState<"form" | "preview">("form");
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      : createBlankArtwork();
    setForm(next);
    setPreviewScene(getDefaultSceneForArtwork(initialArtwork));
    setMobilePane("form");
    setError("");
    setUploadInfo("");
    setPaletteStatus(initialArtwork ? "" : "Auto-detects on image upload");
  }, [open, initialArtwork]);

  if (!open) return null;

  const isEdit = Boolean(initialArtwork);

  const handleFile = async (file: File) => {
    setError("");
    setUploadInfo("Optimizing image & detecting pigment palette...");
    setUploading(true);
    try {
      const prepared = await prepareArtworkImage(file);

      // Immediately reflect auto-detected palette and format before upload completes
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

  const handleTogglePlacement = (
    field: "featuredInHero" | "featuredInSpreads" | "featuredInBookmarks",
    explicitValue?: boolean
  ) => {
    setForm((prev) => {
      const nextVal =
        typeof explicitValue === "boolean" ? explicitValue : !prev[field];
      return { ...prev, [field]: nextVal };
    });

    const willEnable =
      typeof explicitValue === "boolean" ? explicitValue : !form[field];
    if (willEnable) {
      if (field === "featuredInHero") setPreviewScene("hero");
      if (field === "featuredInSpreads") setPreviewScene("spreads");
      if (field === "featuredInBookmarks") setPreviewScene("edition");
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
      form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 42) +
        "-" +
        String(Date.now()).slice(-4);

    await onSubmit({
      ...form,
      id: slugId,
      aspectClass: FORMAT_ASPECT_MAP[form.format],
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
              Upload your image, choose placements, and preview how it looks live before publishing.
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

        {/* Split Body: Form Left (7 cols) + Sticky Live Preview Right (5 cols) */}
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
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-md border border-[#082e29]/12 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.image}
                        alt={form.title || "Artwork preview"}
                        className="h-full w-full object-cover"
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
                      JPG, PNG, WebP, or AVIF. Automatically optimized and extracts your 4 dominant pigments on upload.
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
                    Or paste a direct image URL (palette auto-detects when you leave the field)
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
              </div>

              {/* Placement Toggles (Positioned prominently so user previews live!) */}
              <div className="rounded-xl border border-[#082e29]/14 bg-[#edf7f4] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#082e29]">
                    Homepage Placement
                  </p>
                  <span className="text-[11px] text-[#3b6a62]">
                    Toggle any slot to preview live
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition-colors ${
                      form.featuredInHero
                        ? "border-[#e48a3b] bg-[#fffaf3]"
                        : "border-[#082e29]/10 bg-white hover:border-[#136d5f]/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form.featuredInHero)}
                      onChange={(e) =>
                        handleTogglePlacement(
                          "featuredInHero",
                          e.target.checked
                        )
                      }
                      className="mt-0.5 h-4 w-4 accent-[#136d5f]"
                    />
                    <span>
                      <strong className="block font-semibold text-[#082e29]">
                        Hero Poster
                      </strong>
                      <span className="text-[11px] text-[#3b6a62]">
                        Top-left Hero &amp; Folio cover
                      </span>
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition-colors ${
                      form.featuredInSpreads
                        ? "border-[#136d5f] bg-[#f1faf7]"
                        : "border-[#082e29]/10 bg-white hover:border-[#136d5f]/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form.featuredInSpreads)}
                      onChange={(e) =>
                        handleTogglePlacement(
                          "featuredInSpreads",
                          e.target.checked
                        )
                      }
                      className="mt-0.5 h-4 w-4 accent-[#136d5f]"
                    />
                    <span>
                      <strong className="block font-semibold text-[#082e29]">
                        Panoramic Spreads
                      </strong>
                      <span className="text-[11px] text-[#3b6a62]">
                        Wide gallery &amp; Folio pages
                      </span>
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition-colors ${
                      form.featuredInBookmarks
                        ? "border-[#136d5f] bg-[#f1faf7]"
                        : "border-[#082e29]/10 bg-white hover:border-[#136d5f]/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(form.featuredInBookmarks)}
                      onChange={(e) =>
                        handleTogglePlacement(
                          "featuredInBookmarks",
                          e.target.checked
                        )
                      }
                      className="mt-0.5 h-4 w-4 accent-[#136d5f]"
                    />
                    <span>
                      <strong className="block font-semibold text-[#082e29]">
                        Vertical Bookmarks
                      </strong>
                      <span className="text-[11px] text-[#3b6a62]">
                        9:16 strips beside Folio
                      </span>
                    </span>
                  </label>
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
                    placeholder="e.g. Harbor of Still Water"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="artwork-series"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Series / Collection
                  </label>
                  <input
                    id="artwork-series"
                    type="text"
                    value={form.series}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, series: e.target.value }))
                    }
                    placeholder="e.g. Coastal Passages"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="artwork-category"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Archive Category Filter
                  </label>
                  <select
                    id="artwork-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ArtworkCategory,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="artwork-format"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Frame Aspect Ratio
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
                    placeholder="60 x 80 cm"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="artwork-medium"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Medium &amp; Paper
                  </label>
                  <input
                    id="artwork-medium"
                    type="text"
                    value={form.medium}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, medium: e.target.value }))
                    }
                    placeholder="Mineral watercolor and gouache on cotton paper"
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
                existingArtworks={existingArtworks}
                activeScene={previewScene}
                onChangeScene={setPreviewScene}
                onTogglePlacement={(field) => handleTogglePlacement(field)}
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
