"use client";

import type { Artwork, PortfolioSection } from "@/data/artworks";
import type { PaintedRegionVariant } from "@/components/sea/BrushPaintedBackground";
import type { MarineZone } from "@/components/sea/MarineLifeLayer";
import { ScrollWaveDivider } from "@/components/sea/ScrollWaveDivider";
import { SubgroupSliderSection } from "@/components/sections/SubgroupSliderSection";
import { HorizontalShelvesSection } from "@/components/sections/HorizontalShelvesSection";
import { CarouselShowcaseSection } from "@/components/sections/CarouselShowcaseSection";
import { BookSpreadsSection } from "@/components/sections/BookSpreadsSection";
import { SpreadGallery } from "@/components/sections/SpreadGallery";
import { PrintedEditionRoom } from "@/components/sections/PrintedEditionRoom";
import { VisualIndex } from "@/components/sections/VisualIndex";

interface DynamicSectionRendererProps {
  section: PortfolioSection;
  allSections: PortfolioSection[];
  sectionArtworks: Artwork[];
  allArtworks: Artwork[];
  heroCoverFallback?: Artwork;
  sectionIndex: number;
  totalSections: number;
  showMarineLife?: boolean;
  onInspect: (art: Artwork) => void;
}

const WAVE_PALETTES = [
  { backColor: "#89c8bc", midColor: "#65b3a5", frontColor: "#157062" },
  { backColor: "#60a89c", midColor: "#459286", frontColor: "#0f5c51" },
  { backColor: "#357d74", midColor: "#25675f", frontColor: "#9be2d3" },
];

export function resolveSectionTone(
  section: PortfolioSection,
  sectionIndex: number,
  totalSections: number
): "light" | "deep" {
  if (section.tone === "light" || section.tone === "deep") {
    return section.tone;
  }
  if (totalSections <= 1) return "light";
  const depthRatio = (sectionIndex + 1) / (totalSections + 0.45);
  return depthRatio >= 0.62 ? "deep" : "light";
}

export function DynamicSectionRenderer({
  section,
  allSections,
  sectionArtworks,
  allArtworks,
  heroCoverFallback,
  sectionIndex,
  totalSections,
  showMarineLife = true,
  onInspect,
}: DynamicSectionRendererProps) {
  const depthRatio =
    totalSections <= 1 ? 0.5 : (sectionIndex + 1) / (totalSections + 0.45);
  const tone = resolveSectionTone(section, sectionIndex, totalSections);

  const waveIdx = depthRatio < 0.42 ? 0 : depthRatio < 0.72 ? 1 : 2;
  const wave = WAVE_PALETTES[waveIdx];

  const marineZone: MarineZone =
    depthRatio < 0.42
      ? "spreads"
      : depthRatio < 0.72
      ? "edition"
      : "archive";

  const brushVariant: PaintedRegionVariant =
    depthRatio < 0.42
      ? "spreads"
      : depthRatio < 0.72
      ? "edition"
      : "archive";

  const brushDirection: "ltr" | "rtl" = sectionIndex % 2 === 0 ? "ltr" : "rtl";

  const folioCover =
    sectionArtworks.find((a) => a.format === "poster") ??
    heroCoverFallback ??
    sectionArtworks[0] ??
    allArtworks[0];
  const folioSpreads = sectionArtworks.filter(
    (a) => a.format === "spread" || a.format === "study"
  );
  const folioStrips = sectionArtworks.filter((a) => a.format === "bookmark");

  return (
    <>
      {sectionIndex > 0 && (
        <ScrollWaveDivider
          backColor={wave.backColor}
          midColor={wave.midColor}
          frontColor={wave.frontColor}
          flip={sectionIndex % 2 === 1}
        />
      )}

      {section.layout === "subgroup-slider" && (
        <SubgroupSliderSection
          section={section}
          artworks={sectionArtworks}
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}

      {section.layout === "horizontal-shelves" && (
        <HorizontalShelvesSection
          section={section}
          artworks={sectionArtworks}
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}

      {section.layout === "continuous-carousel" && (
        <CarouselShowcaseSection
          section={section}
          artworks={sectionArtworks}
          variant="carousel"
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}

      {section.layout === "spotlight-feature" && (
        <CarouselShowcaseSection
          section={section}
          artworks={sectionArtworks}
          variant="spotlight"
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}

      {section.layout === "book-spreads" && (
        <BookSpreadsSection
          section={section}
          artworks={sectionArtworks}
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}

      {section.layout === "staggered-spreads" && (
        <SpreadGallery
          id={section.id}
          heading={section.title}
          subtitle={section.subtitle}
          spreads={sectionArtworks}
          groups={section.groups}
          cardAspect={section.cardAspect}
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          revealStyle={section.revealAnimation}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}

      {section.layout === "printed-folio" && (
        <PrintedEditionRoom
          id={section.id}
          heading={section.title}
          subtitle={section.subtitle}
          coverWork={folioCover}
          spreadWorks={
            folioSpreads.length > 0
              ? folioSpreads
              : sectionArtworks.slice(0, 6)
          }
          bookmarks={
            folioStrips.length > 0
              ? folioStrips
              : sectionArtworks
                  .filter((a) => a.id !== folioCover?.id)
                  .slice(0, 4)
          }
          showStrips={section.showBookStrips !== false}
          slideAnimation={section.slideAnimation}
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          revealStyle={section.revealAnimation}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}

      {section.layout === "curated-grid" && (
        <VisualIndex
          section={section}
          allSections={allSections}
          artworks={sectionArtworks}
          tone={tone}
          marineZone={marineZone}
          brushVariant={brushVariant}
          brushDirection={brushDirection}
          showMarineLife={showMarineLife}
          onInspect={onInspect}
        />
      )}
    </>
  );
}
