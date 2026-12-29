"use client";

import { useState, useRef, useEffect } from "react";
import {
  X,
  UploadSimple,
  SpinnerGap,
  Check,
  Sparkle,
} from "@phosphor-icons/react";
import {
  FORMAT_ASPECT_MAP,
  type Artwork,
  type ArtworkCategory,
  type ArtworkFormat,
} from "@/data/artworks";
import { prepareArtworkImage } from "@/lib/image-client";

interface ArtworkFormModalProps {
  open: boolean;
  initialArtwork: Artwork | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (artwork: Artwork) => Promise<void>;
}

const CATEGORIES: ArtworkCategory[] = [
  "Posters",
  "Panoramas",
  "Studies",
  "Bookmarks",
];

const FORMATS: Array<{ value: ArtworkFormat; label: string }> = [
  { value: "poster", label: "Poster Portrait (3:4)" },
  { value: "spread", label: "Panoramic Spread (16:9)" },
  { value: "study", label: "Study Sheet (16:9)" },
  { value: "bookmark", label: "Vertical Bookmark (9:16)" },
  { value: "square", label: "Square Plate (1:1)" },
];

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

export function ArtworkFormModal({
  open,
  initialArtwork,
  saving,
  onClose,
  onSubmit,
}: ArtworkFormModalProps) {
  const [form, setForm] = useState<Artwork>(createBlankArtwork());
  const [uploading, setUploading] = useState(false);
  const [uploadInfo, setUploadInfo] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setForm(initialArtwork ? { ...initialArtwork, palette: [...initialArtwork.palette] as [string, string, string, string] } : createBlankArtwork());
    setError("");
    setUploadInfo("");
  }, [open, initialArtwork]);

  if (!open) return null;

  const isEdit = Boolean(initialArtwork);

  const handleFile = async (file: File) => {
    setError("");
    setUploadInfo("Mengoptimalkan & membaca palet warna...");
    setUploading(true);
    try {
      const prepared = await prepareArtworkImage(file);
      const fd = new FormData();
      fd.append("file", prepared.file);

      setUploadInfo("Mengunggah ke Vercel Blob...");
      const res = await fetch("/api/studio/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Gagal mengunggah gambar.");
      }

      setForm((prev) => ({
        ...prev,
        image: data.url!,
        format: prev.image ? prev.format : prepared.suggestedFormat,
        aspectClass:
          FORMAT_ASPECT_MAP[prev.image ? prev.format : prepared.suggestedFormat],
        palette: prepared.extractedPalette,
      }));
      setUploadInfo(
        `Terunggah (${prepared.width}x${prepared.height}px, palet 4 warna diekstrak otomatis)`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
      setUploadInfo("");
    } finally {
      setUploading(false);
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
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Judul karya wajib diisi.");
      return;
    }
    if (!form.image.trim()) {
      setError("Silakan unggah gambar atau masukkan URL gambar karya.");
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
      aria-label={isEdit ? "Edit Karya Seni" : "Tambah Karya Seni"}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#082e29]/45 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#082e29]/15 bg-[#f7fcfa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#082e29]/12 px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#082e29]">
              {isEdit ? "Edit Karya Seni" : "Tambah Karya Baru"}
            </h2>
            <p className="text-xs text-[#3b6a62]">
              Unggah gambar karya, lengkapi detail, lalu simpan untuk tayang langsung.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#082e29]/15 bg-white text-[#082e29] transition-colors hover:border-[#136d5f]"
          >
            <X size={18} weight="light" />
          </button>
        </div>

        {/* Scrollable form body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          {/* Drag & Drop Image Uploader */}
          <div>
            <label className="block text-xs font-semibold text-[#082e29]">
              Gambar Karya Seni
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`mt-2 flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-5 transition-colors sm:flex-row ${
                dragOver
                  ? "border-[#136d5f] bg-[#e2f3ec]"
                  : "border-[#082e29]/20 bg-[#edf7f4]/70"
              }`}
            >
              {form.image ? (
                <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-md border border-[#082e29]/12 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.image}
                    alt={form.title || "Preview karya"}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-md border border-[#082e29]/12 bg-white text-[#245750]">
                  <UploadSimple size={28} weight="light" />
                </div>
              )}

              <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
                <p className="text-sm font-medium text-[#082e29]">
                  Seret gambar ke sini atau pilih dari perangkat
                </p>
                <p className="mt-1 text-xs text-[#3b6a62]">
                  JPG, PNG, WebP, atau AVIF. Gambar besar otomatis dioptimalkan &amp; 4 warna pigmen diekstrak otomatis.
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
                        <span>Mengunggah...</span>
                      </>
                    ) : (
                      <>
                        <UploadSimple size={15} weight="light" />
                        <span>{form.image ? "Ganti Gambar" : "Pilih Gambar"}</span>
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

            {/* Optional direct URL input */}
            <div className="mt-3">
              <label
                htmlFor="artwork-image-url"
                className="block text-[11px] font-medium text-[#3b6a62]"
              >
                Atau tempel URL gambar langsung
              </label>
              <input
                id="artwork-image-url"
                type="text"
                value={form.image}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, image: e.target.value }))
                }
                placeholder="/artworks/... atau https://..."
                className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
              />
            </div>
          </div>

          {/* Primary Metadata Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="artwork-title"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Judul Karya
              </label>
              <input
                id="artwork-title"
                type="text"
                required
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Contoh: Ombak Senja di Teluk"
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-series"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Seri / Koleksi
              </label>
              <input
                id="artwork-series"
                type="text"
                value={form.series}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, series: e.target.value }))
                }
                placeholder="Contoh: Coastal Passages"
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-category"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Kategori Filter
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
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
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
                Format &amp; Rasio Bingkai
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
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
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
                Tahun
              </label>
              <input
                id="artwork-year"
                type="text"
                value={form.year}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, year: e.target.value }))
                }
                placeholder="2026"
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="artwork-dimensions"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Dimensi / Ukuran
              </label>
              <input
                id="artwork-dimensions"
                type="text"
                value={form.dimensions}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dimensions: e.target.value }))
                }
                placeholder="60 x 80 cm"
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="artwork-medium"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Medium / Teknik
              </label>
              <input
                id="artwork-medium"
                type="text"
                value={form.medium}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, medium: e.target.value }))
                }
                placeholder="Cat air mineral & gouache di atas kertas katun"
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="artwork-description"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Catatan / Deskripsi Singkat (tampil di Lightbox)
              </label>
              <textarea
                id="artwork-description"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Cerita singkat di balik karya ini..."
                className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
              />
            </div>
          </div>

          {/* 4-Color Pigment Swatch Pickers */}
          <div>
            <p className="text-xs font-semibold text-[#082e29]">
              Palet 4 Warna Pigmen (tampil di Lightbox)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {form.palette.map((hex, i) => (
                <label
                  key={i}
                  className="flex items-center gap-2 rounded-lg border border-[#082e29]/15 bg-white px-2.5 py-2"
                >
                  <input
                    type="color"
                    value={hex}
                    onChange={(e) => handlePaletteChange(i, e.target.value)}
                    className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-xs text-[#082e29]">{hex}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Placement toggles */}
          <div className="rounded-xl border border-[#082e29]/12 bg-[#edf7f4]/70 p-4">
            <p className="text-xs font-semibold text-[#082e29]">
              Penempatan di Halaman Utama
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#082e29]">
                <input
                  type="checkbox"
                  checked={Boolean(form.featuredInHero)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      featuredInHero: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 accent-[#136d5f]"
                />
                <span>
                  <strong className="block font-medium">Poster Utama Hero</strong>
                  <span className="text-[#3b6a62]">Karya utama kiri atas &amp; sampul buku</span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#082e29]">
                <input
                  type="checkbox"
                  checked={Boolean(form.featuredInSpreads)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      featuredInSpreads: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 accent-[#136d5f]"
                />
                <span>
                  <strong className="block font-medium">Panoramic Spreads</strong>
                  <span className="text-[#3b6a62]">Muncul di galeri panorama &amp; isi buku</span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#082e29]">
                <input
                  type="checkbox"
                  checked={Boolean(form.featuredInBookmarks)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      featuredInBookmarks: e.target.checked,
                    }))
                  }
                  className="mt-0.5 h-4 w-4 accent-[#136d5f]"
                />
                <span>
                  <strong className="block font-medium">Vertical Bookmarks</strong>
                  <span className="text-[#3b6a62]">Strip vertikal samping buku cetak</span>
                </span>
              </label>
            </div>
          </div>

          {/* Footer actions inside form */}
          <div className="flex items-center justify-end gap-3 border-t border-[#082e29]/12 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#082e29]/18 bg-white px-5 py-2.5 text-xs font-medium text-[#082e29] transition-colors hover:border-[#082e29]/40"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-full bg-[#e48a3b] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#cf772b] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <SpinnerGap size={15} className="animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Check size={15} weight="bold" />
                  <span>{isEdit ? "Simpan Perubahan" : "Tambahkan Karya"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
