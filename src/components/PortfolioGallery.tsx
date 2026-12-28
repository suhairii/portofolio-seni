"use client";

import { useState } from "react";
import type { Artwork } from "@/data/artworks";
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
  artworks: Artwork[];
}

export function PortfolioGallery({ artworks }: PortfolioGalleryProps) {
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);

  const heroPoster =
    artworks.find((item) => item.featuredInHero) ?? artworks[0];
  const studyWork =
    artworks.find((item) => item.format === "study") ?? artworks[1];
  const spreadWorks = artworks.filter((item) => item.featuredInSpreads);
  const featuredSpread =
    spreadWorks.find((item) => item.id === "current-scroll") ?? spreadWorks[0];
  const bookmarkWorks = artworks.filter((item) => item.featuredInBookmarks);

  return (
    <>
      <ScrollProgressBar />
      <SeaMapContours />
      <GuidingWindLayer />
      <TapBrushCanvas />
      <Navbar />
      <main className="relative z-10">
        <EditorialBoardHero
          poster={heroPoster}
          study={studyWork}
          featuredSpread={featuredSpread}
          onInspect={setSelectedArtwork}
        />

        {/* Progressively deeper ocean current dividers */}
        <ScrollWaveDivider
          backColor="#89c8bc"
          midColor="#65b3a5"
          frontColor="#157062"
        />

        <SpreadGallery
          spreads={spreadWorks}
          onInspect={setSelectedArtwork}
        />

        <ScrollWaveDivider
          backColor="#60a89c"
          midColor="#459286"
          frontColor="#0f5c51"
          flip
        />

        <PrintedEditionRoom
          coverWork={heroPoster}
          spreadWorks={spreadWorks}
          bookmarks={bookmarkWorks}
          onInspect={setSelectedArtwork}
        />

        <ScrollWaveDivider
          backColor="#357d74"
          midColor="#25675f"
          frontColor="#9be2d3"
        />

        <VisualIndex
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
