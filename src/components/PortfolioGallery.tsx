"use client";

import { useState } from "react";
import type { Artwork } from "@/data/artworks";
import { Navbar } from "@/components/layout/Navbar";
import { TidalHero } from "@/components/sections/TidalHero";
import { PanoramicSpreads } from "@/components/sections/PanoramicSpreads";
import { ArtifactRoom } from "@/components/sections/ArtifactRoom";
import { ExhibitionArchive } from "@/components/sections/ExhibitionArchive";
import { ArtworkLightbox } from "@/components/ui/ArtworkLightbox";

interface PortfolioGalleryProps {
  artworks: Artwork[];
}

export function PortfolioGallery({ artworks }: PortfolioGalleryProps) {
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);

  const heroWork =
    artworks.find((item) => item.featuredInHero) ?? artworks[0];
  const spreadWorks = artworks.filter((item) => item.featuredInSpreads);
  const bookmarkWorks = artworks.filter((item) => item.featuredInBookmarks);
  const studyWork = artworks.find((item) => item.format === "study");

  return (
    <>
      <Navbar />
      <main>
        <TidalHero
          featuredWork={heroWork}
          onInspect={setSelectedArtwork}
        />
        <PanoramicSpreads
          spreads={spreadWorks}
          onInspect={setSelectedArtwork}
        />
        <ArtifactRoom
          coverWork={heroWork}
          spreadWorks={spreadWorks}
          bookmarks={bookmarkWorks}
          onInspect={setSelectedArtwork}
        />
        <ExhibitionArchive
          artworks={artworks}
          studyWork={studyWork}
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
