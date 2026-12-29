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
  Layout,
  DownloadSimple,
} from "@phosphor-icons/react";
import {
  slugifyId,
  type Artwork,
  type HeroLayoutMode,
  type HeroSlot,
  type PortfolioCatalog,
  type PortfolioSection,
  type SiteSettings,
} from "@/data/artworks";
import { ArtworkFormModal } from "@/components/studio/ArtworkFormModal";
import { SectionsManager } from "@/components/studio/SectionsManager";
import { StudioWalkthrough } from "@/components/studio/StudioWalkthrough";

interface StudioDashboardProps {
  initialConfigured: boolean;
  initialStorageReady: boolean;
  initialAuthenticated: boolean;
  initialCatalog: PortfolioCatalog | null;
}

const WALKTHROUGH_STORAGE_KEY = "portofolio_studio_walkthrough_seen_v2";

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

  // Dashboard tabs & filters
  const [activeTab, setActiveTab] = useState<"artworks" | "sections" | "site">(
    "artworks"
  );
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");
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
    nextSections: PortfolioSection[],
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
          sections: nextSections,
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
      return data.catalog;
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

    let updatedList = exists
      ? catalog.artworks.map((item) => (item.id === art.id ? art : item))
      : [art, ...catalog.artworks];

    // Keep each heroSlot unique
    if (art.heroSlot) {
      updatedList = updatedList.map((item) => {
        if (item.id === art.id) return item;
        if (item.heroSlot === art.heroSlot) {
          return { ...item, heroSlot: null, featuredInHero: false };
        }
        return item;
      });
    }

    await persistCatalog(
      catalog.site,
      catalog.sections,
      updatedList,
      removedUrls,
      exists
        ? `"${art.title}" updated and published live.`
        : `"${art.title}" added and published live.`
    );
    setModalOpen(false);
    setEditingArtwork(null);
  };

  const handleQuickAddGroup = async (
    sectionId: string,
    groupTitle: string
  ): Promise<string | null> => {
    if (!catalog) return null;
    const targetSec = catalog.sections.find((s) => s.id === sectionId);
    if (!targetSec) return null;

    const usedIds = new Set(targetSec.groups.map((g) => g.id));
    let newId = slugifyId(groupTitle, "group");
    if (usedIds.has(newId)) {
      newId = `${newId}-${String(Date.now()).slice(-3)}`;
    }

    const nextSections = catalog.sections.map((s) =>
      s.id === sectionId
        ? { ...s, groups: [...s.groups, { id: newId, title: groupTitle }] }
        : s
    );

    await persistCatalog(
      catalog.site,
      nextSections,
      catalog.artworks,
      [],
      `Sub-group "${groupTitle}" created in ${targetSec.title}.`
    );
    return newId;
  };

  const handleSaveSections = async (
    nextSections: PortfolioSection[],
    nextArtworks?: Artwork[]
  ) => {
    if (!catalog) return;
    await persistCatalog(
      catalog.site,
      nextSections,
      nextArtworks ?? catalog.artworks,
      [],
      "Sections, sub-groups, and layout published live."
    );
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
      catalog.sections,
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
      heroSlot: null,
      featuredInHero: false,
    };
    const idx = catalog.artworks.findIndex((item) => item.id === art.id);
    const nextList = [...catalog.artworks];
    nextList.splice(idx + 1, 0, copy);
    await persistCatalog(
      catalog.site,
      catalog.sections,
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
    await persistCatalog(
      catalog.site,
      catalog.sections,
      nextList,
      [],
      "Artwork order updated."
    );
  };

  const handleAssignHeroSlot = async (slot: HeroSlot, artworkId: string) => {
    if (!catalog) return;
    const nextArtworks = catalog.artworks.map((item) => {
      if (item.id === artworkId) {
        return {
          ...item,
          heroSlot: slot,
          featuredInHero: slot === "poster",
        };
      }
      if (item.heroSlot === slot) {
        return {
          ...item,
          heroSlot: null,
          featuredInHero: false,
        };
      }
      return item;
    });
    await persistCatalog(
      catalog.site,
      catalog.sections,
      nextArtworks,
      [],
      "Hero Board spotlight updated."
    );
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalog || !siteDraft) return;
    await persistCatalog(
      siteDraft,
      catalog.sections,
      catalog.artworks,
      [],
      "Site copy and Hero settings saved live."
    );
  };

  const handleExportBackup = () => {
    if (!catalog) return;
    const blob = new Blob([JSON.stringify(catalog, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-catalog-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDefaults = async () => {
    const confirmed = window.confirm(
      "Restore the starter collection and original sample headings? This will replace your current saved artworks."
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
        throw new Error(data.error || "Failed to restore starter collection.");
      }
      setCatalog(data.catalog);
      setSiteDraft(data.catalog.site);
      showToast("ok", "Starter collection restored.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to restore defaults."
      );
    } finally {
      setSaving(false);
    }
  };

  const contentSections = useMemo(
    () => (catalog?.sections ?? []).filter((s) => s.source === "section"),
    [catalog]
  );

  const activeSectionObj = useMemo(
    () => contentSections.find((s) => s.id === sectionFilter),
    [contentSections, sectionFilter]
  );

  const visibleArtworks = useMemo(() => {
    if (!catalog) return [];
    return catalog.artworks.filter((item) => {
      const secOk =
        sectionFilter === "all"
          ? true
          : sectionFilter === "unassigned"
          ? !item.sectionId
          : item.sectionId === sectionFilter;
      const grpOk =
        groupFilter === "all" || item.groupId === groupFilter;
      const q = searchQuery.trim().toLowerCase();
      const queryOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.series.toLowerCase().includes(q) ||
        item.medium.toLowerCase().includes(q) ||
        item.year.includes(q);
      return secOk && grpOk && queryOk;
    });
  }, [catalog, sectionFilter, groupFilter, searchQuery]);

  const sectionLookup = useMemo(() => {
    const map = new Map<
      string,
      { title: string; groups: Map<string, string> }
    >();
    for (const s of catalog?.sections ?? []) {
      map.set(s.id, {
        title: s.title,
        groups: new Map(s.groups.map((g) => [g.id, g.title])),
      });
    }
    return map;
  }, [catalog]);

  // 1. Passcode not configured -> Guided Setup Screen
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
              2. Add <code className="font-mono font-semibold">STUDIO_PASSCODE</code> with your chosen secret passcode (Production, Preview, Development).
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
            Enter your Studio passcode to manage sections, sub-groups, layouts, artworks, and gallery copy.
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

  const unassignedCount = catalog.artworks.filter((a) => !a.sectionId).length;
  const posterArtworkId =
    catalog.artworks.find((a) => a.heroSlot === "poster")?.id ?? "";
  const studyArtworkId =
    catalog.artworks.find((a) => a.heroSlot === "study")?.id ?? "";
  const spreadArtworkId =
    catalog.artworks.find((a) => a.heroSlot === "spread")?.id ?? "";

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
        {/* Sub-header & 3 Navigation Tabs */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#082e29]/12 pb-6 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-3xl font-medium text-[#082e29] sm:text-4xl">
              Curate Artworks, Sections &amp; Layout
            </h1>
            <p className="mt-1 text-xs text-[#38665f]">
              Every change saves to Vercel Blob and updates{" "}
              <span className="font-medium text-[#082e29]">
                portofolio-seni.vercel.app
              </span>{" "}
              immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#082e29]/12 bg-[#f8fcfa] p-1">
            <button
              type="button"
              onClick={() => setActiveTab("artworks")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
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
              onClick={() => setActiveTab("sections")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                activeTab === "sections"
                  ? "bg-[#136d5f] text-white"
                  : "text-[#245750] hover:text-[#082e29]"
              }`}
            >
              <Layout size={15} weight="light" />
              <span>Sections &amp; Layout ({catalog.sections.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("site")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                activeTab === "site"
                  ? "bg-[#136d5f] text-white"
                  : "text-[#245750] hover:text-[#082e29]"
              }`}
            >
              <SlidersHorizontal size={15} weight="light" />
              <span>Site &amp; Hero</span>
            </button>
          </div>
        </div>

        {/* TAB 1: ARTWORKS */}
        {activeTab === "artworks" && (
          <div className="mt-7 space-y-6">
            {/* Dynamic Section Summary Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => {
                  setSectionFilter("all");
                  setGroupFilter("all");
                }}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  sectionFilter === "all"
                    ? "border-[#136d5f] bg-[#f8fcfa] shadow-xs"
                    : "border-[#082e29]/10 bg-[#f4fbf8]/80 hover:border-[#136d5f]/40"
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-semibold text-[#245750]">
                    All Artworks
                  </span>
                  <span className="font-display text-2xl font-medium text-[#082e29]">
                    {catalog.artworks.length}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-[#45726a]">
                  Complete live library
                </p>
              </button>

              {contentSections.slice(0, 3).map((sec) => {
                const count = catalog.artworks.filter(
                  (a) => a.sectionId === sec.id
                ).length;
                const selected = sectionFilter === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setSectionFilter(sec.id);
                      setGroupFilter("all");
                    }}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      selected
                        ? "border-[#136d5f] bg-[#f8fcfa] shadow-xs"
                        : "border-[#082e29]/10 bg-[#f4fbf8]/80 hover:border-[#136d5f]/40"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[11px] font-semibold text-[#245750]">
                        {sec.title}
                      </span>
                      <span className="font-display text-2xl font-medium text-[#082e29]">
                        {count}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[10px] text-[#45726a]">
                      {sec.groups.length > 0
                        ? `${sec.groups.length} sub-groups`
                        : sec.layout}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Toolbar: Search + Dynamic Sub-Group Pills + Add Button */}
            <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, series, medium..."
                  className="w-full rounded-full border border-[#082e29]/16 bg-[#f8fcfa] px-4 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none sm:w-56"
                />

                {activeSectionObj && activeSectionObj.groups.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGroupFilter("all")}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                        groupFilter === "all"
                          ? "bg-[#082e29] text-[#f8fcfa]"
                          : "bg-[#f8fcfa] text-[#245750] hover:bg-[#d7ede6]"
                      }`}
                    >
                      All Groups
                    </button>
                    {activeSectionObj.groups.map((grp) => (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => setGroupFilter(grp.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                          groupFilter === grp.id
                            ? "bg-[#082e29] text-[#f8fcfa]"
                            : "bg-[#f8fcfa] text-[#245750] hover:bg-[#d7ede6]"
                        }`}
                      >
                        {grp.title}
                      </button>
                    ))}
                  </div>
                )}

                {unassignedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSectionFilter("unassigned");
                      setGroupFilter("all");
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      sectionFilter === "unassigned"
                        ? "bg-[#e48a3b] text-white"
                        : "bg-[#fff4e6] text-[#9e5311] hover:bg-[#fde7cc]"
                    }`}
                  >
                    Unassigned ({unassignedCount})
                  </button>
                )}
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
                  const secMeta = art.sectionId
                    ? sectionLookup.get(art.sectionId)
                    : undefined;
                  const grpTitle =
                    secMeta && art.groupId
                      ? secMeta.groups.get(art.groupId)
                      : undefined;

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
                            {art.series} · {art.medium}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {secMeta ? (
                              <span className="rounded-full bg-[#136d5f]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#136d5f]">
                                {secMeta.title}
                                {grpTitle ? ` / ${grpTitle}` : ""}
                              </span>
                            ) : (
                              <span className="rounded-full bg-[#082e29]/10 px-2.5 py-0.5 text-[10px] font-medium text-[#38665f]">
                                Unassigned
                              </span>
                            )}
                            {art.heroSlot && (
                              <span className="rounded-full bg-[#e48a3b]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#a85914]">
                                Hero ({art.heroSlot})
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
        )}

        {/* TAB 2: SECTIONS & LAYOUT BUILDER */}
        {activeTab === "sections" && (
          <SectionsManager
            site={catalog.site}
            sections={catalog.sections}
            artworks={catalog.artworks}
            saving={saving}
            onSaveSections={handleSaveSections}
          />
        )}

        {/* TAB 3: SITE & HERO SETTINGS */}
        {activeTab === "site" && (
          <form
            onSubmit={handleSaveSiteSettings}
            className="mt-7 max-w-3xl space-y-6 rounded-2xl border border-[#082e29]/12 bg-[#f8fcfa] p-6 sm:p-8"
          >
            {/* Live Masthead Preview */}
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
                    {siteDraft.heroAccent || "Art"}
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
                  Hero Headline (Italic Sea-Green Word)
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
                  htmlFor="site-hero-layout"
                  className="block text-xs font-semibold text-[#082e29]"
                >
                  Hero Board Composition
                </label>
                <select
                  id="site-hero-layout"
                  value={siteDraft.heroLayout}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      heroLayout: e.target.value as HeroLayoutMode,
                    })
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2.5 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                >
                  <option value="triptych">3-Plate Editorial Triptych</option>
                  <option value="single">Single Centerpiece Spotlight</option>
                  <option value="minimal">Minimal Sky &amp; Masthead Only</option>
                </select>
              </div>

              <div className="sm:col-span-2">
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

              <div className="sm:col-span-2">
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

            {/* Quick Hero Slot Pickers */}
            {siteDraft.heroLayout !== "minimal" && (
              <div className="rounded-xl border border-[#082e29]/12 bg-[#edf7f4]/75 p-4 space-y-3">
                <p className="text-xs font-semibold text-[#082e29]">
                  Hero Board Featured Artworks
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-medium text-[#245750]">
                      Primary Poster (Left)
                    </label>
                    <select
                      value={posterArtworkId}
                      disabled={saving}
                      onChange={(e) =>
                        void handleAssignHeroSlot("poster", e.target.value)
                      }
                      className="mt-1 w-full rounded-lg border border-[#082e29]/16 bg-white px-2.5 py-2 text-xs text-[#082e29]"
                    >
                      <option value="">Auto-pick first poster</option>
                      {catalog.artworks.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {siteDraft.heroLayout === "triptych" && (
                    <>
                      <div>
                        <label className="block text-[11px] font-medium text-[#245750]">
                          Top-Right Plate
                        </label>
                        <select
                          value={studyArtworkId}
                          disabled={saving}
                          onChange={(e) =>
                            void handleAssignHeroSlot("study", e.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-[#082e29]/16 bg-white px-2.5 py-2 text-xs text-[#082e29]"
                        >
                          <option value="">Auto-pick</option>
                          {catalog.artworks.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-[#245750]">
                          Bottom-Right Plate
                        </label>
                        <select
                          value={spreadArtworkId}
                          disabled={saving}
                          onChange={(e) =>
                            void handleAssignHeroSlot("spread", e.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-[#082e29]/16 bg-white px-2.5 py-2 text-xs text-[#082e29]"
                        >
                          <option value="">Auto-pick</option>
                          {catalog.artworks.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#082e29]/12 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#082e29]/18 bg-white px-4 py-2 text-xs font-medium text-[#245750] hover:border-[#136d5f] hover:text-[#082e29]"
                >
                  <DownloadSimple size={14} weight="light" />
                  <span>Export JSON Backup</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleResetDefaults()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#082e29]/18 bg-white px-4 py-2 text-xs font-medium text-[#245750] hover:border-red-300 hover:text-red-700"
                >
                  <ArrowCounterClockwise size={14} weight="light" />
                  <span>Reset Starter Data</span>
                </button>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#136d5f] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0e574c] disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Site & Hero"}
              </button>
            </div>
          </form>
        )}
      </main>

      <ArtworkFormModal
        open={modalOpen}
        initialArtwork={editingArtwork}
        site={catalog.site}
        sections={catalog.sections}
        existingArtworks={catalog.artworks}
        saving={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingArtwork(null);
        }}
        onOpenWalkthrough={() => setWalkthroughOpen(true)}
        onQuickAddGroup={handleQuickAddGroup}
        onSubmit={handleSaveArtwork}
      />

      <StudioWalkthrough
        open={walkthroughOpen}
        onClose={closeWalkthrough}
        onStartSections={() => setActiveTab("sections")}
        onStartAddArtwork={() => {
          setActiveTab("artworks");
          setEditingArtwork(null);
          setModalOpen(true);
        }}
      />
    </div>
  );
}
