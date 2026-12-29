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

  // Resolve Hero Triptych slots cleanly from explicit heroSlot, legacy flags, or smart fallback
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

  return (
    <>
      <ScrollProgressBar />
      <SeaMapContours />
      <GuidingWindLayer />
      <TapBrushCanvas />
      <Navbar brandName={site.brandName} navItems={navItems} />
      <main className="relative z-10">
        <EditorialBoardHero
          site={site}
          poster={heroPoster}
          study={studyWork}
          featuredSpread={featuredSpread}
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
