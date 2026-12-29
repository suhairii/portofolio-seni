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

  // Resolve curated Hero artwork list for Book / Carousel / Strip modes
  const heroArtworks = useMemo(() => {
    const byId = new Map(artworks.map((a) => [a.id, a]));
    const explicit = (site.heroArtworkIds ?? [])
      .map((id) => byId.get(id))
      .filter((a): a is Artwork => Boolean(a));
    if (explicit.length > 0) return explicit;

    const defaults = [heroPoster, studyWork, featuredSpread].filter(
      (a): a is Artwork => Boolean(a)
    );
    const seen = new Set(defaults.map((a) => a.id));
    for (const art of artworks) {
      if (defaults.length >= 6) break;
      if (!seen.has(art.id)) {
        defaults.push(art);
        seen.add(art.id);
      }
    }
    return defaults;
  }, [artworks, site.heroArtworkIds, heroPoster, studyWork, featuredSpread]);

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
