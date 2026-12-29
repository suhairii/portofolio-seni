"use client";

import { useState, useMemo, useEffect } from "react";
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
  Compass,
} from "@phosphor-icons/react";
import {
  ARTWORK_CATEGORIES,
  type Artwork,
  type ArtworkCategory,
  type PortfolioCatalog,
  type SiteSettings,
} from "@/data/artworks";
import { ArtworkFormModal } from "@/components/studio/ArtworkFormModal";
import { StudioWalkthrough } from "@/components/studio/StudioWalkthrough";

interface StudioDashboardProps {
  initialConfigured: boolean;
  initialStorageReady: boolean;
  initialAuthenticated: boolean;
  initialCatalog: PortfolioCatalog | null;
}

const WALKTHROUGH_STORAGE_KEY = "portofolio_studio_walkthrough_seen_v1";

type PlacementFilter = "all" | "hero" | "spreads" | "bookmarks";

export function StudioDashboard({
  initialConfigured,
  initialStorageReady,
  initialAuthenticated,
  initialCatalog,
}: StudioDashboardProps) {
  const [configured] = useState(initialConfigured);
  const [storageReady] = useState(initialStorageReady);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [catalog, setCatalog] = useState<PortfolioCatalog | null>(
    initialCatalog
  );

  // Sign-in form state
  const [passcode, setPasscode] = useState("");
  const [showPasscode, setShowPasscode] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Dashboard state
  const [activeTab, setActiveTab] = useState<"artworks" | "site">("artworks");
  const [filterCat, setFilterCat] = useState<"All" | ArtworkCategory>("All");
  const [placementFilter, setPlacementFilter] =
    useState<PlacementFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);

  // Modal & Walkthrough state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArtwork, setEditingArtwork] = useState<Artwork | null>(null);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  // Site settings draft
  const [siteDraft, setSiteDraft] = useState<SiteSettings | null>(
    initialCatalog?.site ?? null
  );

  // Show interactive walkthrough automatically once on first authenticated visit
  useEffect(() => {
    if (!authenticated) return;
    try {
      const seen = window.localStorage.getItem(WALKTHROUGH_STORAGE_KEY);
      if (!seen) {
        setWalkthroughOpen(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, [authenticated]);

  const closeWalkthrough = () => {
    setWalkthroughOpen(false);
    try {
      window.localStorage.setItem(WALKTHROUGH_STORAGE_KEY, "1");
    } catch {
      // Ignore storage restrictions
    }
  };

  const showToast = (kind: "ok" | "error", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4200);
  };

  const fetchCatalog = async () => {
    const res = await fetch("/api/studio/catalog", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load portfolio catalog.");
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
        setAuthError(data.error || "Incorrect passcode. Please try again.");
        return;
      }
      setPasscode("");
      await fetchCatalog();
      setAuthenticated(true);
    } catch {
      setAuthError("Unable to reach the sign-in server.");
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
    successText = "Changes saved and published live."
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
        throw new Error(data.error || "Failed to save changes.");
      }
      setCatalog(data.catalog);
      setSiteDraft(data.catalog.site);
      showToast("ok", successText);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to save catalog."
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

    // Ensure only one artwork holds primary Hero Poster flag when enabled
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
        ? `"${art.title}" updated and published live.`
        : `"${art.title}" added and published live.`
    );
    setModalOpen(false);
    setEditingArtwork(null);
  };

  const handleDeleteArtwork = async (art: Artwork) => {
    if (!catalog) return;
    const confirmed = window.confirm(
      `Remove "${art.title}" from your portfolio?`
    );
    if (!confirmed) return;
    const nextList = catalog.artworks.filter((item) => item.id !== art.id);
    await persistCatalog(
      catalog.site,
      nextList,
      [art.image],
      `"${art.title}" removed.`
    );
  };

  const handleDuplicateArtwork = async (art: Artwork) => {
    if (!catalog) return;
    const copy: Artwork = {
      ...art,
      id: `${art.id}-copy-${String(Date.now()).slice(-4)}`,
      title: `${art.title} (Copy)`,
      featuredInHero: false,
    };
    const idx = catalog.artworks.findIndex((item) => item.id === art.id);
    const nextList = [...catalog.artworks];
    nextList.splice(idx + 1, 0, copy);
    await persistCatalog(
      catalog.site,
      nextList,
      [],
      `"${art.title}" duplicated.`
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
    await persistCatalog(catalog.site, nextList, [], "Artwork order updated.");
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalog || !siteDraft) return;
    await persistCatalog(
      siteDraft,
      catalog.artworks,
      [],
      "Gallery copy and headings saved live."
    );
  };

  const handleResetDefaults = async () => {
    const confirmed = window.confirm(
      "Restore all 10 default artworks and original gallery headings?"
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
        throw new Error(data.error || "Failed to restore default collection.");
      }
      setCatalog(data.catalog);
      setSiteDraft(data.catalog.site);
      showToast("ok", "Restored original default collection.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to restore defaults."
      );
    } finally {
      setSaving(false);
    }
  };

  const placementCounts = useMemo(() => {
    const list = catalog?.artworks ?? [];
    return {
      total: list.length,
      hero: list.filter((i) => i.featuredInHero).length,
      spreads: list.filter((i) => i.featuredInSpreads).length,
      bookmarks: list.filter((i) => i.featuredInBookmarks).length,
    };
  }, [catalog]);

  const visibleArtworks = useMemo(() => {
    if (!catalog) return [];
    return catalog.artworks.filter((item) => {
      const catOk = filterCat === "All" || item.category === filterCat;
      const placeOk =
        placementFilter === "all" ||
        (placementFilter === "hero" && Boolean(item.featuredInHero)) ||
        (placementFilter === "spreads" && Boolean(item.featuredInSpreads)) ||
        (placementFilter === "bookmarks" && Boolean(item.featuredInBookmarks));
      const q = searchQuery.trim().toLowerCase();
      const queryOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.series.toLowerCase().includes(q) ||
        item.medium.toLowerCase().includes(q) ||
        item.year.includes(q);
      return catOk && placeOk && queryOk;
    });
  }, [catalog, filterCat, placementFilter, searchQuery]);

  // 1. Passcode not configured yet -> Guided Setup Screen
  if (!configured) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#e5f3ee] px-5 py-12">
        <div className="w-full max-w-lg rounded-2xl border border-[#082e29]/14 bg-[#f8fcfa] p-7 shadow-xl sm:p-9">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#ddf0ea] text-[#136d5f]">
            <LockSimple size={22} weight="light" />
          </div>
          <h1 className="mt-5 font-display text-3xl font-medium text-[#082e29]">
            Configure Studio Passcode
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#38665f]">
            This workspace stays securely locked until{" "}
            <code className="rounded bg-[#ddf0ea] px-1.5 py-0.5 font-mono text-xs text-[#082e29]">
              STUDIO_PASSCODE
            </code>{" "}
            is set in your Vercel Environment Variables.
          </p>

          <ol className="mt-5 space-y-2.5 rounded-xl border border-[#082e29]/10 bg-[#edf7f4] p-4 text-xs leading-relaxed text-[#082e29]">
            <li>
              1. Open{" "}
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
              2. Add <code className="font-mono font-semibold">STUDIO_PASSCODE</code> with your chosen secret passcode (select Production, Preview, and Development).
            </li>
            <li>
              3. Trigger a <strong>Redeploy</strong>, then refresh this page to sign in.
            </li>
          </ol>

          <div className="mt-6 flex items-center justify-between">
            <Link
              href="/"
              className="text-xs font-medium text-[#245750] hover:text-[#082e29]"
            >
              ← Back to Gallery
            </Link>
            <span className="text-[11px] text-[#38665f]">
              Vercel Blob: {storageReady ? "Connected" : "Not connected"}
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
            Enter your Studio passcode to upload artworks, curate homepage placements, and update gallery copy.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="studio-passcode"
                className="block text-xs font-semibold text-[#082e29]"
              >
                Studio Passcode
              </label>
              <div className="relative mt-1.5">
                <input
                  id="studio-passcode"
                  type={showPasscode ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter passcode..."
                  className="w-full rounded-lg border border-[#082e29]/20 bg-white px-3.5 py-2.5 pr-10 text-sm text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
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
              {authLoading ? "Verifying..." : "Enter Studio"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#082e29]/10 pt-4 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-[#245750] hover:text-[#082e29]"
            >
              ← Back to Public Gallery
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
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-2xl font-medium tracking-tight text-[#082e29]">
              {catalog.site.brandName}
            </span>
            <span className="rounded-full bg-[#d6ede6] px-2.5 py-0.5 text-[11px] font-semibold text-[#136d5f]">
              Studio
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => setWalkthroughOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#136d5f]/25 bg-[#edf7f4] px-3 py-1.5 text-xs font-medium text-[#136d5f] transition-colors hover:bg-[#dcefe9]"
            >
              <Compass size={14} weight="light" />
              <span>Walkthrough</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#136d5f] transition-opacity hover:opacity-75"
            >
              <span className="hidden sm:inline">View Live</span>
              <span className="sm:hidden">Live</span>
              <ArrowUpRight size={14} weight="light" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#082e29]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#082e29] transition-colors hover:border-[#082e29]/40"
            >
              <SignOut size={14} weight="light" />
              <span className="hidden sm:inline">Sign Out</span>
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
              Curate Artworks &amp; Gallery
            </h1>
            <p className="mt-1 text-xs text-[#38665f]">
              Every edit saves directly to Vercel Blob and updates{" "}
              <span className="font-medium text-[#082e29]">
                portofolio-seni.vercel.app
              </span>{" "}
              immediately.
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
              <span>Artworks ({catalog.artworks.length})</span>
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
              <span>Site Copy</span>
            </button>
          </div>
        </div>

        {activeTab === "artworks" ? (
          <div className="mt-7 space-y-6">
            {/* Homepage Placement Summary Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  {
                    id: "all" as const,
                    label: "Total Archive",
                    count: placementCounts.total,
                    hint: "All published plates",
                  },
                  {
                    id: "hero" as const,
                    label: "Hero Poster",
                    count: placementCounts.hero,
                    hint: "Top board & Folio cover",
                  },
                  {
                    id: "spreads" as const,
                    label: "Panoramic Spreads",
                    count: placementCounts.spreads,
                    hint: "Staggered gallery & pages",
                  },
                  {
                    id: "bookmarks" as const,
                    label: "Vertical Bookmarks",
                    count: placementCounts.bookmarks,
                    hint: "9:16 strips beside Folio",
                  },
                ] as const
              ).map((slot) => {
                const selected = placementFilter === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setPlacementFilter(slot.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-[#136d5f] bg-[#f8fcfa] shadow-xs"
                        : "border-[#082e29]/10 bg-[#f4fbf8]/80 hover:border-[#136d5f]/40"
                    }`}
                  >
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] font-semibold text-[#245750]">
                        {slot.label}
                      </span>
                      <span className="font-display text-2xl font-medium text-[#082e29]">
                        {slot.count}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-[#45726a]">
                      {slot.hint}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Toolbar: Search + Category Filter + Add Button */}
            <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, series, medium..."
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
                <span>Add Artwork</span>
              </button>
            </div>

            {/* Artworks List */}
            {visibleArtworks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#082e29]/20 bg-[#f8fcfa]/80 py-16 text-center">
                <p className="font-display text-2xl text-[#082e29]">
                  No artworks match this filter
                </p>
                <p className="mt-1 text-xs text-[#38665f]">
                  Clear your filter or click &ldquo;Add Artwork&rdquo; to upload a new piece.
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
                                  key={`${hex}-${i}`}
                                  className="h-3 w-3 rounded-full border border-[#082e29]/15"
                                  style={{ backgroundColor: hex }}
                                  title={hex}
                                />
                              ))}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Row Actions */}
                      <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                        <button
                          type="button"
                          disabled={saving || fullIndex <= 0}
                          onClick={() => void handleMove(art.id, -1)}
                          title="Move up"
                          aria-label={`Move ${art.title} up`}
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
                          title="Move down"
                          aria-label={`Move ${art.title} down`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                        >
                          <ArrowDown size={14} weight="light" />
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleDuplicateArtwork(art)}
                          title="Duplicate artwork"
                          aria-label={`Duplicate ${art.title}`}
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
                          title="Delete artwork"
                          aria-label={`Delete ${art.title}`}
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
          /* Tab 2: Editable Site Copy & Live Masthead Preview */
          <form
            onSubmit={handleSaveSiteSettings}
            className="mt-7 max-w-3xl space-y-6 rounded-2xl border border-[#082e29]/12 bg-[#f8fcfa] p-6 sm:p-8"
          >
            {/* Live Masthead Typography Preview */}
            <div
              className="rounded-xl border border-[#082e29]/12 px-5 py-4"
              style={{
                background:
                  "linear-gradient(180deg, #e7f4f0 0%, #d4ece4 100%)",
              }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#35635c]">
                Live Hero Masthead Preview
              </p>
              <div className="mt-2 flex flex-col justify-between gap-2 border-b border-[#082e29]/14 pb-3 sm:flex-row sm:items-end">
                <p className="font-display text-3xl font-medium leading-none text-[#082e29] sm:text-4xl">
                  {siteDraft.heroPrefix || "Selected"}{" "}
                  <span className="italic text-[#136d5f]">
                    {siteDraft.heroAccent || "Sea"}
                  </span>{" "}
                  {siteDraft.heroSuffix || "Works"}
                </p>
                <span className="text-xs text-[#35635c]">
                  {siteDraft.heroSubtitle}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="site-brand"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Gallery Brand Name (Navbar &amp; Footer)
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
                  Hero Headline (First Word)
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
                  Hero Headline (Italic Sea-Green Accent)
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
                  Hero Headline (Closing Word)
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
                  Hero Subtitle / Collection Years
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
                  Panoramic Spreads Heading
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
                  Printed Folio &amp; Bookmarks Heading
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
                  Archive Section Heading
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
                  Footer Tagline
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
                <span>Restore Default Collection</span>
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#136d5f] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0e574c] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Site Copy"}
              </button>
            </div>
          </form>
        )}
      </main>

      <ArtworkFormModal
        open={modalOpen}
        initialArtwork={editingArtwork}
        site={catalog.site}
        existingArtworks={catalog.artworks}
        saving={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingArtwork(null);
        }}
        onOpenWalkthrough={() => setWalkthroughOpen(true)}
        onSubmit={handleSaveArtwork}
      />

      <StudioWalkthrough
        open={walkthroughOpen}
        onClose={closeWalkthrough}
        onStartAddArtwork={() => {
          setActiveTab("artworks");
          setEditingArtwork(null);
          setModalOpen(true);
        }}
      />
    </div>
  );
}
