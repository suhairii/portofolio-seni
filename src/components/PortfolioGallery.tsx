"use client";

import { useState } from "react";
import type { Artwork } from "@/data/artworks";
import { Navbar } from "@/components/layout/Navbar";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { OceanBackdrop } from "@/components/ui/OceanBackdrop";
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
      <OceanBackdrop />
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

        <ScrollWaveDivider
          backColor="#9cd7c8"
          midColor="#74c0b0"
          frontColor="#177a6b"
        />

        <SpreadGallery
          spreads={spreadWorks}
          onInspect={setSelectedArtwork}
        />

        <ScrollWaveDivider
          backColor="#88ccb9"
          midColor="#5eb1a1"
          frontColor="#146b5e"
          flip
        />

        <PrintedEditionRoom
          coverWork={heroPoster}
          spreadWorks={spreadWorks}
          bookmarks={bookmarkWorks}
          onInspect={setSelectedArtwork}
        />

        <ScrollWaveDivider
          backColor="#7bc2b2"
          midColor="#52a495"
          frontColor="#126155"
        />

        <VisualIndex
          artworks={artworks}
          onInspect={setSelectedArtwork}
        />

        <ScrollWaveDivider
          backColor="#72b9a9"
          midColor="#4c9d8e"
          frontColor="#0f574c"
          flip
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
