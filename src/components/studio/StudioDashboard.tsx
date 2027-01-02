"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Minus,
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
  ArrowClockwise,
  CaretLeft,
  CaretRight,
  Copy,
  SlidersHorizontal,
  Images,
  Compass,
  Layout,
  DownloadSimple,
  BookOpen,
  Slideshow,
  SquaresFour,
  Columns,
  Sparkle,
  SunHorizon,
  TextAa,
  FilmStrip,
  Scroll,
} from "@phosphor-icons/react";
import {
  DEFAULT_BIO_LETTER,
  slugifyId,
  type Artwork,
  type BioLetterSettings,
  type HeroAlignment,
  type HeroLayoutMode,
  type PortfolioCatalog,
  type PortfolioSection,
  type SiteSettings,
  type TypographySettings,
} from "@/data/artworks";
import {
  DEFAULT_TYPOGRAPHY,
  TYPOGRAPHY_CONTROLS,
  sanitizeTypography,
} from "@/lib/typography";
import { ArtworkFormModal } from "@/components/studio/ArtworkFormModal";
import { SectionsManager } from "@/components/studio/SectionsManager";
import { AnimationPreviewPicker } from "@/components/studio/AnimationPreviewPicker";
import { StudioWalkthrough } from "@/components/studio/StudioWalkthrough";
import { PhysicalBookStage } from "@/components/ui/PhysicalBookStage";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";

interface StudioDashboardProps {
  initialConfigured: boolean;
  initialStorageReady: boolean;
  initialAuthenticated: boolean;
  initialCatalog: PortfolioCatalog | null;
}

const WALKTHROUGH_STORAGE_KEY = "portofolio_studio_walkthrough_seen_v3";

const HERO_LAYOUT_CARDS: Array<{
  id: HeroLayoutMode;
  label: string;
  desc: string;
  icon: typeof SquaresFour;
}> = [
  {
    id: "silk-film-ribbon",
    label: "Ocean Bottle Split-Shot (Signature)",
    desc: "Photorealistic 50/50 over-under ocean bottle split-shot with live golden sun, 60fps realistic water caustics, and interactive iridescent art bubbles",
    icon: FilmStrip,
  },
  {
    id: "triptych",
    label: "Editorial Triptych",
    desc: "Left 3:4 primary poster paired with 2 stacked right plates",
    icon: SquaresFour,
  },
  {
    id: "book-showcase",
    label: "Interactive Art Book",
    desc: "Hardcover exhibition folio visitors can open & turn pages right in the Hero",
    icon: BookOpen,
  },
  {
    id: "horizontal-carousel",
    label: "Horizontal Slide Carousel",
    desc: "Wide sideways sliding showcase with custom slide transitions & arrows",
    icon: Slideshow,
  },
  {
    id: "split-spotlight",
    label: "Asymmetric Spotlight",
    desc: "Single hero plate alongside curatorial story & pigment swatches",
    icon: Sparkle,
  },
  {
    id: "gallery-strip",
    label: "4-Plate Gallery Strip",
    desc: "Four vertical staggered artworks side-by-side across the top",
    icon: Columns,
  },
  {
    id: "minimal",
    label: "Minimal Sky Masthead",
    desc: "Pure sunlit sky, clouds & headline leading directly into Section 1",
    icon: SunHorizon,
  },
];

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

  // Live Studio Exhibition Book Preview state
  const [showBookPreview, setShowBookPreview] = useState(true);
  const [previewSectionId, setPreviewSectionId] = useState<string>("");
  const [previewGroupId, setPreviewGroupId] = useState<string>("");
  const [previewPage, setPreviewPage] = useState(0);
  const [previewDir, setPreviewDir] = useState<1 | -1>(1);
  const [isDesktopViewport, setIsDesktopViewport] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktopViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Site settings draft
  const [siteDraft, setSiteDraft] = useState<SiteSettings | null>(
    initialCatalog?.site ?? null
  );
  const [bioTagsInput, setBioTagsInput] = useState<string>(
    (
      initialCatalog?.site?.bioLetter?.specialties ??
      DEFAULT_BIO_LETTER.specialties
    ).join(", ")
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
    setBioTagsInput(
      (data.site.bioLetter?.specialties ?? DEFAULT_BIO_LETTER.specialties).join(
        ", "
      )
    );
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
      "Sections, layouts, and animations published live."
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

  const handleQuickRotate = async (art: Artwork, deltaDeg: number) => {
    if (!catalog) return;
    const nextDeg = normalizeRotationDeg((art.rotation ?? 0) + deltaDeg);
    const nextList = catalog.artworks.map((item) =>
      item.id === art.id
        ? { ...item, rotation: nextDeg === 0 ? undefined : nextDeg }
        : item
    );
    await persistCatalog(
      catalog.site,
      catalog.sections,
      nextList,
      [],
      `"${art.title}" rotated to ${nextDeg > 0 ? `+${nextDeg}` : nextDeg} deg in book.`
    );
  };

  const toggleHeroCollectionArtwork = (artworkId: string) => {
    if (!siteDraft) return;
    const current = siteDraft.heroArtworkIds ?? [];
    const exists = current.includes(artworkId);
    const next = exists
      ? current.filter((id) => id !== artworkId)
      : [...current, artworkId].slice(0, 12);
    const nextCount =
      !exists && next.length > (siteDraft.heroArtworkCount || 3)
        ? Math.min(12, next.length)
        : siteDraft.heroArtworkCount || 3;
    setSiteDraft({
      ...siteDraft,
      heroArtworkIds: next,
      heroArtworkCount: nextCount,
    });
  };

  const setHeroCount = (nextCount: number) => {
    if (!siteDraft) return;
    const clamped = Math.max(1, Math.min(12, Math.round(nextCount)));
    setSiteDraft({
      ...siteDraft,
      heroArtworkCount: clamped,
    });
  };

  const updateTypographyScale = (
    key: keyof TypographySettings,
    nextPercent: number
  ) => {
    if (!siteDraft) return;
    const base = sanitizeTypography(siteDraft.typography);
    const clamped = Math.max(70, Math.min(160, Math.round(nextPercent)));
    setSiteDraft({
      ...siteDraft,
      typography: {
        ...base,
        [key]: clamped,
      },
    });
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalog || !siteDraft) return;
    await persistCatalog(
      siteDraft,
      catalog.sections,
      catalog.artworks,
      [],
      "Hero layout, animations, and site settings published live."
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
      setBioTagsInput(
        (
          data.catalog.site.bioLetter?.specialties ??
          DEFAULT_BIO_LETTER.specialties
        ).join(", ")
      );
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
      const grpOk = groupFilter === "all" || item.groupId === groupFilter;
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
            Enter your Studio passcode to customize Hero modes, dynamic sections, book &amp; slide layouts, animations, and artworks.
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
  const draftTypo = sanitizeTypography(siteDraft.typography);
  const draftBio: BioLetterSettings = {
    ...DEFAULT_BIO_LETTER,
    ...(siteDraft.bioLetter ?? {}),
  };
  const updateBioLetter = (patch: Partial<BioLetterSettings>) => {
    setSiteDraft({
      ...siteDraft,
      bioLetter: {
        ...draftBio,
        ...patch,
      },
    });
  };
  const draftHeroCount = Math.max(
    1,
    Math.min(12, siteDraft.heroArtworkCount || 3)
  );
  const previewHeroWorks = (() => {
    const byId = new Map(catalog.artworks.map((a) => [a.id, a]));
    const picked = (siteDraft.heroArtworkIds ?? [])
      .map((id) => byId.get(id))
      .filter((a): a is Artwork => Boolean(a));
    const seen = new Set(picked.map((a) => a.id));
    const list = [...picked];
    for (const art of catalog.artworks) {
      if (list.length >= draftHeroCount) break;
      if (!seen.has(art.id)) {
        list.push(art);
        seen.add(art.id);
      }
    }
    return list.slice(0, draftHeroCount);
  })();

  // Resolve live interactive book preview section, sub-group & pages
  const bookPreviewSection =
    contentSections.find(
      (s) =>
        s.id ===
        (sectionFilter !== "all" && sectionFilter !== "unassigned"
          ? sectionFilter
          : previewSectionId)
    ) ?? contentSections[0];

  const bookPreviewGroup =
    bookPreviewSection?.groups.find(
      (g) => g.id === (groupFilter !== "all" ? groupFilter : previewGroupId)
    ) ?? bookPreviewSection?.groups[0];

  const bookPreviewItems = bookPreviewSection
    ? catalog.artworks.filter(
        (a) =>
          a.sectionId === bookPreviewSection.id &&
          (!bookPreviewGroup || a.groupId === bookPreviewGroup.id)
      )
    : catalog.artworks;

  const previewPageSize = isDesktopViewport ? 2 : 1;
  const previewTotalPages = Math.max(
    1,
    Math.ceil(bookPreviewItems.length / previewPageSize)
  );
  const safePreviewPage = Math.min(previewPage, previewTotalPages - 1);

  const turnStudioPreviewPage = (target: number, dir: 1 | -1) => {
    if (previewTotalPages <= 1) return;
    const wrapped = (target + previewTotalPages) % previewTotalPages;
    setPreviewDir(dir);
    setPreviewPage(wrapped);
  };

  return (
    <div className="min-h-[100dvh] bg-[#e6f4ef] text-[#082e29]">
      {/* Top Bar */}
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

      {/* Toast */}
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
        {/* Sub-header & 3 Tabs */}
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#082e29]/12 pb-6 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-3xl font-medium text-[#082e29] sm:text-4xl">
              Curate Artworks, Hero &amp; Motion
            </h1>
            <p className="mt-1 text-xs text-[#38665f]">
              Customize every Hero mode, section layout, book view, and slide animation live on{" "}
              <span className="font-medium text-[#082e29]">
                portofolio-seni.vercel.app
              </span>
              .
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
              <span>Hero &amp; Site</span>
            </button>
          </div>
        </div>

        {/* TAB 1: ARTWORKS */}
        {activeTab === "artworks" && (
          <div className="mt-7 space-y-6">
            {/* LIVE INTERACTIVE COTTON-PAPER EXHIBITION BOOK PREVIEW */}
            {bookPreviewSection && (
              <div className="overflow-hidden rounded-2xl border border-[#082e29]/14 bg-[#f8fcfa] shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#082e29]/10 bg-[#edf7f4] px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2">
                    <BookOpen
                      size={17}
                      weight="light"
                      className="text-[#136d5f]"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#082e29]">
                        Live Exhibition Book Preview
                      </p>
                      <p className="text-[11px] text-[#38665f]">
                        Click any page to edit or rotate it, drag to flip, or test your live book layout right here.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {showBookPreview && previewTotalPages > 1 && (
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-[#38665f]">
                          {isDesktopViewport ? "Spread " : "Page "}
                          {String(safePreviewPage + 1).padStart(2, "0")} /{" "}
                          {String(previewTotalPages).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            turnStudioPreviewPage(safePreviewPage - 1, -1)
                          }
                          aria-label="Previous preview page"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/16 bg-white text-[#082e29] hover:border-[#136d5f]"
                        >
                          <CaretLeft size={13} weight="bold" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            turnStudioPreviewPage(safePreviewPage + 1, 1)
                          }
                          aria-label="Next preview page"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/16 bg-white text-[#082e29] hover:border-[#136d5f]"
                        >
                          <CaretRight size={13} weight="bold" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowBookPreview((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#082e29]/15 bg-white px-3 py-1 text-[11px] font-medium text-[#082e29] hover:border-[#136d5f]"
                    >
                      {showBookPreview ? (
                        <>
                          <EyeSlash size={13} weight="light" />
                          <span>Hide Preview</span>
                        </>
                      ) : (
                        <>
                          <Eye size={13} weight="light" />
                          <span>Show Preview</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {showBookPreview && (
                  <div
                    className="px-4 py-5 sm:px-6 sm:py-6"
                    style={{
                      background:
                        "linear-gradient(180deg, #cce7df 0%, #99cec2 100%)",
                    }}
                  >
                    {/* Section & Sub-Group Switcher */}
                    <div className="mx-auto mb-4 flex max-w-3xl flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {contentSections.map((sec) => {
                          const active = sec.id === bookPreviewSection.id;
                          return (
                            <button
                              key={sec.id}
                              type="button"
                              onClick={() => {
                                setPreviewSectionId(sec.id);
                                setPreviewGroupId(sec.groups[0]?.id ?? "");
                                setSectionFilter(sec.id);
                                setGroupFilter("all");
                                setPreviewPage(0);
                              }}
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                                active
                                  ? "bg-[#082e29] text-[#f8fcfa]"
                                  : "bg-white/75 text-[#1b4c45] hover:bg-white"
                              }`}
                            >
                              {sec.title}
                            </button>
                          );
                        })}
                      </div>

                      {bookPreviewSection.groups.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          {bookPreviewSection.groups.map((grp) => {
                            const active = grp.id === bookPreviewGroup?.id;
                            return (
                              <button
                                key={grp.id}
                                type="button"
                                onClick={() => {
                                  setPreviewGroupId(grp.id);
                                  setGroupFilter(grp.id);
                                  setPreviewPage(0);
                                }}
                                className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors ${
                                  active
                                    ? "bg-[#136d5f] text-white"
                                    : "bg-white/65 text-[#1d4c45] hover:bg-white"
                                }`}
                              >
                                {grp.title}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {bookPreviewItems.length > 0 ? (
                      <PhysicalBookStage
                        chapterId={`studio-${bookPreviewSection.id}-${bookPreviewGroup?.id ?? "all"}`}
                        chapterTitle={
                          bookPreviewGroup?.title || bookPreviewSection.title
                        }
                        sectionTitle={bookPreviewSection.title}
                        coverImage={
                          bookPreviewGroup?.coverImage ||
                          bookPreviewItems[0]?.image
                        }
                        items={bookPreviewItems}
                        currentPage={safePreviewPage}
                        totalPages={previewTotalPages}
                        pageSize={previewPageSize}
                        isDesktop={isDesktopViewport}
                        slideAnimation={
                          bookPreviewSection.slideAnimation ?? "book-turn"
                        }
                        swapDirection={previewDir}
                        compact
                        onTurnPage={(target, dir) =>
                          turnStudioPreviewPage(target, dir)
                        }
                        onInspect={(art) => {
                          setEditingArtwork(art);
                          setModalOpen(true);
                        }}
                      />
                    ) : (
                      <p className="py-8 text-center text-xs font-medium text-[#082e29]">
                        No artworks assigned to{" "}
                        {bookPreviewGroup?.title || bookPreviewSection.title}{" "}
                        yet.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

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
                        <div className="book-paper-surface relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#082e29]/12 p-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={art.image}
                            alt={art.title}
                            style={getArtworkRotationStyle(art.rotation)}
                            className="max-h-full max-w-full object-contain mix-blend-multiply"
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
                            {normalizeRotationDeg(art.rotation) !== 0 && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#082e29]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#082e29]">
                                <ArrowClockwise size={10} weight="bold" />
                                {normalizeRotationDeg(art.rotation) > 0
                                  ? `+${normalizeRotationDeg(art.rotation)}`
                                  : normalizeRotationDeg(art.rotation)}
                                &deg;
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
                          onClick={() => void handleQuickRotate(art, 90)}
                          title="Rotate image +90 deg in book"
                          aria-label={`Rotate ${art.title} 90 degrees clockwise`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                        >
                          <ArrowClockwise size={14} weight="light" />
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

        {/* TAB 2: SECTIONS, LAYOUTS & ANIMATIONS */}
        {activeTab === "sections" && (
          <SectionsManager
            site={catalog.site}
            sections={catalog.sections}
            artworks={catalog.artworks}
            saving={saving}
            onSaveSections={handleSaveSections}
          />
        )}

        {/* TAB 3: FULL HERO, ATMOSPHERE & SITE STUDIO */}
        {activeTab === "site" && (
          <form
            onSubmit={handleSaveSiteSettings}
            className="mt-7 grid grid-cols-1 items-start gap-7 lg:grid-cols-12"
          >
            <div className="space-y-6 rounded-2xl border border-[#082e29]/12 bg-[#f8fcfa] p-6 sm:p-7 lg:col-span-8">
              {/* 7 Visual Hero Layout Modes */}
              <div>
                <p className="text-xs font-semibold text-[#082e29]">
                  Hero Showcase Layout (7 Modes)
                </p>
                <p className="mt-0.5 text-[11px] text-[#38665f]">
                  Choose Silk Filmstrip Ribbon (all artworks flowing into waves), Editorial Triptych, Interactive Art Book, Side-Sliding Carousel, Spotlight, Gallery Strip, or Minimal Sky Masthead.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {HERO_LAYOUT_CARDS.map((card) => {
                    const Icon = card.icon;
                    const active = siteDraft.heroLayout === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() =>
                          setSiteDraft({ ...siteDraft, heroLayout: card.id })
                        }
                        className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? "border-[#136d5f] bg-[#edf7f4] shadow-xs"
                            : "border-[#082e29]/12 bg-white hover:border-[#136d5f]/45"
                        }`}
                      >
                        <Icon
                          size={18}
                          weight={active ? "fill" : "light"}
                          className={`mt-0.5 shrink-0 ${
                            active ? "text-[#136d5f]" : "text-[#3b6a62]"
                          }`}
                        />
                        <span>
                          <span className="block text-xs font-semibold text-[#082e29]">
                            {card.label}
                          </span>
                          <span className="mt-0.5 block text-[10px] leading-snug text-[#3b6a62]">
                            {card.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Hero Animation & Choreography Picker */}
              <AnimationPreviewPicker
                slideAnimation={siteDraft.heroAnimation}
                revealAnimation={siteDraft.heroReveal}
                sampleArtworks={catalog.artworks}
                showSlidePicker={
                  siteDraft.heroLayout === "horizontal-carousel" ||
                  siteDraft.heroLayout === "book-showcase"
                }
                showRevealPicker={
                  siteDraft.heroLayout !== "minimal" &&
                  siteDraft.heroLayout !== "silk-film-ribbon"
                }
                onChangeSlide={(next) =>
                  setSiteDraft({ ...siteDraft, heroAnimation: next })
                }
                onChangeReveal={(next) =>
                  setSiteDraft({ ...siteDraft, heroReveal: next })
                }
              />

              {/* Hero Masthead Typography & Alignment */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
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
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="site-hero-align"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Masthead Alignment
                  </label>
                  <select
                    id="site-hero-align"
                    value={siteDraft.heroAlignment}
                    onChange={(e) =>
                      setSiteDraft({
                        ...siteDraft,
                        heroAlignment: e.target.value as HeroAlignment,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  >
                    <option value="split">Split Editorial (Left + Right)</option>
                    <option value="left">Left Stacked</option>
                    <option value="center">Centered Gallery</option>
                  </select>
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
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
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
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm italic text-[#136d5f] focus:border-[#136d5f] focus:outline-none"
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
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                {siteDraft.heroLayout === "horizontal-carousel" && (
                  <div>
                    <label
                      htmlFor="site-hero-autoplay"
                      className="block text-xs font-semibold text-[#082e29]"
                    >
                      Hero Carousel Auto-Slide
                    </label>
                    <select
                      id="site-hero-autoplay"
                      value={siteDraft.heroAutoPlaySeconds}
                      onChange={(e) =>
                        setSiteDraft({
                          ...siteDraft,
                          heroAutoPlaySeconds: Number(e.target.value),
                        })
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                    >
                      <option value={0}>Manual (Off)</option>
                      <option value={5}>Every 5 seconds</option>
                      <option value={8}>Every 8 seconds</option>
                      <option value={12}>Every 12 seconds</option>
                    </select>
                  </div>
                )}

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
                      setSiteDraft({
                        ...siteDraft,
                        heroSubtitle: e.target.value,
                      })
                    }
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>
              </div>

              {/* Hero Artworks Count & Curator (1 to 12 works; Silk Flow uses up to 11 curated works) */}
              {siteDraft.heroLayout !== "minimal" && (
                <div className="rounded-xl border border-[#082e29]/12 bg-[#edf7f4]/75 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#082e29]">
                        Hero Featured Artworks Count (1 to 12)
                      </p>
                      <p className="text-[11px] text-[#38665f]">
                        Display a single bold statement piece (1) or a curated multi-work gallery board (2, 3, 4, 6+).
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={draftHeroCount <= 1}
                        onClick={() => setHeroCount(draftHeroCount - 1)}
                        aria-label="Decrease hero artwork count"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/16 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                      >
                        <Minus size={12} weight="bold" />
                      </button>
                      <span className="min-w-[3rem] text-center font-mono text-xs font-semibold text-[#082e29]">
                        {draftHeroCount}{" "}
                        {draftHeroCount === 1 ? "work" : "works"}
                      </span>
                      <button
                        type="button"
                        disabled={draftHeroCount >= 12}
                        onClick={() => setHeroCount(draftHeroCount + 1)}
                        aria-label="Increase hero artwork count"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/16 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                      >
                        <Plus size={12} weight="bold" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Count Presets */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[1, 2, 3, 4, 6, 8].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setHeroCount(n)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                          draftHeroCount === n
                            ? "bg-[#136d5f] text-white"
                            : "border border-[#082e29]/14 bg-white text-[#245750] hover:border-[#136d5f]"
                        }`}
                      >
                        {n === 1 ? "1 (Single)" : `${n} Works`}
                      </button>
                    ))}
                  </div>

                  {/* Visual Artwork Selector */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] text-[#38665f]">
                        Click artworks in order to pin them to the Hero (leave empty to auto-curate {draftHeroCount}{" "}
                        {draftHeroCount === 1 ? "work" : "works"}).
                      </p>
                      {(siteDraft.heroArtworkIds ?? []).length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setSiteDraft({ ...siteDraft, heroArtworkIds: [] })
                          }
                          className="shrink-0 text-[10px] font-semibold text-[#136d5f] hover:underline"
                        >
                          Clear selection
                        </button>
                      )}
                    </div>
                    <div className="mt-2.5 grid max-h-52 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                      {catalog.artworks.map((art) => {
                        const selectedIdx = (
                          siteDraft.heroArtworkIds ?? []
                        ).indexOf(art.id);
                        const checked = selectedIdx >= 0;
                        return (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => toggleHeroCollectionArtwork(art.id)}
                            className={`flex items-center gap-2 rounded-lg border p-1.5 text-left transition-colors ${
                              checked
                                ? "border-[#136d5f] bg-white shadow-xs"
                                : "border-[#082e29]/10 bg-white/60 hover:border-[#136d5f]/40"
                            }`}
                          >
                            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded bg-[#d5ebe4]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={art.image}
                                alt={art.title}
                                style={getArtworkRotationStyle(art.rotation)}
                                className="h-full w-full object-cover"
                              />
                              {checked && (
                                <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#e48a3b] font-mono text-[9px] font-bold text-white">
                                  {selectedIdx + 1}
                                </span>
                              )}
                            </div>
                            <span className="truncate text-[11px] font-medium text-[#082e29]">
                              {art.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Typography & Per-Element Font Size Controls */}
              <div className="rounded-xl border border-[#082e29]/12 bg-white p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082e29]">
                      <TextAa
                        size={15}
                        weight="bold"
                        className="text-[#136d5f]"
                      />
                      <span>Typography &amp; Font Size Studio</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#38665f]">
                      Scale any heading, brand name (&ldquo;{siteDraft.brandName}&rdquo;), subtitle, or book caption smaller (70%) or larger (160%).
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSiteDraft({
                        ...siteDraft,
                        typography: { ...DEFAULT_TYPOGRAPHY },
                      })
                    }
                    className="rounded-full border border-[#082e29]/14 bg-[#f6fbf9] px-3 py-1 text-[10px] font-semibold text-[#136d5f] hover:border-[#136d5f]"
                  >
                    Reset All (100%)
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TYPOGRAPHY_CONTROLS.map((ctrl) => {
                    const value = draftTypo[ctrl.key];
                    const sampleText =
                      ctrl.key === "navbarBrand"
                        ? siteDraft.brandName || "Fina Rusmita"
                        : ctrl.key === "navbarLinks"
                        ? "Traditional · Digital"
                        : ctrl.key === "heroTitle"
                        ? `${siteDraft.heroPrefix} ${siteDraft.heroAccent} ${siteDraft.heroSuffix}`.trim()
                        : ctrl.key === "heroSubtitle"
                        ? siteDraft.heroSubtitle
                        : ctrl.key === "sectionTitle"
                        ? catalog.sections[0]?.title || "Traditional Arts"
                        : ctrl.key === "sectionSubtitle"
                        ? catalog.sections[0]?.subtitle ||
                          "Hand-rendered studies on paper."
                        : ctrl.key === "bookCoverTitle"
                        ? catalog.sections[0]?.groups[0]?.title ||
                          "Colored Pencil"
                        : catalog.artworks[0]?.title || "Exhibition Artwork";

                    return (
                      <div
                        key={ctrl.key}
                        className="rounded-lg border border-[#082e29]/10 bg-[#f6fbf9] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#082e29]">
                            {ctrl.label}
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#136d5f]">
                            {value}%
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[10px] text-[#4d756e]">
                          {sampleText}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateTypographyScale(ctrl.key, value - 5)
                            }
                            aria-label={`Decrease ${ctrl.label} size`}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#082e29]/15 bg-white text-[#082e29] hover:border-[#136d5f]"
                          >
                            <Minus size={11} weight="bold" />
                          </button>
                          <input
                            type="range"
                            min={70}
                            max={160}
                            step={5}
                            aria-label={`${ctrl.label} font scale percentage`}
                            value={value}
                            onChange={(e) =>
                              updateTypographyScale(
                                ctrl.key,
                                Number(e.target.value)
                              )
                            }
                            className="h-1.5 flex-1 cursor-pointer accent-[#136d5f]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateTypographyScale(ctrl.key, value + 5)
                            }
                            aria-label={`Increase ${ctrl.label} size`}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#082e29]/15 bg-white text-[#082e29] hover:border-[#136d5f]"
                          >
                            <Plus size={11} weight="bold" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Ocean Atmosphere & Ambience Controls */}
              <div className="rounded-xl border border-[#082e29]/12 bg-white p-4">
                <p className="text-xs font-semibold text-[#082e29]">
                  Ocean Atmosphere &amp; Interactive Ambience
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      {
                        key: "showAtmosphere" as const,
                        label: "Sky Clouds, Veiled Sun & Surface Waves",
                      },
                      {
                        key: "showMarineLife" as const,
                        label: "3-Depth Parallax Marine Life",
                      },
                      {
                        key: "showTapBrush" as const,
                        label: "Interactive Tap Calligraphy Brush",
                      },
                      {
                        key: "showSeabedReef" as const,
                        label: "Bottom Seabed Coral Reef",
                      },
                    ] as const
                  ).map((toggle) => (
                    <label
                      key={toggle.key}
                      className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#082e29]/10 bg-[#f6fbf9] px-3 py-2 text-xs font-medium text-[#082e29]"
                    >
                      <input
                        type="checkbox"
                        checked={siteDraft[toggle.key] !== false}
                        onChange={(e) =>
                          setSiteDraft({
                            ...siteDraft,
                            [toggle.key]: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#136d5f]"
                      />
                      <span>{toggle.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* V50 Message-in-a-Bottle: Editable Artist Bio Letter */}
              <div className="rounded-xl border border-[#082e29]/12 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#082e29]">
                      <Scroll size={14} weight="light" className="text-[#c96f2d]" />
                      <span>Message-in-a-Bottle · Artist Bio Letter</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#3d6861]">
                      Unfurls as a sea-dampened floating parchment letter when visitors click the slender Hero bottle.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#f8efe0] px-2.5 py-0.5 text-[10px] font-medium text-[#7f5b31]">
                    {draftBio.body.length} / 1800 chars
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="bio-eyebrow"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Letter Eyebrow
                    </label>
                    <input
                      id="bio-eyebrow"
                      type="text"
                      maxLength={60}
                      value={draftBio.eyebrow}
                      onChange={(e) =>
                        updateBioLetter({ eyebrow: e.target.value })
                      }
                      placeholder="A Note From the Artist"
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-[#fafdfb] px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bio-greeting"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Greeting / Heading
                    </label>
                    <input
                      id="bio-greeting"
                      type="text"
                      maxLength={90}
                      value={draftBio.greeting}
                      onChange={(e) =>
                        updateBioLetter({ greeting: e.target.value })
                      }
                      placeholder="Hello, I'm Fina Rusmita"
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-[#fafdfb] px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bio-role"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Artist Role / Practice
                    </label>
                    <input
                      id="bio-role"
                      type="text"
                      maxLength={90}
                      value={draftBio.role}
                      onChange={(e) =>
                        updateBioLetter({ role: e.target.value })
                      }
                      placeholder="Traditional & Digital Illustrator"
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-[#fafdfb] px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bio-location"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Location (optional)
                    </label>
                    <input
                      id="bio-location"
                      type="text"
                      maxLength={60}
                      value={draftBio.location || ""}
                      onChange={(e) =>
                        updateBioLetter({ location: e.target.value })
                      }
                      placeholder="Indonesia"
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-[#fafdfb] px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="bio-body"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Bio Letter Body (blank line starts a new paragraph)
                    </label>
                    <textarea
                      id="bio-body"
                      rows={5}
                      maxLength={1800}
                      value={draftBio.body}
                      onChange={(e) =>
                        updateBioLetter({ body: e.target.value })
                      }
                      placeholder="Write your artist story, inspirations, and mediums..."
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-[#fafdfb] px-3 py-2 text-xs leading-relaxed text-[#082e29] focus:border-[#136d5f] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bio-specialties"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Mediums / Specialties (comma-separated, up to 8)
                    </label>
                    <input
                      id="bio-specialties"
                      type="text"
                      value={bioTagsInput}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setBioTagsInput(raw);
                        const parsed = raw
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .slice(0, 8);
                        updateBioLetter({ specialties: parsed });
                      }}
                      placeholder="Colored Pencil, Graphite, Watercolor, Digital Illustration"
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-[#fafdfb] px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bio-signature"
                      className="block text-[11px] font-semibold text-[#082e29]"
                    >
                      Closing Signature
                    </label>
                    <input
                      id="bio-signature"
                      type="text"
                      maxLength={60}
                      value={draftBio.signature}
                      onChange={(e) =>
                        updateBioLetter({ signature: e.target.value })
                      }
                      placeholder="Warmly, Fina"
                      className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-[#fafdfb] px-3 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Live Mini Sea-Dampened Parchment Letter Preview */}
                <div className="mt-4 overflow-hidden rounded-xl border border-[#b49b74]/40 bg-[#0d5476]/12 p-3">
                  <p className="mb-2 text-[10px] font-semibold tracking-wider text-[#245750] uppercase">
                    Live Damp Parchment Letter Preview
                  </p>
                  <div className="damp-parchment-sheet relative overflow-hidden rounded-md border border-[#b49b74]/50 px-4 py-3.5 text-[#173242] shadow-sm">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 right-0 h-16 w-24 rounded-bl-full bg-[#87bccb]/20 blur-[1px]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 left-0 h-16 w-24 rounded-tr-full bg-[#87bccb]/18 blur-[1px]"
                    />
                    <p className="text-[9px] font-semibold tracking-[0.2em] text-[#1a6b82] uppercase">
                      {draftBio.eyebrow || DEFAULT_BIO_LETTER.eyebrow}
                    </p>
                    <p className="mt-1 font-display text-lg font-medium leading-tight text-[#112c3c]">
                      {draftBio.greeting || DEFAULT_BIO_LETTER.greeting}
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-[#375c70]">
                      {draftBio.role || DEFAULT_BIO_LETTER.role}
                      {draftBio.location ? ` · ${draftBio.location}` : ""}
                    </p>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-[11px] leading-relaxed text-[#1d3948]">
                      {draftBio.body || DEFAULT_BIO_LETTER.body}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#9e835c]/22 pt-2">
                      <div className="flex flex-wrap gap-1">
                        {(draftBio.specialties || []).slice(0, 4).map((tag, i) => (
                          <span
                            key={`${tag}-${i}`}
                            className="rounded-full border border-[#196c84]/20 bg-[#e8f4f7]/70 px-2 py-0.5 text-[9px] font-medium text-[#154c61]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="font-display text-sm italic text-[#143040]">
                        {draftBio.signature || DEFAULT_BIO_LETTER.signature}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Tagline & Optional Contact Links */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="site-instagram"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Instagram URL (optional)
                  </label>
                  <input
                    id="site-instagram"
                    type="text"
                    value={siteDraft.instagramUrl || ""}
                    onChange={(e) =>
                      setSiteDraft({
                        ...siteDraft,
                        instagramUrl: e.target.value,
                      })
                    }
                    placeholder="https://instagram.com/..."
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="site-email"
                    className="block text-xs font-semibold text-[#082e29]"
                  >
                    Contact Email (optional)
                  </label>
                  <input
                    id="site-email"
                    type="email"
                    value={siteDraft.contactEmail || ""}
                    onChange={(e) =>
                      setSiteDraft({
                        ...siteDraft,
                        contactEmail: e.target.value,
                      })
                    }
                    placeholder="artist@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#082e29]/18 bg-white px-3.5 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                  />
                </div>
              </div>

              {/* Actions */}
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
                  className="rounded-full bg-[#e48a3b] px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#cf772b] disabled:opacity-60"
                >
                  {saving ? "Publishing..." : "Publish Hero & Site"}
                </button>
              </div>
            </div>

            {/* RIGHT STICKY LIVE HERO PREVIEW */}
            <div className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-[#082e29]/14 bg-[#f8fcfa] shadow-sm">
                <div className="border-b border-[#082e29]/10 bg-[#edf7f4] px-4 py-3">
                  <p className="text-xs font-semibold text-[#082e29]">
                    Live Hero Composition Preview
                  </p>
                  <p className="text-[10px] text-[#38665f]">
                    Mode:{" "}
                    <strong>
                      {
                        HERO_LAYOUT_CARDS.find(
                          (c) => c.id === siteDraft.heroLayout
                        )?.label
                      }
                    </strong>
                  </p>
                </div>

                <div
                  className="p-4"
                  style={{
                    background:
                      "linear-gradient(180deg, #e7f4f0 0%, #cce8df 60%, #a9d6ca 100%)",
                  }}
                >
                  {/* Mini Live Navbar Preview Reflecting Navbar Font Scales */}
                  <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#082e29]/12 pb-2">
                    <span
                      className="truncate font-display font-medium text-[#082e29]"
                      style={{
                        fontSize: `${Math.round(
                          14 * (draftTypo.navbarBrand / 100)
                        )}px`,
                      }}
                    >
                      {siteDraft.brandName || "Portofolio"}
                    </span>
                    <div
                      className="flex items-center gap-2.5 text-[#245750]"
                      style={{
                        fontSize: `${Math.round(
                          9.5 * (draftTypo.navbarLinks / 100)
                        )}px`,
                      }}
                    >
                      {catalog.sections
                        .filter((s) => s.visible && s.showInNav)
                        .slice(0, 3)
                        .map((s) => (
                          <span key={s.id}>{s.navLabel}</span>
                        ))}
                    </div>
                  </div>

                  {/* Mini Masthead Reflecting Hero Font Scales */}
                  <div
                    className={`border-b border-[#082e29]/14 pb-3 ${
                      siteDraft.heroAlignment === "center"
                        ? "text-center"
                        : siteDraft.heroAlignment === "split"
                        ? "flex items-end justify-between gap-2"
                        : "text-left"
                    }`}
                  >
                    <p
                      className="font-display font-medium leading-none text-[#082e29]"
                      style={{
                        fontSize: `${Math.round(
                          21 * (draftTypo.heroTitle / 100)
                        )}px`,
                      }}
                    >
                      {siteDraft.heroPrefix || "Selected"}{" "}
                      <span className="italic text-[#136d5f]">
                        {siteDraft.heroAccent || "Art"}
                      </span>{" "}
                      {siteDraft.heroSuffix || "Works"}
                    </p>
                    <p
                      className="mt-1 truncate text-[#35635c]"
                      style={{
                        fontSize: `${Math.round(
                          9.5 * (draftTypo.heroSubtitle / 100)
                        )}px`,
                      }}
                    >
                      {siteDraft.heroSubtitle}
                    </p>
                  </div>

                  {/* Mini Hero Visual Wireframe Reflecting Custom Image Count */}
                  <div className="mt-3">
                    {siteDraft.heroLayout === "silk-film-ribbon" ? (
                      <div className="space-y-1.5 overflow-hidden py-1">
                        <div className="mx-auto max-w-[140px] space-y-1">
                          <div className="w-[46%] overflow-hidden rounded-tr-xl bg-white/50">
                            {catalog.artworks[0]?.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={catalog.artworks[0].image} alt="Silk 1" className="aspect-[4/3] w-full object-cover" />
                            )}
                          </div>
                          <div className="grid w-[70%] grid-cols-3 gap-0.5 overflow-hidden rounded-l-lg bg-white/50">
                            {catalog.artworks.slice(3, 6).map((a) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img key={`m4-${a.id}`} src={a.image} alt={a.title} className="aspect-[3/4] w-full object-cover" />
                            ))}
                          </div>
                          <div className="grid w-[92%] grid-cols-3 gap-0.5 overflow-hidden rounded-r-xl bg-white/50">
                            {catalog.artworks.slice(6, 9).map((a) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img key={`m5-${a.id}`} src={a.image} alt={a.title} className="aspect-[4/3] w-full object-cover" />
                            ))}
                          </div>
                        </div>
                        <div className="pt-1 text-center text-[9px] font-medium text-[#1b5a51]">
                          Curated 11-Work Silk Flow (1-1-1-3-3-1-1)
                        </div>
                      </div>
                    ) : siteDraft.heroLayout === "minimal" ? (
                      <p className="py-6 text-center text-[10px] text-[#245750]">
                        Clean sunlit sky &amp; ocean waves leading directly to your first section.
                      </p>
                    ) : siteDraft.heroLayout === "book-showcase" ? (
                      <div className="flex items-center justify-center gap-3 py-3">
                        <div className="flex w-20 items-stretch shadow-md">
                          <div className="w-2 rounded-l-[2px] bg-[#104f46]" />
                          <div className="flex-1 rounded-r-[2px] bg-[#1a6b5f] p-1">
                            <div className="aspect-[3/4] overflow-hidden bg-white">
                              {previewHeroWorks[0]?.image && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={previewHeroWorks[0].image}
                                  alt="Hero Book"
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-[10px] text-[#082e29]">
                          <p className="font-semibold">Interactive Art Book</p>
                          <p className="text-[9px] text-[#38665f]">
                            {previewHeroWorks.length} curated{" "}
                            {previewHeroWorks.length === 1 ? "page" : "pages"}
                          </p>
                        </div>
                      </div>
                    ) : siteDraft.heroLayout === "horizontal-carousel" ? (
                      <div className="space-y-2">
                        <div className="aspect-[16/9] overflow-hidden rounded-[2px] bg-white/50 shadow-sm">
                          {previewHeroWorks[0]?.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={previewHeroWorks[0].image}
                              alt="Hero Carousel"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[9px] text-[#245750]">
                          <span>{previewHeroWorks.length} slides</span>
                          <span>Slide: {siteDraft.heroAnimation}</span>
                        </div>
                      </div>
                    ) : previewHeroWorks.length === 1 ? (
                      <div className="mx-auto max-w-[160px]">
                        <div className="aspect-[3/4] overflow-hidden rounded-[2px] bg-white/50 shadow-sm">
                          {previewHeroWorks[0]?.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={previewHeroWorks[0].image}
                              alt={previewHeroWorks[0].title}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <p className="mt-1 truncate text-center text-[9px] font-medium text-[#082e29]">
                          Single Hero Statement (1 work)
                        </p>
                      </div>
                    ) : previewHeroWorks.length === 2 ? (
                      <div className="grid grid-cols-2 gap-2">
                        {previewHeroWorks.map((a, i) => (
                          <div
                            key={a.id}
                            className={`aspect-[3/4] overflow-hidden rounded-[2px] bg-white/40 ${
                              i === 1 ? "mt-2" : ""
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={a.image}
                              alt={a.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    ) : previewHeroWorks.length === 3 &&
                      siteDraft.heroLayout === "triptych" ? (
                      <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-5 aspect-[3/4] overflow-hidden rounded-[2px] bg-white/40">
                          {previewHeroWorks[0]?.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={previewHeroWorks[0].image}
                              alt="Hero Poster"
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="col-span-7 flex flex-col gap-2">
                          <div className="aspect-[16/9] overflow-hidden rounded-[2px] bg-white/40">
                            {previewHeroWorks[1]?.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={previewHeroWorks[1].image}
                                alt="Study"
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div className="aspect-[16/7] overflow-hidden rounded-[2px] bg-white/40">
                            {previewHeroWorks[2]?.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={previewHeroWorks[2].image}
                                alt="Spread"
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-1.5">
                        {previewHeroWorks.slice(0, 8).map((a, i) => (
                          <div
                            key={a.id}
                            className={`aspect-[3/4] overflow-hidden rounded-[2px] bg-white/40 ${
                              i % 2 === 1 ? "mt-1.5" : ""
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={a.image}
                              alt={a.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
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
        onStartHero={() => setActiveTab("site")}
        onStartAddArtwork={() => {
          setActiveTab("artworks");
          setEditingArtwork(null);
          setModalOpen(true);
        }}
      />
    </div>
  );
}
