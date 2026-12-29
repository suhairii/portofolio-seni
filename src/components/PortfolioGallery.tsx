"use client";

import { useState, useMemo } from "react";
import {
  getSectionArtworks,
  type Artwork,
  type PortfolioSection,
  type SiteSettings,
} from "@/data/artworks";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { SeaMapContours } from "@/components/sea/SeaMapContours";
import { TapBrushCanvas } from "@/components/sea/TapBrushCanvas";
import { GuidingWindLayer } from "@/components/sea/GuidingWindLayer";
import { EditorialBoardHero } from "@/components/sections/EditorialBoardHero";
import { DynamicSectionRenderer } from "@/components/sections/DynamicSectionRenderer";
import { ArtworkLightbox } from "@/components/ui/ArtworkLightbox";

interface PortfolioGalleryProps {
  site: SiteSettings;
  sections: PortfolioSection[];
  artworks: Artwork[];
}

export function PortfolioGallery({
  site,
  sections,
  artworks,
}: PortfolioGalleryProps) {
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);

  const visibleSections = useMemo(
    () => sections.filter((s) => s.visible),
    [sections]
  );

  const navItems = useMemo(
    () =>
      visibleSections
        .filter((s) => s.showInNav)
        .map((s) => ({
          id: s.id,
          label: s.navLabel || s.title,
        })),
    [visibleSections]
  );

  const heroPoster =
    artworks.find((item) => item.heroSlot === "poster") ??
    artworks.find((item) => item.featuredInHero) ??
    artworks.find((item) => item.format === "poster") ??
    artworks[0];

  const studyWork =
    artworks.find(
      (item) => item.heroSlot === "study" && item.id !== heroPoster?.id
    ) ??
    artworks.find(
      (item) => item.format === "study" && item.id !== heroPoster?.id
    ) ??
    artworks.find((item) => item.id !== heroPoster?.id);

  const featuredSpread =
    artworks.find(
      (item) =>
        item.heroSlot === "spread" &&
        item.id !== heroPoster?.id &&
        item.id !== studyWork?.id
    ) ??
    artworks.find(
      (item) =>
        item.format === "spread" &&
        item.id !== heroPoster?.id &&
        item.id !== studyWork?.id
    ) ??
    artworks.find(
      (item) => item.id !== heroPoster?.id && item.id !== studyWork?.id
    );

  // Resolve curated Hero artwork list honoring site.heroArtworkCount (1..12)
  const heroCount = Math.max(1, Math.min(12, site.heroArtworkCount || 3));

  const heroArtworks = useMemo(() => {
    const byId = new Map(artworks.map((a) => [a.id, a]));
    const explicit = (site.heroArtworkIds ?? [])
      .map((id) => byId.get(id))
      .filter((a): a is Artwork => Boolean(a));

    const pool: Artwork[] = [];
    const seen = new Set<string>();

    const pushUnique = (art?: Artwork) => {
      if (!art || seen.has(art.id)) return;
      pool.push(art);
      seen.add(art.id);
    };

    if (explicit.length > 0) {
      explicit.forEach(pushUnique);
    } else {
      pushUnique(heroPoster);
      pushUnique(studyWork);
      pushUnique(featuredSpread);
    }

    for (const art of artworks) {
      if (pool.length >= heroCount) break;
      pushUnique(art);
    }

    return pool.slice(0, heroCount);
  }, [
    artworks,
    site.heroArtworkIds,
    heroCount,
    heroPoster,
    studyWork,
    featuredSpread,
  ]);

  return (
    <>
      <ScrollProgressBar />
      <SeaMapContours />
      <GuidingWindLayer />
      {site.showTapBrush !== false && <TapBrushCanvas />}
      <Navbar brandName={site.brandName} navItems={navItems} />
      <main className="relative z-10">
        <EditorialBoardHero
          site={site}
          poster={heroPoster}
          study={studyWork}
          featuredSpread={featuredSpread}
          heroArtworks={heroArtworks}
          allArtworks={artworks}
          onInspect={setSelectedArtwork}
        />

        {visibleSections.map((section, idx) => (
          <DynamicSectionRenderer
            key={section.id}
            section={section}
            allSections={visibleSections}
            sectionArtworks={getSectionArtworks(section, artworks)}
            allArtworks={artworks}
            heroCoverFallback={heroPoster}
            sectionIndex={idx}
            totalSections={visibleSections.length}
            showMarineLife={site.showMarineLife !== false}
            onInspect={setSelectedArtwork}
          />
        ))}
      </main>
      <ArtworkLightbox
        artwork={selectedArtwork}
        artworks={artworks}
        onClose={() => setSelectedArtwork(null)}
        onSelect={setSelectedArtwork}
      />
    </>
  );
}
