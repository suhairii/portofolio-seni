"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  PencilSimple,
  Trash,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  LockSimple,
  SignOut,
  Eye,
  EyeSlash,
  CheckCircle,
  WarningCircle,
  ArrowCounterClockwise,
  Copy,
  SlidersHorizontal,
  Images,
} from "@phosphor-icons/react";
import {
  ARTWORK_CATEGORIES,
  type Artwork,
  type ArtworkCategory,
  type PortfolioCatalog,
  type SiteSettings,
} from "@/data/artworks";
import { ArtworkFormModal } from "@/components/studio/ArtworkFormModal";

interface StudioDashboardProps {
  initialConfigured: boolean;
  initialStorageReady: boolean;
  initialAuthenticated: boolean;
  initialCatalog: PortfolioCatalog | null;
}

export function StudioDashboard({
  initialConfigured,
  initialStorageReady,
  initialAuthenticated,
  initialCatalog,
}: StudioDashboardProps) {
  const [configured] = useState(initialConfigured);
  const [storageReady] = useState(initialStorageReady);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [catalog, setCatalog] = useState<PortfolioCatalog | null>(initialCatalog);

  // Login form state
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Dashboard state
  const [activeTab, setActiveTab] = useState<"artworks" | "site">("artworks");
  const [filterCat, setFilterCat] = useState<"All" | ArtworkCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArtwork, setEditingArtwork] = useState<Artwork | null>(null);

  // Site settings draft
  const [siteDraft, setSiteDraft] = useState<SiteSettings | null>(
    initialCatalog?.site ?? null
  );

  const showToast = (kind: "ok" | "error", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  const fetchCatalog = async () => {
    const res = await fetch("/api/studio/catalog", { cache: "no-store" });
    if (!res.ok) throw new Error("Gagal memuat data katalog.");
    const data = (await res.json()) as PortfolioCatalog;
    setCatalog(data);
    setSiteDraft(data.site);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/studio/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "Passcode tidak sesuai.");
        return;
      }
      setPasscode("");
      await fetchCatalog();
      setAuthenticated(true);
    } catch {
      setAuthError("Gagal menghubungi server login.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/studio/logout", { method: "POST" });
    setAuthenticated(false);
    setCatalog(null);
    setSiteDraft(null);
  };

  const persistCatalog = async (
    nextSite: SiteSettings,
    nextArtworks: Artwork[],
    removedImageUrls: string[] = [],
    successText = "Perubahan tersimpan dan langsung tayang di website."
  ) => {
    setSaving(true);
    try {
      const res = await fetch("/api/studio/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: nextSite,
          artworks: nextArtworks,
          removedImageUrls,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        catalog?: PortfolioCatalog;
        error?: string;
      };
      if (!res.ok || !data.catalog) {
        if (res.status === 401) {
          setAuthenticated(false);
        }
        throw new Error(data.error || "Gagal menyimpan perubahan.");
      }
      setCatalog(data.catalog);
      setSiteDraft(data.catalog.site);
      showToast("ok", successText);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Gagal menyimpan data."
      );
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveArtwork = async (art: Artwork) => {
    if (!catalog) return;
    const exists = catalog.artworks.some((item) => item.id === art.id);
    const oldItem = catalog.artworks.find((item) => item.id === art.id);
    const removedUrls =
      oldItem && oldItem.image !== art.image ? [oldItem.image] : [];

    // Ensure only one artwork holds primary Hero Poster flag when checked
    let updatedList = exists
      ? catalog.artworks.map((item) => (item.id === art.id ? art : item))
      : [art, ...catalog.artworks];

    if (art.featuredInHero) {
      updatedList = updatedList.map((item) =>
        item.id === art.id ? item : { ...item, featuredInHero: false }
      );
    }

    await persistCatalog(
      catalog.site,
      updatedList,
      removedUrls,
      exists
        ? `Karya "${art.title}" diperbarui & live.`
        : `Karya "${art.title}" ditambahkan & live.`
    );
    setModalOpen(false);
    setEditingArtwork(null);
  };

  const handleDeleteArtwork = async (art: Artwork) => {
    if (!catalog) return;
    const confirmed = window.confirm(
      `Hapus karya "${art.title}" dari portofolio?`
    );
    if (!confirmed) return;
    const nextList = catalog.artworks.filter((item) => item.id !== art.id);
    await persistCatalog(
      catalog.site,
      nextList,
      [art.image],
      `Karya "${art.title}" dihapus.`
    );
  };

  const handleDuplicateArtwork = async (art: Artwork) => {
    if (!catalog) return;
    const copy: Artwork = {
      ...art,
      id: `${art.id}-copy-${String(Date.now()).slice(-4)}`,
      title: `${art.title} (Salinan)`,
      featuredInHero: false,
    };
    const idx = catalog.artworks.findIndex((item) => item.id === art.id);
    const nextList = [...catalog.artworks];
    nextList.splice(idx + 1, 0, copy);
    await persistCatalog(
      catalog.site,
      nextList,
      [],
      `Karya "${art.title}" diduplikasi.`
    );
  };

  const handleMove = async (id: string, delta: -1 | 1) => {
    if (!catalog) return;
    const idx = catalog.artworks.findIndex((item) => item.id === id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= catalog.artworks.length) return;
    const nextList = [...catalog.artworks];
    const [moved] = nextList.splice(idx, 1);
    nextList.splice(target, 0, moved);
    await persistCatalog(catalog.site, nextList, [], "Urutan karya diperbarui.");
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalog || !siteDraft) return;
    await persistCatalog(
      siteDraft,
      catalog.artworks,
      [],
      "Teks & pengaturan galeri disimpan."
    );
  };

  const handleResetDefaults = async () => {
    const confirmed = window.confirm(
      "Pulihkan seluruh 10 karya seni bawaan dan teks galeri awal?"
    );
    if (!confirmed) return;
    setSaving(true);
    try {
      const res = await fetch("/api/studio/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToDefaults: true }),
      });
      const data = (await res.json()) as {
        catalog?: PortfolioCatalog;
        error?: string;
      };
      if (!res.ok || !data.catalog) {
        throw new Error(data.error || "Gagal memulihkan data bawaan.");
      }
      setCatalog(data.catalog);
      setSiteDraft(data.catalog.site);
      showToast("ok", "Data galeri berhasil dipulihkan ke koleksi awal.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Gagal memulihkan data."
      );
    } finally {
      setSaving(false);
    }
  };

  const visibleArtworks = useMemo(() => {
    if (!catalog) return [];
    return catalog.artworks.filter((item) => {
      const catOk = filterCat === "All" || item.category === filterCat;
      const q = searchQuery.trim().toLowerCase();
      const queryOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.series.toLowerCase().includes(q) ||
        item.medium.toLowerCase().includes(q) ||
        item.year.includes(q);
      return catOk && queryOk;
    });
  }, [catalog, filterCat, searchQuery]);

  // 1. Passcode not configured yet -> Guided Setup Screen
  if (!configured) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#e5f3ee] px-5 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-[#082e29]/14 bg-[#f8fcfa] p-7 shadow-xl sm:p-9">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#ddf0ea] text-[#136d5f]">
            <LockSimple size={22} weight="light" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-medium text-[#082e29]">
            Aktifkan Passcode Studio
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#38665f]">
            Halaman input ini terkunci aman hingga Anda menetapkan variabel{" "}
            <code className="rounded bg-[#ddf0ea] px-1.5 py-0.5 font-mono text-xs text-[#082e29]">
              STUDIO_PASSCODE
            </code>{" "}
            pada Vercel Environment Variables.
          </p>

          <ol className="mt-5 space-y-2.5 rounded-xl border border-[#082e29]/10 bg-[#edf7f4] p-4 text-xs leading-relaxed text-[#082e29]">
            <li>
              1. Buka{" "}
              <a
                href="https://vercel.com/suhairiis-projects/portofolio-seni/settings/environment-variables"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#136d5f] underline underline-offset-2"
              >
                Vercel Settings → Environment Variables
              </a>
            </li>
            <li>
              2. Tambahkan key <code className="font-mono font-semibold">STUDIO_PASSCODE</code> dengan passcode pilihan Anda (pilih Production, Preview, Development).
            </li>
            <li>
              3. Klik <strong>Redeploy</strong> pada deployment terbaru, lalu refresh halaman ini.
            </li>
          </ol>

          <div className="mt-6 flex items-center justify-between">
            <Link
              href="/"
              className="text-xs font-medium text-[#245750] hover:text-[#082e29]"
            >
              ← Kembali ke Galeri
            </Link>
            <span className="text-[11px] text-[#38665f]">
              Vercel Blob: {storageReady ? "Terhubung" : "Belum terhubung"}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Passcode Unlock Screen
  if (!authenticated || !catalog || !siteDraft) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#e5f3ee] px-5 py-12">
        <div className="w-full max-w-md rounded-2xl border border-[#082e29]/14 bg-[#f8fcfa] p-7 shadow-xl sm:p-9">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#ddf0ea] text-[#136d5f]">
            <LockSimple size={22} weight="light" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-medium text-[#082e29]">
            Portofolio Studio
          </h1>
          <p className="mt-2 text-sm text-[#38665f]">
            Masukkan passcode untuk menambah, mengubah, atau mengunggah karya seni baru.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="studio-passcode"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Passcode Studio
              </label>
              <div className="relative mt-1.5">
                <input
                  id="studio-passcode"
                  type={showPasscode ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Masukkan passcode..."
                  className="w-full rounded-lg border border-[#082e29]/20 bg-white px-3.5 py-2.5 pr-10 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  aria-label={showPasscode ? "Sembunyikan passcode" : "Lihat passcode"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#3b6a62] hover:text-[#082e29]"
                >
                  {showPasscode ? (
                    <EyeSlash size={17} weight="light" />
                  ) : (
                    <Eye size={17} weight="light" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[#136d5f] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#0e574c] disabled:opacity-60"
            >
              {authLoading ? "Memverifikasi..." : "Masuk ke Studio"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#082e29]/10 pt-4 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[#245750] hover:text-[#082e29]"
            >
              ← Kembali ke Galeri Publik
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated Studio CMS Dashboard
  return (
    <div className="min-h-[100dvh] bg-[#e6f4ef] text-[#082e29]">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#082e29]/12 bg-[#f5fbf9]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-2xl font-medium tracking-tight text-[#082e29]">
              {catalog.site.brandName}
            </span>
            <span className="rounded-full bg-[#d6ede6] px-2.5 py-0.5 text-[11px] font-semibold text-[#136d5f]">
              Studio
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#136d5f] transition-opacity hover:opacity-75"
            >
              <span>Lihat Live</span>
              <ArrowUpRight size={14} weight="light" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#082e29]/15 bg-white px-3.5 py-1.5 text-xs font-medium text-[#082e29] transition-colors hover:border-[#082e29]/40"
            >
              <SignOut size={14} weight="light" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Banner */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg ${
              toast.kind === "ok"
                ? "border-[#136d5f]/25 bg-[#0d4a41] text-[#eff8f5]"
                : "border-red-300 bg-red-600 text-white"
            }`}
          >
            {toast.kind === "ok" ? (
              <CheckCircle size={17} weight="fill" />
            ) : (
              <WarningCircle size={17} weight="fill" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        {/* Sub-header & Navigation Tabs */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#082e29]/12 pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-medium text-[#082e29] sm:text-4xl">
              Kelola Karya &amp; Galeri
            </h1>
            <p className="mt-1 text-xs text-[#38665f]">
              Semua perubahan disimpan langsung ke Vercel Blob dan memperbarui{" "}
              <span className="font-medium text-[#082e29]">
                portofolio-seni.vercel.app
              </span>{" "}
              secara instan.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#082e29]/12 bg-[#f8fcfa] p-1">
            <button
              type="button"
              onClick={() => setActiveTab("artworks")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                activeTab === "artworks"
                  ? "bg-[#136d5f] text-white"
                  : "text-[#245750] hover:text-[#082e29]"
              }`}
            >
              <Images size={15} weight="light" />
              <span>Karya Seni ({catalog.artworks.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("site")}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                activeTab === "site"
                  ? "bg-[#136d5f] text-white"
                  : "text-[#245750] hover:text-[#082e29]"
              }`}
            >
              <SlidersHorizontal size={15} weight="light" />
              <span>Teks Galeri</span>
            </button>
          </div>
        </div>

        {activeTab === "artworks" ? (
          <div className="mt-7 space-y-6">
            {/* Toolbar: Search + Category Filter + Add Button */}
            <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul, seri, medium..."
                  className="w-full rounded-full border border-[#082e29]/16 bg-[#f8fcfa] px-4 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none sm:w-60"
                />

                <div className="flex flex-wrap items-center gap-1.5">
                  {ARTWORK_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCat(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        filterCat === cat
                          ? "bg-[#082e29] text-[#f8fcfa]"
                          : "bg-[#f8fcfa] text-[#245750] hover:bg-[#d7ede6]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingArtwork(null);
                  setModalOpen(true);
                }}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#e48a3b] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#cf772b]"
              >
                <Plus size={15} weight="bold" />
                <span>Tambah Karya</span>
              </button>
            </div>

            {/* Artworks List */}
            {visibleArtworks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#082e29]/20 bg-[#f8fcfa]/80 py-16 text-center">
                <p className="font-display text-2xl text-[#082e29]">
                  Belum ada karya pada filter ini
                </p>
                <p className="mt-1 text-xs text-[#38665f]">
                  Klik tombol &ldquo;Tambah Karya&rdquo; untuk mengunggah karya seni baru Anda.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleArtworks.map((art) => {
                  const fullIndex = catalog.artworks.findIndex(
                    (i) => i.id === art.id
                  );
                  return (
                    <div
                      key={art.id}
                      className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#082e29]/12 bg-[#f8fcfa] p-4 shadow-xs transition-colors hover:border-[#136d5f]/40 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-[#082e29]/10 bg-[#e5f3ee]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={art.image}
                            alt={art.title}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-xl font-medium text-[#082e29]">
                              {art.title}
                            </h3>
                            <span className="text-xs text-[#38665f]">
                              {art.year}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#38665f]">
                            {art.series} · {art.category} · {art.medium}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {art.featuredInHero && (
                              <span className="rounded-full bg-[#e48a3b]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#a85914]">
                                Hero Poster
                              </span>
                            )}
                            {art.featuredInSpreads && (
                              <span className="rounded-full bg-[#136d5f]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#136d5f]">
                                Spreads
                              </span>
                            )}
                            {art.featuredInBookmarks && (
                              <span className="rounded-full bg-[#082e29]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#082e29]">
                                Bookmarks
                              </span>
                            )}
                            <span className="ml-1 inline-flex items-center gap-1">
                              {art.palette.map((hex, i) => (
                                <span
                                  key={i}
                                  className="h-3 w-3 rounded-full border border-[#082e29]/15"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Row actions */}
                      <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={saving || fullIndex <= 0}
                          onClick={() => void handleMove(art.id, -1)}
                          title="Geser ke atas"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                        >
                          <ArrowUp size={14} weight="light" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            saving || fullIndex >= catalog.artworks.length - 1
                          }
                          onClick={() => void handleMove(art.id, 1)}
                          title="Geser ke bawah"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                        >
                          <ArrowDown size={14} weight="light" />
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleDuplicateArtwork(art)}
                          title="Duplikat"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                        >
                          <Copy size={14} weight="light" />
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            setEditingArtwork(art);
                            setModalOpen(true);
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#082e29]/18 bg-white px-3.5 text-xs font-medium text-[#082e29] hover:border-[#136d5f]"
                        >
                          <PencilSimple size={14} weight="light" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleDeleteArtwork(art)}
                          title="Hapus karya"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:opacity-40"
                        >
                          <Trash size={14} weight="light" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* Tab 2: Editable Site & Gallery Texts */
          <form
            onSubmit={handleSaveSiteSettings}
            className="mt-7 max-w-3xl space-y-6 rounded-2xl border border-[#082e29]/12 bg-[#f8fcfa] p-6 sm:p-8"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="site-brand"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Nama Galeri (Navbar &amp; Footer)
                </label>
                <input
                  id="site-brand"
                  type="text"
                  value={siteDraft.brandName}
                  onChange={(e) =>
                    setSiteDraft({ ...siteDraft, brandName: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-hero-prefix"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Judul Hero (Kata Depan)
                </label>
                <input
                  id="site-hero-prefix"
                  type="text"
                  value={siteDraft.heroPrefix}
                  onChange={(e) =>
                    setSiteDraft({ ...siteDraft, heroPrefix: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-hero-accent"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Judul Hero (Kata Italic Hijau)
                </label>
                <input
                  id="site-hero-accent"
                  type="text"
                  value={siteDraft.heroAccent}
                  onChange={(e) =>
                    setSiteDraft({ ...siteDraft, heroAccent: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm italic text-[#136d5f] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-hero-suffix"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Judul Hero (Kata Belakang)
                </label>
                <input
                  id="site-hero-suffix"
                  type="text"
                  value={siteDraft.heroSuffix}
                  onChange={(e) =>
                    setSiteDraft({ ...siteDraft, heroSuffix: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-hero-sub"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Subjudul / Tahun Koleksi
                </label>
                <input
                  id="site-hero-sub"
                  type="text"
                  value={siteDraft.heroSubtitle}
                  onChange={(e) =>
                    setSiteDraft({ ...siteDraft, heroSubtitle: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-spreads"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Judul Bagian Spreads
                </label>
                <input
                  id="site-spreads"
                  type="text"
                  value={siteDraft.spreadsHeading}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      spreadsHeading: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-edition"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Judul Bagian Buku &amp; Bookmark
                </label>
                <input
                  id="site-edition"
                  type="text"
                  value={siteDraft.editionHeading}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      editionHeading: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-archive"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Judul Bagian Archive
                </label>
                <input
                  id="site-archive"
                  type="text"
                  value={siteDraft.archiveHeading}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      archiveHeading: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="site-footer"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Tagline Footer
                </label>
                <input
                  id="site-footer"
                  type="text"
                  value={siteDraft.footerTagline}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      footerTagline: e.target.value,
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#082e29]/12 pt-5">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleResetDefaults()}
                className="inline-flex items-center gap-2 rounded-full border border-[#082e29]/18 bg-white px-4 py-2 text-xs font-medium text-[#245750] hover:border-[#082e29]/40 hover:text-[#082e29]"
              >
                <ArrowCounterClockwise size={14} weight="light" />
                <span>Pulihkan Data Awal</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#136d5f] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0e574c] disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan Pengaturan"}
              </button>
            </div>
          </form>
        )}
      </main>

      <ArtworkFormModal
        open={modalOpen}
        initialArtwork={editingArtwork}
        saving={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingArtwork(null);
        }}
        onSubmit={handleSaveArtwork}
      />
    </div>
  );
}
