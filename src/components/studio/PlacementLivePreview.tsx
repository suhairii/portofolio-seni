"use client";

import { useState } from "react";
import {
  CheckCircle,
  Eye,
  BookOpen,
  Book,
  Sparkle,
  CaretLeft,
  CaretRight,
  ArrowClockwise,
} from "@phosphor-icons/react";
import {
  FORMAT_ASPECT_MAP,
  resolveCardAspectClass,
  type Artwork,
  type PortfolioSection,
  type SiteSettings,
} from "@/data/artworks";
import {
  getArtworkRotationStyle,
  normalizeRotationDeg,
} from "@/lib/rotation";

export type PreviewTab = "section" | "hero" | "lightbox";

interface PlacementLivePreviewProps {
  draft: Artwork;
  site: SiteSettings;
  sections: PortfolioSection[];
  existingArtworks: Artwork[];
  activeTab: PreviewTab;
  onChangeTab: (tab: PreviewTab) => void;
}

function PreviewThumb({
  src,
  alt,
  aspectClass,
  rotation,
  highlighted = false,
  dimmed = false,
  badge,
}: {
  src?: string;
  alt: string;
  aspectClass: string;
  rotation?: number;
  highlighted?: boolean;
  dimmed?: boolean;
  badge?: string;
}) {
  const deg = normalizeRotationDeg(rotation);
  const isRotated = deg !== 0;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[2px] transition-all duration-300 ${aspectClass} ${
        highlighted
          ? "ring-2 ring-[#e48a3b] ring-offset-2 ring-offset-transparent shadow-md"
          : dimmed
          ? "opacity-45"
          : "opacity-85"
      } bg-[#cde3dc]`}
    >
      {src ? (
        <div className="flex h-full w-full items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            style={isRotated ? getArtworkRotationStyle(deg) : undefined}
            className={
              isRotated
                ? "h-full w-full object-contain"
                : "h-full w-full object-cover"
            }
          />
        </div>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#d7ece5] px-2 text-center text-[10px] font-medium text-[#2c6259]">
          <Sparkle size={14} weight="light" className="mb-1 opacity-75" />
          <span>Upload artwork to preview</span>
        </div>
      )}
      {badge && (
        <span className="absolute left-1.5 top-1.5 rounded-full bg-[#e48a3b] px-2 py-0.5 text-[9px] font-semibold tracking-wide text-white shadow-xs">
          {badge}
        </span>
      )}
    </div>
  );
}

/**
 * Miniature Cotton-Paper Page inside Studio's Live Book Preview:
 * matches PhysicalBookStage's warm cotton rag paper, PAGE numbering,
 * ink-bonded mix-blend-multiply rendering, and live rotation.
 */
function MiniBookCottonPage({
  src,
  title,
  year,
  medium,
  pageNumber,
  rotation,
  side,
  highlighted = false,
}: {
  src?: string;
  title: string;
  year: string;
  medium: string;
  pageNumber: number;
  rotation?: number;
  side: "left" | "right";
  highlighted?: boolean;
}) {
  const deg = normalizeRotationDeg(rotation);
  const isRotated = deg !== 0;

  return (
    <div
      className={`book-paper-surface relative flex flex-col justify-between p-2.5 sm:p-3 ${
        side === "left" ? "pr-3.5" : "pl-3.5"
      }`}
    >
      {/* Inner Spine Shading */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-10 w-5 ${
          side === "left" ? "right-0" : "left-0"
        }`}
        style={{
          background:
            side === "left"
              ? "linear-gradient(270deg, rgba(12,38,34,0.20) 0%, transparent 100%)"
              : "linear-gradient(90deg, rgba(12,38,34,0.18) 0%, rgba(255,255,255,0.2) 25%, transparent 100%)",
        }}
      />

      {/* PAGE Header */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[8px] tracking-[0.14em] text-[#5c7872]">
        <span>
          {side === "right" ? year : `PAGE ${String(pageNumber).padStart(2, "0")}`}
        </span>
        <span>
          {side === "right" ? `PAGE ${String(pageNumber).padStart(2, "0")}` : year}
        </span>
      </div>

      {/* Ink-Bonded Rotatable Artwork */}
      <div className="relative my-2 flex aspect-[10/11] w-full items-center justify-center">
        {src ? (
          <div
            className={`relative flex items-center justify-center ${
              isRotated ? "aspect-square max-h-full w-full" : "h-full w-full"
            }`}
            style={isRotated ? getArtworkRotationStyle(deg) : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={title}
              className="max-h-full max-w-full object-contain mix-blend-multiply contrast-[1.03]"
            />
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded border border-dashed border-[#082e29]/20 px-2 text-center text-[9px] text-[#5c7872]">
            <Sparkle size={13} weight="light" className="mb-1 opacity-75" />
            <span>Upload artwork</span>
          </div>
        )}
        {highlighted && (
          <span className="pointer-events-none absolute left-0 top-0 rounded-full bg-[#e48a3b] px-1.5 py-0.5 text-[8px] font-semibold text-white shadow-xs">
            Your Work
          </span>
        )}
      </div>

      {/* Printed Bottom Caption */}
      <div className="relative z-10 border-t border-[#15312c]/10 pt-1.5">
        <p className="truncate font-display text-xs font-medium text-[#15312c]">
          {title}
        </p>
        <p className="truncate text-[8px] text-[#5c7872]">{medium}</p>
      </div>

      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.075] mix-blend-multiply"
      />
    </div>
  );
}

function MiniBlankCottonFacingPage() {
  return (
    <div className="book-paper-surface relative h-full w-full overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5"
        style={{
          background:
            "linear-gradient(90deg, rgba(12,38,34,0.18) 0%, rgba(255,255,255,0.2) 25%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="book-paper-grain pointer-events-none absolute inset-0 z-20 opacity-[0.075] mix-blend-multiply"
      />
    </div>
  );
}

export function PlacementLivePreview({
  draft,
  site,
  sections,
  existingArtworks,
  activeTab,
  onChangeTab,
}: PlacementLivePreviewProps) {
  const [miniBookOpen, setMiniBookOpen] = useState(false);

  const others = existingArtworks.filter((item) => item.id !== draft.id);
  const assignedSection =
    sections.find((s) => s.id === draft.sectionId) ??
    sections.find((s) => s.source === "section") ??
    sections[0];
  const assignedGroup = assignedSection?.groups.find(
    (g) => g.id === draft.groupId
  );

  const peersInGroup = assignedSection
    ? others.filter(
        (a) =>
          a.sectionId === assignedSection.id &&
          (!assignedGroup || a.groupId === assignedGroup.id)
      )
    : [];

  const usesBookStage =
    Boolean(assignedSection) &&
    ((assignedSection!.layout === "subgroup-slider" &&
      (assignedSection!.artworkStage ?? "book") === "book") ||
      assignedSection!.layout === "book-spreads");

  const currentPoster =
    others.find((i) => i.heroSlot === "poster" || i.featuredInHero) ??
    others[0];
  const currentStudy =
    others.find((i) => i.heroSlot === "study" && i.id !== currentPoster?.id) ??
    others.find((i) => i.id !== currentPoster?.id);
  const currentSpread =
    others.find(
      (i) =>
        i.heroSlot === "spread" &&
        i.id !== currentPoster?.id &&
        i.id !== currentStudy?.id
    ) ??
    others.find(
      (i) => i.id !== currentPoster?.id && i.id !== currentStudy?.id
    );

  const displayTitle = draft.title.trim() || "Untitled Artwork";
  const displayYear = draft.year.trim() || String(new Date().getFullYear());
  const displaySeries = draft.series.trim() || "Personal Series";
  const displayMedium = draft.medium.trim() || "Mixed media";
  const draftRotation = normalizeRotationDeg(draft.rotation);

  const isPoster = draft.heroSlot === "poster";
  const isStudy = draft.heroSlot === "study";
  const isSpread = draft.heroSlot === "spread";

  return (
    <div className="flex flex-col rounded-xl border border-[#082e29]/14 bg-[#edf7f4] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Eye size={15} weight="light" className="text-[#136d5f]" />
          <span className="text-xs font-semibold text-[#082e29]">
            Live Book &amp; Gallery Preview
          </span>
        </div>
        <span className="rounded-full bg-[#d6ede6] px-2 py-0.5 text-[10px] font-medium text-[#136d5f]">
          Real-time
        </span>
      </div>

      {/* Preview View Tabs */}
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg border border-[#082e29]/10 bg-white/85 p-1">
        {(
          [
            {
              id: "section" as const,
              label: usesBookStage
                ? "Book Page"
                : assignedSection?.navLabel || "Section",
              active: Boolean(draft.sectionId),
            },
            {
              id: "hero" as const,
              label: "Hero Board",
              active: Boolean(draft.heroSlot),
            },
            {
              id: "lightbox" as const,
              label: "Lightbox",
              active: true,
            },
          ] as const
        ).map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
                selected
                  ? "bg-[#082e29] text-[#eff8f5]"
                  : "text-[#2c5c54] hover:bg-[#e5f3ee]"
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {tab.active && (
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    selected ? "bg-[#f2aa5c]" : "bg-[#136d5f]"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Miniature Ocean Canvas (never height-clipped) */}
      <div className="mt-3 overflow-hidden rounded-lg border border-[#082e29]/14 shadow-inner">
        <div className="flex items-center justify-between border-b border-[#082e29]/10 bg-[#f6fbf9] px-3 py-1.5 text-[10px] text-[#45726a]">
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#b8dad0]" />
            <span className="h-2 w-2 rounded-full bg-[#b8dad0]" />
            <span className="h-2 w-2 rounded-full bg-[#b8dad0]" />
          </div>
          <span className="font-mono text-[9px] text-[#3b6a62]">
            portofolio-seni.vercel.app
          </span>
          <span className="text-[9px] font-medium text-[#136d5f]">
            {site.brandName}
          </span>
        </div>

        {/* TAB 1: DYNAMIC SECTION / EXHIBITION BOOK PREVIEW */}
        {activeTab === "section" && (
          <div
            className="p-3.5 sm:p-4"
            style={{
              background:
                "linear-gradient(180deg, #cbe6de 0%, #99cec2 100%)",
            }}
          >
            {assignedSection ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-lg font-medium text-[#082e29]">
                    {assignedSection.title}
                  </p>
                  <div className="flex items-center gap-1">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#082e29]/20 bg-white/50 text-[#082e29]">
                      <CaretLeft size={10} />
                    </span>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#082e29]/20 bg-white/50 text-[#082e29]">
                      <CaretRight size={10} />
                    </span>
                  </div>
                </div>

                {/* Sub-group pills inside preview */}
                {assignedSection.groups.length > 0 && (
                  <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto border-b border-[#082e29]/14 pb-2">
                    {assignedSection.groups.map((g) => {
                      const active = g.id === draft.groupId;
                      return (
                        <span
                          key={g.id}
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[9px] font-medium ${
                            active
                              ? "bg-[#136d5f] text-white"
                              : "bg-white/55 text-[#1d4c45]"
                          }`}
                        >
                          {g.title}
                        </span>
                      );
                    })}
                  </div>
                )}

                {usesBookStage ? (
                  /* AUTHENTIC MINI COTTON-PAPER EXHIBITION BOOK PREVIEW */
                  <div className="mt-3">
                    <div className="relative rounded-[5px] bg-gradient-to-br from-[#124c44] via-[#176157] to-[#0e3e37] p-1.5 shadow-lg">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-0.5 right-6 z-30 h-3.5 w-2 rounded-b-[1px] bg-[#e48a3b]"
                      />
                      <div className="flex items-stretch">
                        <div
                          aria-hidden="true"
                          className="book-stack-left w-1.5 shrink-0 rounded-l-[1px]"
                        />
                        <div className="book-paper-surface relative grid flex-1 grid-cols-2 overflow-hidden rounded-[2px] border border-[#082e29]/18">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-px -translate-x-1/2 bg-[#0e2d27]/20"
                          />
                          <MiniBookCottonPage
                            src={draft.image}
                            title={displayTitle}
                            year={displayYear}
                            medium={displayMedium}
                            pageNumber={1}
                            rotation={draftRotation}
                            side="left"
                            highlighted
                          />
                          {peersInGroup[0] ? (
                            <MiniBookCottonPage
                              src={peersInGroup[0].image}
                              title={peersInGroup[0].title}
                              year={peersInGroup[0].year}
                              medium={peersInGroup[0].medium}
                              pageNumber={2}
                              rotation={peersInGroup[0].rotation}
                              side="right"
                            />
                          ) : (
                            <MiniBlankCottonFacingPage />
                          )}
                        </div>
                        <div
                          aria-hidden="true"
                          className="book-stack-right w-1.5 shrink-0 rounded-r-[1px]"
                        />
                      </div>
                    </div>
                  </div>
                ) : assignedSection.layout === "printed-folio" ? (
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium text-[#062420]">
                        Printed Folio Preview
                      </span>
                      <button
                        type="button"
                        onClick={() => setMiniBookOpen((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-full bg-white/70 px-2 py-0.5 text-[9px] font-medium text-[#082e29]"
                      >
                        {miniBookOpen ? (
                          <>
                            <Book size={10} /> Cover
                          </>
                        ) : (
                          <>
                            <BookOpen size={10} /> Open
                          </>
                        )}
                      </button>
                    </div>
                    <PreviewThumb
                      src={draft.image}
                      alt={displayTitle}
                      rotation={draftRotation}
                      aspectClass={
                        miniBookOpen ? "aspect-[16/9]" : "aspect-[3/4]"
                      }
                      highlighted
                      badge="Your Work"
                    />
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <div>
                      <PreviewThumb
                        src={draft.image}
                        alt={displayTitle}
                        rotation={draftRotation}
                        aspectClass={resolveCardAspectClass(
                          draft,
                          assignedSection.cardAspect
                        )}
                        highlighted
                        badge={assignedGroup?.title || "Your Work"}
                      />
                      <div className="mt-1 flex items-baseline justify-between gap-1">
                        <span className="truncate font-display text-[11px] font-medium text-[#082e29]">
                          {displayTitle}
                        </span>
                        <span className="text-[9px] text-[#245750]">
                          {displayYear}
                        </span>
                      </div>
                    </div>

                    <div>
                      <PreviewThumb
                        src={peersInGroup[0]?.image}
                        alt={peersInGroup[0]?.title || "Peer artwork"}
                        rotation={peersInGroup[0]?.rotation}
                        aspectClass={
                          peersInGroup[0]
                            ? resolveCardAspectClass(
                                peersInGroup[0],
                                assignedSection.cardAspect
                              )
                            : "aspect-[3/4]"
                        }
                        dimmed
                      />
                      <span className="mt-1 block truncate font-display text-[10px] text-[#082e29]/80">
                        {peersInGroup[0]?.title || "Neighboring work"}
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-3 rounded-md bg-white/82 px-2.5 py-2 text-[10px] text-[#082e29]">
                  {draft.sectionId ? (
                    <span>
                      Placed in <strong>{assignedSection.title}</strong>
                      {assignedGroup ? (
                        <>
                          {" "}
                          / <strong>{assignedGroup.title}</strong>
                        </>
                      ) : null}
                      {usesBookStage
                        ? " (Cotton-Paper Exhibition Book)"
                        : ` (${assignedSection.layout})`}
                      .
                    </span>
                  ) : (
                    <span>
                      Select a Section on the left to place this work on your homepage.
                    </span>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-[#082e29]">
                Create a section in the Sections &amp; Layout tab to preview placement.
              </p>
            )}
          </div>
        )}

        {/* TAB 2: HERO BOARD PREVIEW */}
        {activeTab === "hero" && (
          <div
            className="relative p-4"
            style={{
              background:
                "linear-gradient(180deg, #e7f4f0 0%, #d3ece4 52%, #b8dfd5 100%)",
            }}
          >
            <div className="relative flex items-end justify-between border-b border-[#082e29]/15 pb-2">
              <p className="font-display text-lg font-medium leading-none text-[#082e29]">
                {site.heroPrefix}{" "}
                <span className="italic text-[#136d5f]">{site.heroAccent}</span>{" "}
                {site.heroSuffix}
              </p>
              <span className="max-w-[44%] truncate text-[9px] text-[#35635c]">
                {site.heroSubtitle}
              </span>
            </div>

            <div className="relative mt-3 grid grid-cols-12 items-start gap-2.5">
              <div className="col-span-5">
                <PreviewThumb
                  src={isPoster ? draft.image : currentPoster?.image}
                  alt={isPoster ? displayTitle : currentPoster?.title || "Hero"}
                  rotation={isPoster ? draftRotation : currentPoster?.rotation}
                  aspectClass="aspect-[3/4]"
                  highlighted={isPoster}
                  dimmed={!isPoster}
                  badge={isPoster ? "Primary Poster" : undefined}
                />
                <span className="mt-1 block truncate font-display text-[10px] font-medium text-[#082e29]">
                  {isPoster ? displayTitle : currentPoster?.title || "Hero Slot"}
                </span>
              </div>

              <div className="col-span-7 flex flex-col gap-2.5">
                <div>
                  <PreviewThumb
                    src={isStudy ? draft.image : currentStudy?.image}
                    alt={isStudy ? displayTitle : currentStudy?.title || "Study"}
                    rotation={isStudy ? draftRotation : currentStudy?.rotation}
                    aspectClass="aspect-[16/9]"
                    highlighted={isStudy}
                    dimmed={!isStudy}
                    badge={isStudy ? "Top-Right" : undefined}
                  />
                  <span className="mt-1 block truncate font-display text-[10px] text-[#082e29]">
                    {isStudy ? displayTitle : currentStudy?.title || "Top-Right Page"}
                  </span>
                </div>

                <div>
                  <PreviewThumb
                    src={isSpread ? draft.image : currentSpread?.image}
                    alt={
                      isSpread ? displayTitle : currentSpread?.title || "Spread"
                    }
                    rotation={
                      isSpread ? draftRotation : currentSpread?.rotation
                    }
                    aspectClass="aspect-[16/7]"
                    highlighted={isSpread}
                    dimmed={!isSpread}
                    badge={isSpread ? "Bottom-Right" : undefined}
                  />
                  <span className="mt-1 block truncate font-display text-[10px] text-[#082e29]">
                    {isSpread
                      ? displayTitle
                      : currentSpread?.title || "Bottom-Right Page"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 rounded-md bg-white/80 px-2.5 py-2 text-[10px] text-[#082e29]">
              {draft.heroSlot
                ? `Pinned to Hero Board (${draft.heroSlot}) while also staying in its assigned section.`
                : "Not pinned to the top Hero Board (optional spotlight)."}
            </div>
          </div>
        )}

        {/* TAB 3: DEEP ARCHIVE & LIGHTBOX DETAIL */}
        {activeTab === "lightbox" && (
          <div
            className="p-4 text-[#eff8f5]"
            style={{
              background:
                "linear-gradient(180deg, #1f5a52 0%, #143c37 100%)",
            }}
          >
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <div
                className={
                  draft.format === "bookmark"
                    ? "w-24 shrink-0"
                    : draft.format === "poster" || draft.format === "square"
                    ? "w-32 shrink-0"
                    : "w-44 shrink-0"
                }
              >
                <PreviewThumb
                  src={draft.image}
                  alt={displayTitle}
                  rotation={draftRotation}
                  aspectClass={FORMAT_ASPECT_MAP[draft.format]}
                  highlighted
                />
              </div>

              <div className="w-full flex-1 rounded-lg border border-[#eff8f5]/15 bg-[#0e2e2a]/65 p-3">
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#9dd4c7]">
                  Lightbox Inspection Card
                </p>
                <p className="mt-1 font-display text-base font-medium leading-tight text-[#eff8f5]">
                  {displayTitle}
                </p>
                <p className="mt-0.5 text-[10px] text-[#c4e4db]">
                  {displaySeries} / {displayYear}
                </p>
                <p className="mt-1.5 line-clamp-3 text-[10px] leading-relaxed text-[#d9efe9]/85">
                  {draft.description.trim() ||
                    "Your exhibition notes will appear here when visitors open the full-screen Lightbox."}
                </p>
                <p className="mt-2 truncate text-[9px] text-[#9dd4c7]">
                  {displayMedium}
                  {draft.dimensions.trim() ? ` · ${draft.dimensions.trim()}` : ""}
                </p>

                <div className="mt-2.5 flex items-center gap-1.5">
                  {draft.palette.map((hex, i) => (
                    <span
                      key={`${hex}-${i}`}
                      className="h-4 w-4 rounded-full border border-white/25 shadow-xs"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                  <span className="ml-1 text-[9px] text-[#c4e4db]">
                    Auto-detected palette
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Active Assignment & Rotation Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px]">
        <span className="font-medium text-[#35635c]">Placement:</span>
        {assignedSection && draft.sectionId ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#136d5f]/15 px-2 py-0.5 font-semibold text-[#136d5f]">
            <CheckCircle size={11} weight="fill" />
            {assignedSection.title}
            {assignedGroup ? ` / ${assignedGroup.title}` : ""}
          </span>
        ) : (
          <span className="rounded-full bg-[#082e29]/10 px-2 py-0.5 font-medium text-[#38665f]">
            Unassigned
          </span>
        )}
        {draftRotation !== 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#082e29]/10 px-2 py-0.5 font-mono font-semibold text-[#082e29]">
            <ArrowClockwise size={11} weight="bold" />
            {draftRotation > 0 ? `+${draftRotation}` : draftRotation}&deg;
          </span>
        )}
        {draft.heroSlot && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e48a3b]/15 px-2 py-0.5 font-semibold text-[#a85914]">
            <CheckCircle size={11} weight="fill" />
            Hero ({draft.heroSlot})
          </span>
        )}
      </div>
    </div>
  );
}
