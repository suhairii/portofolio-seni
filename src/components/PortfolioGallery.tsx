"use client";

import { useState } from "react";
import type { Artwork } from "@/data/artworks";
import { Navbar } from "@/components/layout/Navbar";
import { OceanBackdrop } from "@/components/ui/OceanBackdrop";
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
      <OceanBackdrop />
      <Navbar />
      <main>
        <EditorialBoardHero
          poster={heroPoster}
          study={studyWork}
          featuredSpread={featuredSpread}
          onInspect={setSelectedArtwork}
        />

        {/* Scroll-triggered wave transition: Surface Mist -> Celadon Spreads */}
        <ScrollWaveDivider
          fromColor="#edf7f4"
          backColor="#cbe9df"
          midColor="#b8e2d5"
          toColor="#d7efe7"
        />

        <SpreadGallery
          spreads={spreadWorks}
          onInspect={setSelectedArtwork}
        />

        {/* Scroll-triggered wave transition: Celadon -> Jade Mist (Jellyfish Zone) */}
        <ScrollWaveDivider
          fromColor="#d7efe7"
          backColor="#a7d8ca"
          midColor="#96d0bf"
          toColor="#c1e5db"
          flip
        />

        <PrintedEditionRoom
          coverWork={heroPoster}
          spreadWorks={spreadWorks}
          bookmarks={bookmarkWorks}
          onInspect={setSelectedArtwork}
        />

        {/* Scroll-triggered wave transition: Jade Mist -> Lagoon Archive */}
        <ScrollWaveDivider
          fromColor="#c1e5db"
          backColor="#95cbbe"
          midColor="#87c4b5"
          toColor="#add9ce"
        />

        <VisualIndex
          artworks={artworks}
          onInspect={setSelectedArtwork}
        />

        {/* Calm closing shore tide into Footer */}
        <ScrollWaveDivider
          fromColor="#add9ce"
          backColor="#88c2b4"
          midColor="#7ebbb0"
          toColor="#9bcfc2"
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
