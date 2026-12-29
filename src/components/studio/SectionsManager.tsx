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
  Slideshow,
  Rows,
  SquaresFour,
  BookOpen,
  GridFour,
  NavigationArrow,
} from "@phosphor-icons/react";
import {
  getSectionArtworks,
  slugifyId,
  type Artwork,
  type CardAspectMode,
  type PortfolioSection,
  type SectionDepthTone,
  type SectionLayout,
  type SiteSettings,
} from "@/data/artworks";
import { resolveSectionTone } from "@/components/sections/DynamicSectionRenderer";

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
  desc: string;
  icon: typeof Slideshow;
}> = [
  {
    id: "subgroup-slider",
    label: "Horizontal Sub-Group Deck",
    desc: "Slide sideways across sub-groups with tabs, arrows, and swipe",
    icon: Slideshow,
  },
  {
    id: "horizontal-shelves",
    label: "Horizontal Rails per Group",
    desc: "Stack all sub-groups with a horizontal sliding rail inside each",
    icon: Rows,
  },
  {
    id: "staggered-spreads",
    label: "Staggered Editorial Spreads",
    desc: "2-column alternating wide gallery plates with filter tabs",
    icon: SquaresFour,
  },
  {
    id: "printed-folio",
    label: "Printed Folio & Strips",
    desc: "Interactive flat-lay hardcover book paired with vertical strips",
    icon: BookOpen,
  },
  {
    id: "curated-grid",
    label: "Curated Grid / Archive",
    desc: "Adaptive multi-column museum grid with section or group filters",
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
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  useEffect(() => {
    setDraft(sections);
  }, [sections]);

  const isDirty = JSON.stringify(draft) !== JSON.stringify(sections);

  const updateSection = (
    id: string,
    patch: Partial<PortfolioSection>
  ) => {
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
      : layout === "printed-folio"
      ? "Printed Folio"
      : layout === "staggered-spreads"
      ? "Featured Spreads"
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
    patch: { title?: string; description?: string }
  ) => {
    const sec = draft.find((s) => s.id === sectionId);
    if (!sec) return;
    updateSection(sectionId, {
      groups: sec.groups.map((g) =>
        g.id === groupId ? { ...g, ...patch } : g
      ),
    });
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
      {/* LEFT: INTERACTIVE SECTION & SUB-GROUP BUILDER */}
      <div className="space-y-5 lg:col-span-7">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#082e29]/12 bg-[#f8fcfa] px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-[#082e29]">
              Homepage Sections &amp; Sub-Groups
            </p>
            <p className="text-xs text-[#38665f]">
              Add, rename, reorder sections, manage horizontal sub-groups, and pick each layout.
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
                <div className="absolute right-0 top-11 z-20 w-72 rounded-xl border border-[#082e29]/15 bg-white p-2 shadow-xl">
                  <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#3b6a62]">
                    Choose Section Starter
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
                {/* Section Summary Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(expanded ? null : sec.id)
                    }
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
                            <span>{sec.groups.length} sub-groups</span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Row Quick Controls */}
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
                      onClick={() =>
                        setExpandedId(expanded ? null : sec.id)
                      }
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

                {/* Expanded Section Editor */}
                {expanded && (
                  <div className="space-y-5 border-t border-[#082e29]/10 bg-white px-4 py-5 sm:px-5">
                    {/* Identity & Visibility */}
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

                    {/* Visibility & Content Source Switches */}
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

                    {/* Visual Layout Selector */}
                    <div>
                      <p className="text-[11px] font-semibold text-[#082e29]">
                        Section Layout Engine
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
                                updateSection(sec.id, { layout: opt.id })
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

                    {/* Fine-Tuning Grid: Aspect, Columns, Ocean Depth Tone */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                          <option value={2}>2 Columns (Large)</option>
                          <option value={3}>3 Columns (Balanced)</option>
                          <option value={4}>4 Columns (Compact)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#082e29]">
                          Ocean Contrast Tone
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
                    </div>

                    {/* Sub-Groups Manager (for non-Archive sections) */}
                    {sec.source === "section" && (
                      <div className="rounded-xl border border-[#082e29]/12 bg-[#edf7f4]/75 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-[#082e29]">
                              Sub-Groups (Slide Order Left to Right)
                            </p>
                            <p className="text-[11px] text-[#38665f]">
                              Visitors slide sideways across these sub-groups inside {sec.title}.
                            </p>
                          </div>
                          <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#136d5f]">
                            {sec.groups.length} groups
                          </span>
                        </div>

                        <div className="mt-3 space-y-2">
                          {sec.groups.map((grp, gIdx) => {
                            const grpCount = artworks.filter(
                              (a) =>
                                a.sectionId === sec.id && a.groupId === grp.id
                            ).length;
                            return (
                              <div
                                key={grp.id}
                                className="flex flex-col gap-2 rounded-lg border border-[#082e29]/10 bg-white p-2.5 sm:flex-row sm:items-center"
                              >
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
                                    placeholder="Sub-group name"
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
                                    placeholder="Optional short note..."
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
                                    title="Move earlier in slide order"
                                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#082e29]/14 bg-white text-[#082e29] hover:border-[#136d5f] disabled:opacity-35"
                                  >
                                    <ArrowUp size={12} weight="light" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={gIdx === sec.groups.length - 1}
                                    onClick={() => moveGroup(sec.id, gIdx, 1)}
                                    title="Move later in slide order"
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
                            );
                          })}
                        </div>

                        {/* Add Sub-Group Input */}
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
                Click any sub-group pill below to preview horizontal slides
              </p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#136d5f]">
              {visibleDraftSections.length} live rooms
            </span>
          </div>

          <div
            className="max-h-[72dvh] overflow-y-auto"
            style={{
              background:
                "linear-gradient(180deg, #ddf0ea 0%, #b4ddd2 28%, #70b0a4 56%, #2b6860 80%, #133a35 100%)",
            }}
          >
            {/* Mini Dynamic Navbar */}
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

            {/* Mini Hero Strip */}
            <div className="border-b border-[#082e29]/10 px-4 py-4">
              <p className="font-display text-lg font-medium leading-none text-[#082e29]">
                {site.heroPrefix}{" "}
                <span className="italic text-[#136d5f]">{site.heroAccent}</span>{" "}
                {site.heroSuffix}
              </p>
              <p className="mt-1 truncate text-[9px] text-[#35635c]">
                {site.heroSubtitle}
              </p>
            </div>

            {/* Mini Dynamic Sections */}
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
                        {sec.layout === "subgroup-slider"
                          ? "Side Slide"
                          : sec.layout === "horizontal-shelves"
                          ? "H-Rails"
                          : sec.layout === "staggered-spreads"
                          ? "Spreads"
                          : sec.layout === "printed-folio"
                          ? "Folio"
                          : "Grid"}
                      </span>
                    </div>

                    {/* Interactive Mini Sub-Group Tabs */}
                    {sec.groups.length > 0 && (
                      <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
                        {sec.groups.map((g, gi) => {
                          const selected =
                            sec.layout === "subgroup-slider" &&
                            gi === activeGrpIdx;
                          return (
                            <button
                              key={g.id}
                              type="button"
                              onClick={() =>
                                setPreviewGroupIndex((prev) => ({
                                  ...prev,
                                  [sec.id]: gi,
                                }))
                              }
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

                    {/* Mini Artwork Strip */}
                    {shownWorks.length > 0 ? (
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
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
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

            {/* Mini Seabed Footer */}
            <div className="border-t border-[#eff8f5]/15 bg-[#10322e]/75 px-4 py-3 text-[10px] text-[#c4e4db]">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs text-[#eff8f5]">
                  {site.brandName}
                </span>
                <span>Seabed Reef &amp; Footer</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
