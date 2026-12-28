"use client";

import { useState } from "react";
import type { Artwork } from "@/data/artworks";
import { Navbar } from "@/components/layout/Navbar";
import { OceanBackdrop } from "@/components/ui/OceanBackdrop";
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
        <SpreadGallery
          spreads={spreadWorks}
          onInspect={setSelectedArtwork}
        />
        <PrintedEditionRoom
          coverWork={heroPoster}
          spreadWorks={spreadWorks}
          bookmarks={bookmarkWorks}
          onInspect={setSelectedArtwork}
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
