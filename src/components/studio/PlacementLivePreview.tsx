"use client";

import { useState } from "react";
import {
  CheckCircle,
  Eye,
  BookOpen,
  Book,
  Sparkle,
} from "@phosphor-icons/react";
import {
  FORMAT_ASPECT_MAP,
  type Artwork,
  type SiteSettings,
} from "@/data/artworks";

export type PreviewScene = "hero" | "spreads" | "edition" | "archive";

interface PlacementLivePreviewProps {
  draft: Artwork;
  site: SiteSettings;
  existingArtworks: Artwork[];
  activeScene: PreviewScene;
  onChangeScene: (scene: PreviewScene) => void;
  onTogglePlacement: (
    field: "featuredInHero" | "featuredInSpreads" | "featuredInBookmarks"
  ) => void;
}

function PreviewThumb({
  src,
  alt,
  aspectClass,
  highlighted = false,
  dimmed = false,
  badge,
}: {
  src?: string;
  alt: string;
  aspectClass: string;
  highlighted?: boolean;
  dimmed?: boolean;
  badge?: string;
}) {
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
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="h-full w-full object-cover" />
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

export function PlacementLivePreview({
  draft,
  site,
  existingArtworks,
  activeScene,
  onChangeScene,
  onTogglePlacement,
}: PlacementLivePreviewProps) {
  const [miniBookOpen, setMiniBookOpen] = useState(false);

  const others = existingArtworks.filter((item) => item.id !== draft.id);
  const currentHero =
    others.find((item) => item.featuredInHero) ?? others[0] ?? null;
  const currentStudy =
    others.find((item) => item.format === "study" && item.id !== currentHero?.id) ??
    others[1] ??
    null;
  const otherSpreads = others.filter((item) => item.featuredInSpreads);
  const currentFeaturedSpread =
    otherSpreads.find((item) => item.id === "current-scroll") ??
    otherSpreads[0] ??
    others[2] ??
    null;
  const otherBookmarks = others.filter((item) => item.featuredInBookmarks);

  const displayTitle = draft.title.trim() || "Untitled Artwork";
  const displayYear = draft.year.trim() || String(new Date().getFullYear());
  const displaySeries = draft.series.trim() || "Personal Series";
  const displayMedium = draft.medium.trim() || "Mixed media";

  const isHeroActive = Boolean(draft.featuredInHero);
  const isSpreadActive = Boolean(draft.featuredInSpreads);
  const isBookmarkActive = Boolean(draft.featuredInBookmarks);
  const isStudyInHero = !isHeroActive && draft.format === "study";

  const scenes: Array<{
    id: PreviewScene;
    label: string;
    active: boolean;
  }> = [
    { id: "hero", label: "Hero", active: isHeroActive || isStudyInHero },
    { id: "spreads", label: "Spreads", active: isSpreadActive },
    {
      id: "edition",
      label: "Folio & Marks",
      active: isHeroActive || isSpreadActive || isBookmarkActive,
    },
    { id: "archive", label: "Archive", active: true },
  ];

  const coverImageForBook = isHeroActive
    ? draft.image
    : currentHero?.image || draft.image;
  const spreadImageForBook = isSpreadActive
    ? draft.image
    : otherSpreads[0]?.image || draft.image;

  return (
    <div className="flex h-full flex-col rounded-xl border border-[#082e29]/14 bg-[#edf7f4] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Eye size={15} weight="light" className="text-[#136d5f]" />
          <span className="text-xs font-semibold text-[#082e29]">
            Live Gallery Preview
          </span>
        </div>
        <span className="rounded-full bg-[#d6ede6] px-2 py-0.5 text-[10px] font-medium text-[#136d5f]">
          Real-time layout
        </span>
      </div>

      {/* Scene Switcher Pills */}
      <div className="mt-3 grid grid-cols-4 gap-1 rounded-lg border border-[#082e29]/10 bg-white/80 p-1">
        {scenes.map((scene) => {
          const selected = activeScene === scene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onChangeScene(scene.id)}
              className={`relative flex items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
                selected
                  ? "bg-[#082e29] text-[#eff8f5]"
                  : "text-[#2c5c54] hover:bg-[#e5f3ee]"
              }`}
            >
              <span className="truncate">{scene.label}</span>
              {scene.active && (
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

      {/* Miniature Ocean Canvas Preview Window */}
      <div className="mt-3 flex-1 overflow-hidden rounded-lg border border-[#082e29]/14 shadow-inner">
        {/* Fake subtle browser header bar */}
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

        {/* SCENE 1: HERO BOARD */}
        {activeScene === "hero" && (
          <div
            className="relative p-4"
            style={{
              background:
                "linear-gradient(180deg, #e7f4f0 0%, #d3ece4 52%, #b8dfd5 100%)",
            }}
          >
            {/* Subtle backlit sun glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-6 top-2 h-14 w-14 rounded-full opacity-60 blur-lg"
              style={{
                background:
                  "radial-gradient(circle, rgba(246,192,118,0.85) 0%, rgba(246,192,118,0) 72%)",
              }}
            />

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
              {/* Left Hero Poster 3:4 */}
              <div className="col-span-5">
                <PreviewThumb
                  src={isHeroActive ? draft.image : currentHero?.image}
                  alt={isHeroActive ? displayTitle : currentHero?.title || "Hero"}
                  aspectClass="aspect-[3/4]"
                  highlighted={isHeroActive}
                  dimmed={!isHeroActive}
                  badge={isHeroActive ? "Your Work" : undefined}
                />
                <div className="mt-1 flex items-baseline justify-between gap-1">
                  <span className="truncate font-display text-[11px] font-medium text-[#082e29]">
                    {isHeroActive ? displayTitle : currentHero?.title || "Hero Slot"}
                  </span>
                  <span className="text-[9px] text-[#35635c]">
                    {isHeroActive ? displayYear : currentHero?.year || ""}
                  </span>
                </div>
              </div>

              {/* Right Column: Study + Featured Spread */}
              <div className="col-span-7 flex flex-col gap-2.5">
                <div>
                  <PreviewThumb
                    src={isStudyInHero ? draft.image : currentStudy?.image}
                    alt={
                      isStudyInHero
                        ? displayTitle
                        : currentStudy?.title || "Study"
                    }
                    aspectClass="aspect-[16/9]"
                    highlighted={isStudyInHero}
                    dimmed={!isStudyInHero}
                    badge={isStudyInHero ? "Study Slot" : undefined}
                  />
                  <span className="mt-1 block truncate font-display text-[10px] text-[#082e29]">
                    {isStudyInHero
                      ? displayTitle
                      : currentStudy?.title || "Study Plate"}
                  </span>
                </div>

                <div>
                  <PreviewThumb
                    src={currentFeaturedSpread?.image}
                    alt={currentFeaturedSpread?.title || "Spread"}
                    aspectClass="aspect-[16/7]"
                    dimmed
                  />
                  <span className="mt-1 block truncate font-display text-[10px] text-[#082e29]">
                    {currentFeaturedSpread?.title || "Featured Spread"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-md bg-white/75 px-2.5 py-2 text-[10px] text-[#082e29]">
              <span>
                {isHeroActive
                  ? "Pinned as Primary Hero Poster and Printed Folio Cover."
                  : isStudyInHero
                  ? "Appears as the top-right Study plate on the Hero Board."
                  : "Not pinned to the Hero Poster slot yet."}
              </span>
              {!isHeroActive && (
                <button
                  type="button"
                  onClick={() => onTogglePlacement("featuredInHero")}
                  className="ml-2 shrink-0 rounded-full bg-[#136d5f] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#0e574c]"
                >
                  Enable Hero
                </button>
              )}
            </div>
          </div>
        )}

        {/* SCENE 2: PANORAMIC SPREADS */}
        {activeScene === "spreads" && (
          <div
            className="p-4"
            style={{
              background:
                "linear-gradient(180deg, #b8dfd5 0%, #99cec2 100%)",
            }}
          >
            <p className="font-display text-lg font-medium text-[#082e29]">
              {site.spreadsHeading}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                {isSpreadActive ? (
                  <PreviewThumb
                    src={draft.image}
                    alt={displayTitle}
                    aspectClass="aspect-[16/9]"
                    highlighted
                    badge="Your Work"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => onTogglePlacement("featuredInSpreads")}
                    className="flex aspect-[16/9] w-full flex-col items-center justify-center rounded-[2px] border border-dashed border-[#082e29]/35 bg-white/40 px-2 text-center text-[10px] font-medium text-[#082e29] transition-colors hover:bg-white/65"
                  >
                    <span>+ Click to place in Spreads</span>
                  </button>
                )}
                <div className="mt-1 flex items-baseline justify-between gap-1">
                  <span className="truncate font-display text-[11px] font-medium text-[#082e29]">
                    {isSpreadActive ? displayTitle : "Your artwork slot"}
                  </span>
                  <span className="text-[9px] text-[#1d4c45]">
                    {isSpreadActive ? displayYear : ""}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <PreviewThumb
                  src={otherSpreads[0]?.image}
                  alt={otherSpreads[0]?.title || "Existing Spread"}
                  aspectClass="aspect-[16/9]"
                  dimmed
                />
                <span className="mt-1 block truncate font-display text-[10px] text-[#082e29]">
                  {otherSpreads[0]?.title || "Existing Spread"}
                </span>
              </div>

              <div>
                <PreviewThumb
                  src={otherSpreads[1]?.image}
                  alt={otherSpreads[1]?.title || "Existing Spread"}
                  aspectClass="aspect-[16/9]"
                  dimmed
                />
              </div>

              <div className="mt-4">
                <PreviewThumb
                  src={otherSpreads[2]?.image}
                  alt={otherSpreads[2]?.title || "Existing Spread"}
                  aspectClass="aspect-[16/9]"
                  dimmed
                />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-md bg-white/75 px-2.5 py-2 text-[10px] text-[#082e29]">
              <span>
                {isSpreadActive
                  ? "Displayed in staggered 16:9 gallery and Printed Folio interior pages."
                  : "Unchecked: hidden from Panoramic Spreads section."}
              </span>
              {!isSpreadActive && (
                <button
                  type="button"
                  onClick={() => onTogglePlacement("featuredInSpreads")}
                  className="ml-2 shrink-0 rounded-full bg-[#136d5f] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#0e574c]"
                >
                  Enable Spreads
                </button>
              )}
            </div>
          </div>
        )}

        {/* SCENE 3: PRINTED FOLIO & BOOKMARKS */}
        {activeScene === "edition" && (
          <div
            className="p-4"
            style={{
              background:
                "linear-gradient(180deg, #86c5b8 0%, #62aa9d 100%)",
            }}
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-base font-medium text-[#062420]">
                {site.editionHeading}
              </p>
              <button
                type="button"
                onClick={() => setMiniBookOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-[#062420]/12 px-2 py-0.5 text-[10px] font-medium text-[#062420] hover:bg-[#062420]/20"
              >
                {miniBookOpen ? (
                  <>
                    <Book size={11} weight="light" />
                    <span>Cover</span>
                  </>
                ) : (
                  <>
                    <BookOpen size={11} weight="light" />
                    <span>Open Folio</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-3 grid grid-cols-12 items-center gap-3">
              {/* Left: Mini Flat-Lay Art Book */}
              <div className="col-span-5 flex flex-col items-center">
                {!miniBookOpen ? (
                  <div className="flex w-[86px] items-stretch shadow-md">
                    <div className="w-2 rounded-l-[2px] bg-[#104f46]" />
                    <div
                      className={`flex-1 rounded-r-[2px] bg-[#1a6b5f] p-1 ${
                        isHeroActive ? "ring-2 ring-[#e48a3b]" : ""
                      }`}
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[#d5ebe4]">
                        {coverImageForBook && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={coverImageForBook}
                            alt="Folio cover"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`w-full rounded-[2px] bg-[#f4fbf8] p-1.5 shadow-md ${
                      isSpreadActive ? "ring-2 ring-[#e48a3b]" : ""
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#d5ebe4]">
                      {spreadImageForBook && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={spreadImageForBook}
                          alt="Folio spread"
                          className="h-full w-full object-cover"
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#082e29]/25 to-transparent"
                      />
                    </div>
                  </div>
                )}
                <span className="mt-1.5 text-[9px] font-medium text-[#062420]">
                  {miniBookOpen
                    ? isSpreadActive
                      ? "Inside Page: Your Work"
                      : "Inside Page: Spreads"
                    : isHeroActive
                    ? "Cover: Your Work"
                    : "Cover: Hero Poster"}
                </span>
              </div>

              {/* Right: 4 Vertical Bookmarks */}
              <div className="col-span-7 grid grid-cols-4 gap-1.5">
                <div>
                  {isBookmarkActive ? (
                    <PreviewThumb
                      src={draft.image}
                      alt={displayTitle}
                      aspectClass="aspect-[9/16]"
                      highlighted
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTogglePlacement("featuredInBookmarks")}
                      className="flex aspect-[9/16] w-full items-center justify-center rounded-[2px] border border-dashed border-[#062420]/40 bg-white/30 px-1 text-center text-[9px] font-semibold text-[#062420] hover:bg-white/55"
                    >
                      + Add
                    </button>
                  )}
                </div>

                {[0, 1, 2].map((idx) => (
                  <div key={idx}>
                    <PreviewThumb
                      src={otherBookmarks[idx]?.image}
                      alt={otherBookmarks[idx]?.title || "Bookmark"}
                      aspectClass="aspect-[9/16]"
                      dimmed
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-md bg-white/80 px-2.5 py-2 text-[10px] text-[#082e29]">
              <span>
                {isBookmarkActive
                  ? "Featured as a 9:16 vertical bookmark strip beside the Folio."
                  : "Enable Vertical Bookmarks to display this piece beside the Folio."}
              </span>
              {!isBookmarkActive && (
                <button
                  type="button"
                  onClick={() => onTogglePlacement("featuredInBookmarks")}
                  className="ml-2 shrink-0 rounded-full bg-[#136d5f] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#0e574c]"
                >
                  Enable
                </button>
              )}
            </div>
          </div>
        )}

        {/* SCENE 4: DEEP ARCHIVE & LIGHTBOX SWATCHES */}
        {activeScene === "archive" && (
          <div
            className="p-4 text-[#eff8f5]"
            style={{
              background:
                "linear-gradient(180deg, #1f5a52 0%, #143c37 100%)",
            }}
          >
            <div className="flex items-baseline justify-between">
              <p className="font-display text-lg font-medium text-[#eff8f5]">
                {site.archiveHeading}
              </p>
              <span className="rounded-full border border-[#eff8f5]/20 px-2 py-0.5 text-[9px] font-medium text-[#c4e4db]">
                Filter: {draft.category}
              </span>
            </div>

            <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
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
                  aspectClass={FORMAT_ASPECT_MAP[draft.format]}
                  highlighted
                />
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <span className="truncate font-display text-xs font-medium text-[#eff8f5]">
                    {displayTitle}
                  </span>
                  <span className="shrink-0 text-[9px] text-[#c4e4db]">
                    {displayYear}
                  </span>
                </div>
              </div>

              <div className="w-full flex-1 rounded-lg border border-[#eff8f5]/15 bg-[#0e2e2a]/65 p-3">
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#9dd4c7]">
                  Lightbox Detail Card
                </p>
                <p className="mt-1 font-display text-base font-medium leading-tight text-[#eff8f5]">
                  {displayTitle}
                </p>
                <p className="mt-0.5 text-[10px] text-[#c4e4db]">
                  {displaySeries} / {displayYear}
                </p>
                <p className="mt-1.5 line-clamp-2 text-[10px] leading-relaxed text-[#d9efe9]/85">
                  {draft.description.trim() ||
                    "Your exhibition notes will appear here when visitors open the full-screen Lightbox."}
                </p>
                <p className="mt-2 truncate text-[9px] text-[#9dd4c7]">
                  {displayMedium}
                  {draft.dimensions.trim() ? ` · ${draft.dimensions.trim()}` : ""}
                </p>

                {/* Live Pigment Swatches */}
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
                    Detected palette
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Active Placements Summary */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px]">
        <span className="font-medium text-[#35635c]">Active slots:</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#082e29]/10 px-2 py-0.5 font-medium text-[#082e29]">
          <CheckCircle size={11} weight="fill" className="text-[#136d5f]" />
          Archive
        </span>
        {isHeroActive && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e48a3b]/15 px-2 py-0.5 font-semibold text-[#a85914]">
            <CheckCircle size={11} weight="fill" />
            Hero Poster
          </span>
        )}
        {isSpreadActive && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#136d5f]/15 px-2 py-0.5 font-semibold text-[#136d5f]">
            <CheckCircle size={11} weight="fill" />
            Spreads
          </span>
        )}
        {isBookmarkActive && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#082e29]/12 px-2 py-0.5 font-semibold text-[#082e29]">
            <CheckCircle size={11} weight="fill" />
            Bookmarks
          </span>
        )}
      </div>
    </div>
  );
}
