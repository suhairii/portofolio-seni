"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Trash,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeSlash,
  Copy,
  Check,
  SpinnerGap,
  CaretDown,
  CaretUp,
  CaretLeft,
  CaretRight,
  Slideshow,
  Rows,
  SquaresFour,
  BookOpen,
  BookBookmark,
  GridFour,
  FilmStrip,
  ImageSquare,
  NavigationArrow,
  UploadSimple,
} from "@phosphor-icons/react";
import {
  getSectionArtworks,
  slugifyId,
  type Artwork,
  type ArtworkStageMode,
  type CardAspectMode,
  type PortfolioSection,
  type SectionDepthTone,
  type SectionLayout,
  type SiteSettings,
} from "@/data/artworks";
import { resolveSectionTone } from "@/components/sections/DynamicSectionRenderer";
import { AnimationPreviewPicker } from "@/components/studio/AnimationPreviewPicker";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";
import { prepareBookCoverPng } from "@/lib/image-client";

interface SectionsManagerProps {
  site: SiteSettings;
  sections: PortfolioSection[];
  artworks: Artwork[];
  saving: boolean;
  onSaveSections: (
    nextSections: PortfolioSection[],
    nextArtworks?: Artwork[]
  ) => Promise<void>;
}

const LAYOUT_OPTIONS: Array<{
  id: SectionLayout;
  label: string;
  badge: string;
  desc: string;
  supportsSlide: boolean;
  icon: typeof Slideshow;
}> = [
  {
    id: "subgroup-slider",
    label: "Sub-Group Book & Swap Deck",
    badge: "Book & Swap",
    desc: "Chapter tabs on top; swipe or flip artworks sideways inside Book, Cards, or Single stage",
    supportsSlide: true,
    icon: Slideshow,
  },
  {
    id: "horizontal-shelves",
    label: "Horizontal Rails per Group",
    badge: "H-Rails",
    desc: "Stack all sub-groups with a side-scrolling art rail inside each",
    supportsSlide: false,
    icon: Rows,
  },
  {
    id: "continuous-carousel",
    label: "Cinematic Center Carousel",
    badge: "Carousel",
    desc: "Large center plate with peeking left/right slides & arrows",
    supportsSlide: true,
    icon: ImageSquare,
  },
  {
    id: "book-spreads",
    label: "Open Exhibition Art Book",
    badge: "Open Book",
    desc: "Two-page museum book with plaque on left, plate on right & page turns",
    supportsSlide: true,
    icon: BookBookmark,
  },
  {
    id: "printed-folio",
    label: "Hardcover Folio & Strips",
    badge: "Folio Book",
    desc: "Interactive closeable hardcover art book + 9:16 vertical strips",
    supportsSlide: true,
    icon: BookOpen,
  },
  {
    id: "spotlight-feature",
    label: "Spotlight + Filmstrip",
    badge: "Filmstrip",
    desc: "Large active spotlight plate with clickable horizontal thumbnail strip",
    supportsSlide: true,
    icon: FilmStrip,
  },
  {
    id: "staggered-spreads",
    label: "Staggered Editorial Spreads",
    badge: "Spreads",
    desc: "2-column alternating wide gallery plates with filter tabs",
    supportsSlide: false,
    icon: SquaresFour,
  },
  {
    id: "curated-grid",
    label: "Curated Grid / Archive",
    badge: "Grid",
    desc: "Adaptive multi-column museum grid with section or group filters",
    supportsSlide: false,
    icon: GridFour,
  },
];

const ASPECT_OPTIONS: Array<{ value: CardAspectMode; label: string }> = [
  { value: "auto", label: "Auto (Natural Ratio)" },
  { value: "poster", label: "Uniform Portrait (3:4)" },
  { value: "spread", label: "Uniform Wide (16:9)" },
  { value: "square", label: "Uniform Square (1:1)" },
  { value: "bookmark", label: "Uniform Tall (9:16)" },
];

const TONE_OPTIONS: Array<{ value: SectionDepthTone; label: string }> = [
  { value: "auto", label: "Auto (Follow Ocean Depth)" },
  { value: "light", label: "Light Water (Dark Ink)" },
  { value: "deep", label: "Deep Water (Light Ink)" },
];

export function SectionsManager({
  site,
  sections,
  artworks,
  saving,
  onSaveSections,
}: SectionsManagerProps) {
  const [draft, setDraft] = useState<PortfolioSection[]>(sections);
  const [expandedId, setExpandedId] = useState<string | null>(
    sections[0]?.id ?? null
  );
  const [newGroupTitles, setNewGroupTitles] = useState<Record<string, string>>(
    {}
  );
  const [previewGroupIndex, setPreviewGroupIndex] = useState<
    Record<string, number>
  >({});
  const [previewSpreadIndex, setPreviewSpreadIndex] = useState<
    Record<string, number>
  >({});
  const [uploadingCoverKey, setUploadingCoverKey] = useState<string | null>(
    null
  );
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  useEffect(() => {
    setDraft(sections);
  }, [sections]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(sections);

  const updateSection = (id: string, patch: Partial<PortfolioSection>) => {
    setDraft((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, ...patch } : sec))
    );
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= draft.length) return;
    setDraft((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const addSection = (layout: SectionLayout, isArchive = false) => {
    const baseTitle = isArchive
      ? "Archive"
      : layout === "book-spreads"
      ? "Exhibition Book"
      : layout === "printed-folio"
      ? "Printed Folio"
      : layout === "continuous-carousel"
      ? "Featured Showcase"
      : layout === "spotlight-feature"
      ? "Curated Spotlight"
      : layout === "staggered-spreads"
      ? "Panoramic Spreads"
      : "New Section";
    const uniqueSuffix = String(Date.now()).slice(-4);
    const id = `${slugifyId(baseTitle)}-${uniqueSuffix}`;

    const created: PortfolioSection = {
      id,
      title: baseTitle,
      navLabel: baseTitle.split(" ")[0] || "Section",
      subtitle: "",
      visible: true,
      showInNav: true,
      source: isArchive ? "all" : "section",
      layout,
      cardAspect: "auto",
      columns: isArchive ? 4 : 3,
      tone: isArchive ? "deep" : "auto",
      artworkStage: "book",
      slideAnimation: "book-turn",
      revealAnimation: "curtain",
      autoPlaySeconds: 0,
      showBookStrips: true,
      groups: isArchive
        ? []
        : [
            { id: `series-a-${uniqueSuffix}`, title: "Series One" },
            { id: `series-b-${uniqueSuffix}`, title: "Series Two" },
          ],
    };

    setDraft((prev) => [...prev, created]);
    setExpandedId(id);
    setAddMenuOpen(false);
  };

  const duplicateSection = (sec: PortfolioSection) => {
    const suffix = String(Date.now()).slice(-4);
    const copy: PortfolioSection = {
      ...sec,
      id: `${sec.id}-${suffix}`,
      title: `${sec.title} Copy`,
      navLabel: `${sec.navLabel}`.slice(0, 20),
      groups: sec.groups.map((g) => ({
        ...g,
        id: `${g.id}-${suffix}`,
      })),
    };
    const idx = draft.findIndex((s) => s.id === sec.id);
    const next = [...draft];
    next.splice(idx + 1, 0, copy);
    setDraft(next);
    setExpandedId(copy.id);
  };

  const deleteSection = (sec: PortfolioSection) => {
    const assignedCount =
      sec.source === "all"
        ? 0
        : artworks.filter((a) => a.sectionId === sec.id).length;
    const msg =
      assignedCount > 0
        ? `Remove section "${sec.title}"? Its ${assignedCount} artwork(s) will stay safe in your library as Unassigned so you can move them anytime.`
        : `Remove section "${sec.title}" from your homepage layout?`;
    if (!window.confirm(msg)) return;
    setDraft((prev) => prev.filter((s) => s.id !== sec.id));
    if (expandedId === sec.id) {
      setExpandedId(null);
    }
  };

  const addGroup = (sectionId: string) => {
    const rawTitle = (newGroupTitles[sectionId] || "").trim();
    if (!rawTitle) return;
    const sec = draft.find((s) => s.id === sectionId);
    if (!sec) return;
    const existingIds = new Set(sec.groups.map((g) => g.id));
    let newId = slugifyId(rawTitle, "group");
    if (existingIds.has(newId)) {
      newId = `${newId}-${String(Date.now()).slice(-3)}`;
    }
    updateSection(sectionId, {
      groups: [...sec.groups, { id: newId, title: rawTitle }],
    });
    setNewGroupTitles((prev) => ({ ...prev, [sectionId]: "" }));
  };

  const updateGroup = (
    sectionId: string,
    groupId: string,
    patch: { title?: string; description?: string; coverImage?: string }
  ) => {
    const sec = draft.find((s) => s.id === sectionId);
    if (!sec) return;
    updateSection(sectionId, {
      groups: sec.groups.map((g) =>
        g.id === groupId ? { ...g, ...patch } : g
      ),
    });
  };

  const handleUploadGroupCover = async (
    sectionId: string,
    groupId: string,
    file: File
  ) => {
    const key = `${sectionId}:${groupId}`;
    setUploadingCoverKey(key);
    try {
      const pngFile = await prepareBookCoverPng(file);
      const fd = new FormData();
      fd.append("file", pngFile);
      const res = await fetch("/api/studio/upload", {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) {
        updateGroup(sectionId, groupId, { coverImage: data.url });
      } else if (data.error) {
        window.alert(data.error);
      }
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Please upload a valid transparent PNG (.png) file."
      );
    } finally {
      setUploadingCoverKey(null);
    }
  };

  const moveGroup = (sectionId: string, idx: number, delta: -1 | 1) => {
    const sec = draft.find((s) => s.id === sectionId);
    if (!sec) return;
    const target = idx + delta;
    if (target < 0 || target >= sec.groups.length) return;
    const nextGroups = [...sec.groups];
    const [moved] = nextGroups.splice(idx, 1);
    nextGroups.splice(target, 0, moved);
    updateSection(sectionId, { groups: nextGroups });
  };

  const removeGroup = (sectionId: string, groupId: string, title: string) => {
    const count = artworks.filter(
      (a) => a.sectionId === sectionId && a.groupId === groupId
    ).length;
    const ok = window.confirm(
      count > 0
        ? `Delete sub-group "${title}"? Its ${count} artwork(s) will remain inside this section under "More Works".`
        : `Delete sub-group "${title}"?`
    );
    if (!ok) return;
    const sec = draft.find((s) => s.id === sectionId);
    if (!sec) return;
    updateSection(sectionId, {
      groups: sec.groups.filter((g) => g.id !== groupId),
    });
  };

  const handlePublish = async () => {
    await onSaveSections(draft);
  };

  const visibleDraftSections = draft.filter((s) => s.visible);

  return (
    <div className="mt-7 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
      {/* LEFT: INTERACTIVE SECTION, LAYOUT & ANIMATION BUILDER */}
      <div className="space-y-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#082e29]/12 bg-[#f8fcfa] px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-[#082e29]">
              Homepage Sections, Layouts &amp; Animations
            </p>
            <p className="text-xs text-[#38665f]">
              Choose from 8 exhibition layouts (carousels, books, sliders, grids) and 12 slide animation models per section.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setAddMenuOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#136d5f]/30 bg-[#edf7f4] px-3.5 py-2 text-xs font-semibold text-[#136d5f] transition-colors hover:bg-[#dcefe9]"
              >
                <Plus size={14} weight="bold" />
                <span>Add Section</span>
              </button>

              {addMenuOpen && (
                <div className="absolute right-0 top-11 z-20 max-h-96 w-80 overflow-y-auto rounded-xl border border-[#082e29]/15 bg-white p-2 shadow-xl">
                  <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#3b6a62]">
                    Pick a Section Layout Starter
                  </p>
                  {LAYOUT_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          addSection(opt.id, opt.id === "curated-grid")
                        }
                        className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#edf7f4]"
                      >
                        <Icon
                          size={16}
                          weight="light"
                          className="mt-0.5 shrink-0 text-[#136d5f]"
                        />
                        <span>
                          <span className="block text-xs font-semibold text-[#082e29]">
                            {opt.label}
                          </span>
                          <span className="block text-[10px] text-[#3b6a62]">
                            {opt.desc}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={saving || !isDirty}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e48a3b] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#cf772b] disabled:opacity-45"
            >
              {saving ? (
                <>
                  <SpinnerGap size={14} className="animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Check size={14} weight="bold" />
                  <span>{isDirty ? "Publish Layout" : "Saved Live"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Ordered Section Cards */}
        <div className="space-y-3">
          {draft.map((sec, idx) => {
            const expanded = expandedId === sec.id;
            const assignedWorks = getSectionArtworks(sec, artworks);
            const layoutMeta =
              LAYOUT_OPTIONS.find((l) => l.id === sec.layout) ??
              LAYOUT_OPTIONS[0];
            const LayoutIcon = layoutMeta.icon;

            return (
              <div
                key={sec.id}
                className={`overflow-hidden rounded-xl border transition-colors ${
                  expanded
                    ? "border-[#136d5f] bg-[#f8fcfa] shadow-sm"
                    : "border-[#082e29]/12 bg-[#f8fcfa] hover:border-[#136d5f]/40"
                } ${!sec.visible ? "opacity-70" : ""}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : sec.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e2f3ec] font-mono text-xs font-semibold text-[#136d5f]">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-display text-xl font-medium text-[#082e29]">
                          {sec.title}
                        </span>
                        {!sec.visible && (
                          <span className="rounded-full bg-[#082e29]/10 px-2 py-0.5 text-[10px] font-semibold text-[#38665f]">
                            Hidden
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#38665f]">
                        <span className="inline-flex items-center gap-1 font-medium text-[#136d5f]">
                          <LayoutIcon size={12} weight="light" />
                          {layoutMeta.label}
                        </span>
                        <span>·</span>
                        <span>
                          {sec.source === "all"
                            ? `All ${assignedWorks.length} works`
                            : `${assignedWorks.length} works`}
                        </span>
                        {sec.groups.length > 0 && (
                          <>
                            <span>·</span>
                            <span>
                              {sec.groups.length}{" "}
                              {sec.layout === "subgroup-slider" &&
                              (sec.artworkStage ?? "book") === "book"
                                ? "books"
                                : "sub-groups"}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      title="Move section up"
                      aria-label={`Move ${sec.title} up`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                    >
                      <ArrowUp size={13} weight="light" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      title="Move section down"
                      aria-label={`Move ${sec.title} down`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                    >
                      <ArrowDown size={13} weight="light" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(sec.id, { visible: !sec.visible })
                      }
                      title={sec.visible ? "Hide section" : "Show section"}
                      aria-label={
                        sec.visible
                          ? `Hide ${sec.title}`
                          : `Show ${sec.title}`
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f]"
                    >
                      {sec.visible ? (
                        <Eye size={14} weight="light" />
                      ) : (
                        <EyeSlash size={14} weight="light" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateSection(sec)}
                      title="Duplicate section"
                      aria-label={`Duplicate ${sec.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f]"
                    >
                      <Copy size={13} weight="light" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSection(sec)}
                      title="Delete section"
                      aria-label={`Delete ${sec.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 hover:bg-red-50"
                    >
                      <Trash size={13} weight="light" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : sec.id)}
                      aria-label={
                        expanded ? "Collapse editor" : "Expand editor"
                      }
                      className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#edf7f4] text-[#136d5f] hover:bg-[#dcefe9]"
                    >
                      {expanded ? (
                        <CaretUp size={14} weight="bold" />
                      ) : (
                        <CaretDown size={14} weight="bold" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Editor */}
                {expanded && (
                  <div className="space-y-5 border-t border-[#082e29]/10 bg-white px-4 py-5 sm:px-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Section Heading
                        </label>
                        <input
                          type="text"
                          value={sec.title}
                          onChange={(e) =>
                            updateSection(sec.id, { title: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Navbar Short Label
                        </label>
                        <input
                          type="text"
                          value={sec.navLabel}
                          onChange={(e) =>
                            updateSection(sec.id, { navLabel: e.target.value })
                          }
                          placeholder="e.g. Traditional"
                          className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-sm text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Curatorial Subtitle (optional)
                        </label>
                        <input
                          type="text"
                          value={sec.subtitle || ""}
                          onChange={(e) =>
                            updateSection(sec.id, { subtitle: e.target.value })
                          }
                          placeholder="Short description beneath the section title..."
                          className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 rounded-lg border border-[#082e29]/10 bg-[#f6fbf9] px-3.5 py-2.5 text-xs">
                      <label className="flex cursor-pointer items-center gap-2 font-medium text-[#082e29]">
                        <input
                          type="checkbox"
                          checked={sec.showInNav}
                          onChange={(e) =>
                            updateSection(sec.id, {
                              showInNav: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-[#136d5f]"
                        />
                        <NavigationArrow size={13} weight="light" />
                        <span>Show in top Navbar</span>
                      </label>

                      <div className="ml-auto flex items-center gap-2">
                        <span className="text-[11px] font-medium text-[#3b6a62]">
                          Content Source:
                        </span>
                        <select
                          value={sec.source}
                          onChange={(e) =>
                            updateSection(sec.id, {
                              source: e.target.value as "section" | "all",
                            })
                          }
                          className="rounded-md border border-[#082e29]/16 bg-white px-2.5 py-1 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                        >
                          <option value="section">Assigned to this Section</option>
                          <option value="all">All Artworks (Archive)</option>
                        </select>
                      </div>
                    </div>

                    {/* 8 Visual Section Layouts */}
                    <div>
                      <p className="text-[11px] font-semibold text-[#082e29]">
                        Section Layout Engine (8 Modes)
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {LAYOUT_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const active = sec.layout === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                updateSection(sec.id, {
                                  layout: opt.id,
                                  slideAnimation:
                                    opt.id === "book-spreads" &&
                                    sec.slideAnimation === "glide"
                                      ? "book-turn"
                                      : sec.slideAnimation,
                                })
                              }
                              className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors ${
                                active
                                  ? "border-[#136d5f] bg-[#edf7f4]"
                                  : "border-[#082e29]/12 bg-white hover:border-[#136d5f]/45"
                              }`}
                            >
                              <Icon
                                size={17}
                                weight={active ? "fill" : "light"}
                                className={`mt-0.5 shrink-0 ${
                                  active ? "text-[#136d5f]" : "text-[#3b6a62]"
                                }`}
                              />
                              <span>
                                <span className="block text-xs font-semibold text-[#082e29]">
                                  {opt.label}
                                </span>
                                <span className="mt-0.5 block text-[10px] leading-snug text-[#3b6a62]">
                                  {opt.desc}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Artwork Swap Stage Picker (for Sub-Group Book & Swap Deck) */}
                    {sec.layout === "subgroup-slider" && (
                      <div className="rounded-xl border border-[#082e29]/12 bg-[#f6fbf9] p-4">
                        <p className="text-[11px] font-semibold text-[#082e29]">
                          Artwork Presentation Stage (Inside Each Sub-Group)
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#38665f]">
                          Swiping left/right flips artworks inside the active sub-group without leaving the chapter.
                        </p>
                        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {(
                            [
                              {
                                id: "book" as ArtworkStageMode,
                                label: "Exhibition Book (Default)",
                                desc: "Bound linen book: 2 pages desktop, 1 page swipe mobile",
                              },
                              {
                                id: "cards" as ArtworkStageMode,
                                label: "Gallery Plate Deck",
                                desc: "Frameless plates swapping 2-3 per slide",
                              },
                              {
                                id: "single" as ArtworkStageMode,
                                label: "Single Masterpiece",
                                desc: "1 large artwork + story plaque per swipe",
                              },
                            ] as const
                          ).map((st) => {
                            const active = (sec.artworkStage ?? "book") === st.id;
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() =>
                                  updateSection(sec.id, { artworkStage: st.id })
                                }
                                className={`rounded-lg border p-2.5 text-left transition-colors ${
                                  active
                                    ? "border-[#136d5f] bg-white shadow-xs"
                                    : "border-[#082e29]/10 bg-white/60 hover:border-[#136d5f]/40"
                                }`}
                              >
                                <span className="block text-[11px] font-semibold text-[#082e29]">
                                  {st.label}
                                </span>
                                <span className="mt-0.5 block text-[10px] leading-snug text-[#3b6a62]">
                                  {st.desc}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Interactive Slide & Scroll Animation Choreography Picker */}
                    <AnimationPreviewPicker
                      slideAnimation={sec.slideAnimation}
                      revealAnimation={sec.revealAnimation}
                      sampleArtworks={
                        assignedWorks.length > 0 ? assignedWorks : artworks
                      }
                      showSlidePicker={layoutMeta.supportsSlide}
                      showRevealPicker
                      onChangeSlide={(next) =>
                        updateSection(sec.id, { slideAnimation: next })
                      }
                      onChangeReveal={(next) =>
                        updateSection(sec.id, { revealAnimation: next })
                      }
                    />

                    {/* Fine-Tuning Options */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Card Frame Ratio
                        </label>
                        <select
                          value={sec.cardAspect}
                          onChange={(e) =>
                            updateSection(sec.id, {
                              cardAspect: e.target.value as CardAspectMode,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-2.5 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                        >
                          {ASPECT_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Desktop Columns
                        </label>
                        <select
                          value={sec.columns}
                          onChange={(e) =>
                            updateSection(sec.id, {
                              columns: Number(e.target.value) as 2 | 3 | 4,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-2.5 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                        >
                          <option value={2}>2 Columns</option>
                          <option value={3}>3 Columns</option>
                          <option value={4}>4 Columns</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Ocean Contrast
                        </label>
                        <select
                          value={sec.tone}
                          onChange={(e) =>
                            updateSection(sec.id, {
                              tone: e.target.value as SectionDepthTone,
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-2.5 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                        >
                          {TONE_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Auto-Slide Timer
                        </label>
                        <select
                          value={sec.autoPlaySeconds}
                          disabled={!layoutMeta.supportsSlide}
                          onChange={(e) =>
                            updateSection(sec.id, {
                              autoPlaySeconds: Number(e.target.value),
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-[#082e29]/18 bg-white px-2.5 py-2 text-xs text-[#082e29] focus:border-[#136d5f] focus:outline-none disabled:opacity-45"
                        >
                          <option value={0}>Manual (Off)</option>
                          <option value={5}>Every 5 seconds</option>
                          <option value={8}>Every 8 seconds</option>
                          <option value={12}>Every 12 seconds</option>
                        </select>
                      </div>
                    </div>

                    {sec.layout === "printed-folio" && (
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#082e29]/10 bg-[#f6fbf9] px-3.5 py-2.5 text-xs font-medium text-[#082e29]">
                        <input
                          type="checkbox"
                          checked={sec.showBookStrips !== false}
                          onChange={(e) =>
                            updateSection(sec.id, {
                              showBookStrips: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-[#136d5f]"
                        />
                        <span>
                          Show 4 vertical bookmark strips beside the hardcover art book
                        </span>
                      </label>
                    )}

                    {/* Sub-Groups Manager */}
                    {sec.source === "section" && (
                      <div className="rounded-xl border border-[#082e29]/12 bg-[#edf7f4]/75 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#082e29]">
                              Sub-Groups (Slide Order Left to Right)
                            </p>
                            <p className="text-[11px] text-[#38665f]">
                              Organize works into sub-groups inside {sec.title}.
                            </p>
                          </div>
                          <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#136d5f]">
                            {sec.groups.length} groups
                          </span>
                        </div>

                        <div className="mt-3 space-y-2.5">
                          {sec.groups.map((grp, gIdx) => {
                            const grpWorks = artworks.filter(
                              (a) =>
                                a.sectionId === sec.id && a.groupId === grp.id
                            );
                            const grpCount = grpWorks.length;
                            const resolvedCover =
                              grp.coverImage || grpWorks[0]?.image || "";
                            const coverUploadKey = `${sec.id}:${grp.id}`;
                            const isUploadingCover =
                              uploadingCoverKey === coverUploadKey;

                            return (
                              <div
                                key={grp.id}
                                className="space-y-2 rounded-lg border border-[#082e29]/10 bg-white p-2.5"
                              >
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e2f3ec] font-mono text-[10px] font-semibold text-[#136d5f]">
                                    {gIdx + 1}
                                  </span>
                                  <div className="grid flex-1 grid-cols-1 gap-1.5 sm:grid-cols-2">
                                    <input
                                      type="text"
                                      value={grp.title}
                                      onChange={(e) =>
                                        updateGroup(sec.id, grp.id, {
                                          title: e.target.value,
                                        })
                                      }
                                      placeholder="Sub-group book title"
                                      className="rounded-md border border-[#082e29]/14 px-2.5 py-1.5 text-xs font-medium text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                                    />
                                    <input
                                      type="text"
                                      value={grp.description || ""}
                                      onChange={(e) =>
                                        updateGroup(sec.id, grp.id, {
                                          description: e.target.value,
                                        })
                                      }
                                      placeholder="Optional description (shown when book opens)..."
                                      className="rounded-md border border-[#082e29]/14 px-2.5 py-1.5 text-xs text-[#3b6a62] placeholder:text-[#7da39c] focus:border-[#136d5f] focus:outline-none"
                                    />
                                  </div>

                                  <div className="flex items-center justify-end gap-1">
                                    <span className="mr-1 rounded-full bg-[#edf7f4] px-2 py-0.5 text-[10px] font-medium text-[#136d5f]">
                                      {grpCount} works
                                    </span>
                                    <button
                                      type="button"
                                      disabled={gIdx === 0}
                                      onClick={() => moveGroup(sec.id, gIdx, -1)}
                                      title="Move earlier on bookshelf"
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                                    >
                                      <ArrowUp size={12} weight="light" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={gIdx === sec.groups.length - 1}
                                      onClick={() => moveGroup(sec.id, gIdx, 1)}
                                      title="Move later on bookshelf"
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                                    >
                                      <ArrowDown size={12} weight="light" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        removeGroup(sec.id, grp.id, grp.title)
                                      }
                                      title="Delete sub-group"
                                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-white text-red-700 hover:bg-red-50"
                                    >
                                      <Trash size={12} weight="light" />
                                    </button>
                                  </div>
                                </div>

                                {/* Customizable Closed Book Cover Center Preview Image */}
                                <div className="flex flex-wrap items-center gap-2 border-t border-[#082e29]/8 pt-2 pl-0 sm:pl-8">
                                  <div className="book-paper-surface relative flex h-10 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-[#14554c]/35 p-0.5">
                                    {resolvedCover ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={resolvedCover}
                                        alt={`${grp.title} cover preview`}
                                        className="max-h-full max-w-full object-contain mix-blend-multiply"
                                      />
                                    ) : (
                                      <BookOpen
                                        size={13}
                                        className="text-[#136d5f]/50"
                                      />
                                    )}
                                  </div>

                                  <div className="min-w-[160px] flex-1">
                                    <span className="block text-[10px] font-semibold text-[#245750]">
                                      Book Cover Preview Image
                                    </span>
                                    <select
                                      aria-label={`Cover preview image for ${grp.title}`}
                                      value={grp.coverImage || ""}
                                      onChange={(e) =>
                                        updateGroup(sec.id, grp.id, {
                                          coverImage:
                                            e.target.value || undefined,
                                        })
                                      }
                                      className="mt-0.5 w-full rounded-md border border-[#082e29]/14 bg-[#f7fcfa] px-2 py-1 text-[11px] text-[#082e29] focus:border-[#136d5f] focus:outline-none"
                                    >
                                      <option value="">
                                        Auto (First artwork in {grp.title})
                                      </option>
                                      {grpWorks.length > 0 && (
                                        <optgroup label={`In ${grp.title}`}>
                                          {grpWorks.map((a) => (
                                            <option key={a.id} value={a.image}>
                                              {a.title}
                                            </option>
                                          ))}
                                        </optgroup>
                                      )}
                                      <optgroup label="All Library Artworks">
                                        {artworks.map((a) => (
                                          <option
                                            key={`lib-${a.id}`}
                                            value={a.image}
                                          >
                                            {a.title}
                                          </option>
                                        ))}
                                      </optgroup>
                                      {grp.coverImage &&
                                        !artworks.some(
                                          (a) => a.image === grp.coverImage
                                        ) && (
                                          <option value={grp.coverImage}>
                                            Custom Uploaded Cover
                                          </option>
                                        )}
                                    </select>
                                  </div>

                                  <label
                                    title="Upload transparent PNG (no-bg) cover image. Soft fade frame is applied automatically."
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#136d5f]/30 bg-[#edf7f4] px-2.5 py-1 text-[10px] font-semibold text-[#136d5f] hover:bg-[#dcefe9]"
                                  >
                                    <input
                                      type="file"
                                      accept="image/png,.png"
                                      className="hidden"
                                      disabled={isUploadingCover}
                                      onChange={(e) => {
                                        const f = e.target.files?.[0];
                                        if (f) {
                                          void handleUploadGroupCover(
                                            sec.id,
                                            grp.id,
                                            f
                                          );
                                        }
                                        e.target.value = "";
                                      }}
                                    />
                                    {isUploadingCover ? (
                                      <>
                                        <SpinnerGap
                                          size={11}
                                          className="animate-spin"
                                        />
                                        <span>Uploading PNG...</span>
                                      </>
                                    ) : (
                                      <>
                                        <UploadSimple
                                          size={11}
                                          weight="bold"
                                        />
                                        <span>Upload PNG Cover</span>
                                      </>
                                    )}
                                  </label>
                                </div>
                                <p className="mt-1 text-[10px] text-[#456761]">
                                  Transparent PNG (no-bg) supported · Auto soft-fade frame
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        <div className="mt-3 flex items-center gap-2">
                          <input
                            type="text"
                            value={newGroupTitles[sec.id] || ""}
                            onChange={(e) =>
                              setNewGroupTitles((prev) => ({
                                ...prev,
                                [sec.id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addGroup(sec.id);
                              }
                            }}
                            placeholder="Add sub-group (e.g. Gouache, Murals)..."
                            className="flex-1 rounded-lg border border-[#082e29]/18 bg-white px-3 py-2 text-xs text-[#082e29] placeholder:text-[#6c928b] focus:border-[#136d5f] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => addGroup(sec.id)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#136d5f] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0e574c]"
                          >
                            <Plus size={13} weight="bold" />
                            <span>Add Group</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT: LIVE OCEAN PAGE ARCHITECTURE PREVIEW */}
      <div className="lg:sticky lg:top-24 lg:col-span-5">
        <div className="overflow-hidden rounded-2xl border border-[#082e29]/14 bg-[#f8fcfa] shadow-sm">
          <div className="flex items-center justify-between border-b border-[#082e29]/10 bg-[#edf7f4] px-4 py-3">
            <div>
              <p className="text-xs font-semibold text-[#082e29]">
                Live Homepage Blueprint
              </p>
              <p className="text-[10px] text-[#38665f]">
                Click sub-group pills below to preview live flow
              </p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#136d5f]">
              {visibleDraftSections.length} live rooms
            </span>
          </div>

          <div
            className="lg:max-h-[78dvh] lg:overflow-y-auto"
            style={{
              background:
                "linear-gradient(180deg, #ddf0ea 0%, #b4ddd2 28%, #70b0a4 56%, #2b6860 80%, #133a35 100%)",
            }}
          >
            <div className="flex items-center justify-between border-b border-[#082e29]/12 bg-[#ddf0ea]/90 px-4 py-2.5">
              <span className="font-display text-sm font-medium text-[#082e29]">
                {site.brandName}
              </span>
              <div className="flex items-center gap-3 text-[10px] font-medium text-[#245750]">
                {visibleDraftSections
                  .filter((s) => s.showInNav)
                  .slice(0, 5)
                  .map((s) => (
                    <span key={s.id} className="truncate">
                      {s.navLabel || s.title}
                    </span>
                  ))}
              </div>
            </div>

            <div className="border-b border-[#082e29]/10 px-4 py-4">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-lg font-medium leading-none text-[#082e29]">
                  {site.heroPrefix}{" "}
                  <span className="italic text-[#136d5f]">
                    {site.heroAccent}
                  </span>{" "}
                  {site.heroSuffix}
                </p>
                <span className="rounded-full bg-[#082e29]/10 px-2 py-0.5 text-[9px] font-medium text-[#1d4c45]">
                  Hero: {site.heroLayout}
                </span>
              </div>
              <p className="mt-1 truncate text-[9px] text-[#35635c]">
                {site.heroSubtitle}
              </p>
            </div>

            <div className="divide-y divide-[#082e29]/10">
              {visibleDraftSections.map((sec, idx) => {
                const tone = resolveSectionTone(
                  sec,
                  idx,
                  visibleDraftSections.length
                );
                const isDeep = tone === "deep";
                const secWorks = getSectionArtworks(sec, artworks);
                const activeGrpIdx = Math.min(
                  previewGroupIndex[sec.id] ?? 0,
                  Math.max(0, sec.groups.length - 1)
                );
                const activeGrp = sec.groups[activeGrpIdx];
                const shownWorks =
                  sec.layout === "subgroup-slider" && activeGrp
                    ? secWorks.filter((a) => a.groupId === activeGrp.id)
                    : secWorks;
                const meta =
                  LAYOUT_OPTIONS.find((l) => l.id === sec.layout) ??
                  LAYOUT_OPTIONS[0];

                return (
                  <div key={sec.id} className="px-4 py-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className={`font-display text-base font-medium ${
                          isDeep ? "text-[#eff8f5]" : "text-[#082e29]"
                        }`}
                      >
                        {sec.title}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${
                          isDeep
                            ? "bg-[#eff8f5]/15 text-[#c4e4db]"
                            : "bg-[#082e29]/10 text-[#1d4c45]"
                        }`}
                      >
                        {meta.badge}
                      </span>
                    </div>

                    {sec.groups.length > 0 &&
                      !(
                        sec.layout === "subgroup-slider" &&
                        (sec.artworkStage ?? "book") === "book"
                      ) && (
                      <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
                        {sec.groups.map((g, gi) => {
                          const selected =
                            sec.layout === "subgroup-slider" &&
                            gi === activeGrpIdx;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() => {
                                setPreviewGroupIndex((prev) => ({
                                  ...prev,
                                  [sec.id]: gi,
                                }));
                                setPreviewSpreadIndex((prev) => ({
                                  ...prev,
                                  [sec.id]: 0,
                                }));
                              }}
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[9px] font-medium transition-colors ${
                                selected
                                  ? isDeep
                                    ? "bg-[#f2aa5c] text-[#082e29]"
                                    : "bg-[#136d5f] text-white"
                                  : isDeep
                                  ? "bg-[#eff8f5]/12 text-[#d0ebe3] hover:bg-[#eff8f5]/20"
                                  : "bg-white/65 text-[#1b4c45] hover:bg-white"
                              }`}
                            >
                              {g.title}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Closed Books Shelf Preview in Blueprint when in Book Mode! */}
                    {sec.layout === "subgroup-slider" &&
                    (sec.artworkStage ?? "book") === "book" &&
                    sec.groups.length > 0 ? (
                      <div className="mt-2.5 grid grid-cols-3 gap-2">
                        {sec.groups.map((g) => {
                          const gItems = secWorks.filter(
                            (a) => a.groupId === g.id
                          );
                          const coverUrl = g.coverImage || gItems[0]?.image;
                          return (
                            <div
                              key={g.id}
                              className="flex aspect-[3/4] overflow-hidden rounded-[4px] bg-gradient-to-br from-[#14554c] to-[#0a302a] text-[#f8f4ec] shadow-md"
                            >
                              <div className="w-1.5 shrink-0 bg-[#07231e]" />
                              <div className="flex flex-1 flex-col items-center justify-between p-1.5 text-center">
                                <div>
                                  <span className="block truncate font-mono text-[6px] uppercase tracking-wider text-[#a7d4c8]">
                                    {sec.navLabel}
                                  </span>
                                  <span className="block truncate font-display text-[8px] font-medium leading-tight">
                                    {g.title}
                                  </span>
                                </div>
                                <div className="book-paper-surface my-1 flex aspect-square w-full max-w-[46px] items-center justify-center overflow-hidden rounded-[1px] border border-[#f2aa5c]/45 p-0.5">
                                  {coverUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={coverUrl}
                                      alt={g.title}
                                      className="max-h-full max-w-full object-contain mix-blend-multiply"
                                    />
                                  ) : null}
                                </div>
                                <span className="font-mono text-[6px] text-[#a7d4c8]">
                                  {gItems.length} PGS
                                </span>
                              </div>
                              <div className="book-stack-right w-1 shrink-0" />
                            </div>
                          );
                        })}
                      </div>
                    ) : shownWorks.length > 0 ? (
                      (sec.layout === "subgroup-slider" &&
                        (sec.artworkStage ?? "book") === "book") ||
                      sec.layout === "book-spreads" ? (
                        (() => {
                          const totalSpreads = Math.max(
                            1,
                            Math.ceil(shownWorks.length / 2)
                          );
                          const spreadIdx = Math.min(
                            previewSpreadIndex[sec.id] ?? 0,
                            totalSpreads - 1
                          );
                          const leftArt = shownWorks[spreadIdx * 2];
                          const rightArt = shownWorks[spreadIdx * 2 + 1];

                          return (
                            <div className="mt-2.5">
                              <div className="mb-1.5 flex items-center justify-between text-[9px]">
                                <span
                                  className={`font-mono ${
                                    isDeep
                                      ? "text-[#c4e4db]"
                                      : "text-[#1d4c45]"
                                  }`}
                                >
                                  Spread 0{spreadIdx + 1} / 0{totalSpreads}
                                </span>
                                {totalSpreads > 1 && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewSpreadIndex((prev) => ({
                                          ...prev,
                                          [sec.id]:
                                            (spreadIdx - 1 + totalSpreads) %
                                            totalSpreads,
                                        }))
                                      }
                                      aria-label={`Previous preview spread in ${sec.title}`}
                                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/80 text-[#082e29] hover:bg-white"
                                    >
                                      <CaretLeft size={10} weight="bold" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewSpreadIndex((prev) => ({
                                          ...prev,
                                          [sec.id]:
                                            (spreadIdx + 1) % totalSpreads,
                                        }))
                                      }
                                      aria-label={`Next preview spread in ${sec.title}`}
                                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/80 text-[#082e29] hover:bg-white"
                                    >
                                      <CaretRight size={10} weight="bold" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              <div className="rounded-[5px] bg-gradient-to-br from-[#124c44] to-[#0e3e37] p-1 shadow-md">
                                <div className="flex items-stretch">
                                  <div
                                    aria-hidden="true"
                                    className="book-stack-left w-1 shrink-0 rounded-l-[1px]"
                                  />
                                  <div className="book-paper-surface relative grid flex-1 grid-cols-2 overflow-hidden rounded-[2px]">
                                    <div
                                      aria-hidden="true"
                                      className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px -translate-x-1/2 bg-[#0e2d27]/20"
                                    />
                                    {/* Left Cotton Page */}
                                    <div className="book-paper-surface isolate relative flex flex-col justify-between bg-[#f9f7f2] p-2 pr-2.5">
                                      <div className="flex items-center justify-start font-mono text-[7px] text-[#5c7872]">
                                        <span>
                                          PAGE{" "}
                                          {String(spreadIdx * 2 + 1).padStart(
                                            2,
                                            "0"
                                          )}
                                        </span>
                                      </div>
                                      <div className="my-1.5 flex aspect-[10/11] w-full items-center justify-center">
                                        <div
                                          className="flex h-full w-full items-center justify-center"
                                          style={
                                            normalizeRotationDeg(
                                              leftArt.rotation
                                            ) !== 0
                                              ? getArtworkRotationStyle(
                                                  leftArt.rotation
                                                )
                                              : undefined
                                          }
                                        >
                                          {/* eslint-disable-next-line @next/next/no-img-element */}
                                          <img
                                            src={leftArt.image}
                                            alt={leftArt.title}
                                            className="max-h-full max-w-full object-contain mix-blend-multiply"
                                          />
                                        </div>
                                      </div>
                                      <p className="truncate font-display text-[9px] font-medium text-[#15312c]">
                                        {leftArt.title}
                                      </p>
                                    </div>

                                    {/* Right Cotton Page (or clean BLANK facing page if odd!) */}
                                    {rightArt ? (
                                      <div className="book-paper-surface isolate relative flex flex-col justify-between bg-[#f9f7f2] p-2 pl-2.5">
                                        <div className="flex items-center justify-end font-mono text-[7px] text-[#5c7872]">
                                          <span>
                                            PAGE{" "}
                                            {String(spreadIdx * 2 + 2).padStart(
                                              2,
                                              "0"
                                            )}
                                          </span>
                                        </div>
                                        <div className="my-1.5 flex aspect-[10/11] w-full items-center justify-center">
                                          <div
                                            className="flex h-full w-full items-center justify-center"
                                            style={
                                              normalizeRotationDeg(
                                                rightArt.rotation
                                              ) !== 0
                                                ? getArtworkRotationStyle(
                                                    rightArt.rotation
                                                  )
                                                : undefined
                                            }
                                          >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                              src={rightArt.image}
                                              alt={rightArt.title}
                                              className="max-h-full max-w-full object-contain mix-blend-multiply"
                                            />
                                          </div>
                                        </div>
                                        <p className="truncate font-display text-[9px] font-medium text-[#15312c]">
                                          {rightArt.title}
                                        </p>
                                      </div>
                                    ) : (
                                      <div className="book-paper-surface relative h-full w-full" />
                                    )}
                                  </div>
                                  <div
                                    aria-hidden="true"
                                    className="book-stack-right w-1 shrink-0 rounded-r-[1px]"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                          {shownWorks.slice(0, 3).map((art) => (
                            <div
                              key={art.id}
                              className="aspect-[4/3] overflow-hidden rounded-[2px] bg-white/30 shadow-xs"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={art.image}
                                alt={art.title}
                                style={getArtworkRotationStyle(art.rotation)}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          ))}
                        </div>
                      )
                    ) : (
                      <p
                        className={`mt-2 text-[10px] ${
                          isDeep ? "text-[#c4e4db]/80" : "text-[#245750]/80"
                        }`}
                      >
                        No artworks in this view yet
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#eff8f5]/15 bg-[#10322e]/75 px-4 py-3 text-[10px] text-[#c4e4db]">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs text-[#eff8f5]">
                  {site.brandName}
                </span>
                <span>
                  {site.showSeabedReef !== false
                    ? "Seabed Reef & Footer"
                    : "Minimal Footer"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
