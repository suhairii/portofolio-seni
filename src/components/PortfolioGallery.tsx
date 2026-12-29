"use client";

import { useState } from "react";
import type { Artwork, SiteSettings } from "@/data/artworks";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { SeaMapContours } from "@/components/sea/SeaMapContours";
import { TapBrushCanvas } from "@/components/sea/TapBrushCanvas";
import { GuidingWindLayer } from "@/components/sea/GuidingWindLayer";
import { ScrollWaveDivider } from "@/components/sea/ScrollWaveDivider";
import { EditorialBoardHero } from "@/components/sections/EditorialBoardHero";
import { SpreadGallery } from "@/components/sections/SpreadGallery";
import { PrintedEditionRoom } from "@/components/sections/PrintedEditionRoom";
import { VisualIndex } from "@/components/sections/VisualIndex";
import { ArtworkLightbox } from "@/components/ui/ArtworkLightbox";

interface PortfolioGalleryProps {
  site: SiteSettings;
  artworks: Artwork[];
}

export function PortfolioGallery({ site, artworks }: PortfolioGalleryProps) {
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);

  const heroPoster =
    artworks.find((item) => item.featuredInHero) ?? artworks[0];
  const studyWork =
    artworks.find(
      (item) => item.format === "study" && item.id !== heroPoster?.id
    ) ?? artworks.find((item) => item.id !== heroPoster?.id);
  const spreadWorks = artworks.filter((item) => item.featuredInSpreads);
  const featuredSpread =
    spreadWorks.find((item) => item.id === "current-scroll") ??
    spreadWorks.find(
      (item) => item.id !== heroPoster?.id && item.id !== studyWork?.id
    ) ??
    spreadWorks[0] ??
    artworks.find(
      (item) => item.id !== heroPoster?.id && item.id !== studyWork?.id
    );
  const bookmarkWorks = artworks.filter((item) => item.featuredInBookmarks);

  const hasSpreads = spreadWorks.length > 0;
  const hasEdition = Boolean(heroPoster);

  return (
    <>
      <ScrollProgressBar />
      <SeaMapContours />
      <GuidingWindLayer />
      <TapBrushCanvas />
      <Navbar
        brandName={site.brandName}
        hasSpreads={hasSpreads}
        hasEdition={hasEdition}
      />
      <main className="relative z-10">
        <EditorialBoardHero
          site={site}
          poster={heroPoster}
          study={studyWork}
          featuredSpread={featuredSpread}
          onInspect={setSelectedArtwork}
        />

        {hasSpreads && (
          <>
            <ScrollWaveDivider
              backColor="#89c8bc"
              midColor="#65b3a5"
              frontColor="#157062"
            />
            <SpreadGallery
              heading={site.spreadsHeading}
              spreads={spreadWorks}
              onInspect={setSelectedArtwork}
            />
          </>
        )}

        {hasEdition && (
          <>
            <ScrollWaveDivider
              backColor="#60a89c"
              midColor="#459286"
              frontColor="#0f5c51"
              flip
            />
            <PrintedEditionRoom
              heading={site.editionHeading}
              coverWork={heroPoster}
              spreadWorks={spreadWorks.length > 0 ? spreadWorks : artworks.slice(0, 4)}
              bookmarks={bookmarkWorks}
              onInspect={setSelectedArtwork}
            />
          </>
        )}

        <ScrollWaveDivider
          backColor="#357d74"
          midColor="#25675f"
          frontColor="#9be2d3"
        />

        <VisualIndex
          heading={site.archiveHeading}
          artworks={artworks}
          onInspect={setSelectedArtwork}
        />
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
