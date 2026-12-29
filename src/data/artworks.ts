export type ArtworkCategory = "Panoramas" | "Studies" | "Bookmarks" | "Posters";

export type ArtworkFormat = "poster" | "spread" | "study" | "bookmark" | "square";

export interface Artwork {
  id: string;
  title: string;
  series: string;
  category: ArtworkCategory;
  format: ArtworkFormat;
  year: string;
  medium: string;
  dimensions: string;
  image: string;
  aspectClass: string;
  description: string;
  palette: [string, string, string, string];
  featuredInHero?: boolean;
  featuredInSpreads?: boolean;
  featuredInBookmarks?: boolean;
  featuredInBook?: boolean;
}

export interface SiteSettings {
  brandName: string;
  heroPrefix: string;
  heroAccent: string;
  heroSuffix: string;
  heroSubtitle: string;
  spreadsHeading: string;
  editionHeading: string;
  archiveHeading: string;
  footerTagline: string;
}

export interface PortfolioCatalog {
  version: number;
  updatedAt: string;
  site: SiteSettings;
  artworks: Artwork[];
}

export const FORMAT_ASPECT_MAP: Record<ArtworkFormat, string> = {
  poster: "aspect-[3/4]",
  spread: "aspect-[16/9]",
  study: "aspect-[16/9]",
  bookmark: "aspect-[9/16]",
  square: "aspect-square",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "Portofolio",
  heroPrefix: "Selected",
  heroAccent: "Sea",
  heroSuffix: "Works",
  heroSubtitle: "Watercolor & Printed Editions, 2025-2026",
  spreadsHeading: "Panoramic Spreads",
  editionHeading: "Printed Folio and Bookmarks",
  archiveHeading: "Archive",
  footerTagline: "Selected Sea Works",
};

export const ARTWORKS: Artwork[] = [
  {
    id: "bridge-of-tides",
    title: "Bridge of Quiet Tides",
    series: "Tidal Chronicle",
    category: "Posters",
    format: "poster",
    year: "2026",
    medium: "Mineral watercolor and gouache on cotton paper",
    dimensions: "60 x 80 cm",
    image: "/artworks/hero-tide-poster.jpg",
    aspectClass: "aspect-[3/4]",
    description:
      "Two figures meet above swirling celadon swells while a pale amber sun drifts through sea mist.",
    palette: ["#D2E0E3", "#6FAAB0", "#1E5966", "#DF8334"],
    featuredInHero: true,
    featuredInBook: true,
  },
  {
    id: "celadon-ascent",
    title: "Celadon Ascent",
    series: "Coastal Passages",
    category: "Panoramas",
    format: "spread",
    year: "2026",
    medium: "Watercolor wash and ink on cold-press folio",
    dimensions: "96 x 54 cm",
    image: "/artworks/spread-celadon-ascent.jpg",
    aspectClass: "aspect-[16/9]",
    description:
      "A stone stair rises out of breaking turquoise waves toward quiet pale fog and warm horizon light.",
    palette: ["#DDE8EA", "#7EC2BC", "#286C78", "#E3C08D"],
    featuredInSpreads: true,
    featuredInBook: true,
  },
  {
    id: "crane-voyage",
    title: "Across the Seafoam Reach",
    series: "Coastal Passages",
    category: "Panoramas",
    format: "spread",
    year: "2026",
    medium: "Watercolor, mineral pigment, and gold leaf dust",
    dimensions: "96 x 54 cm",
    image: "/artworks/spread-crane-voyage.jpg",
    aspectClass: "aspect-[16/9]",
    description:
      "A solitary traveler glides above sunlit sea-glass currents and distant mist-wrapped islets.",
    palette: ["#D5E4E4", "#6BB2AC", "#2A727E", "#D9A45B"],
    featuredInSpreads: true,
    featuredInBook: true,
  },
  {
    id: "current-scroll",
    title: "Ribbon of the East Current",
    series: "Tidal Chronicle",
    category: "Panoramas",
    format: "spread",
    year: "2026",
    medium: "Gouache and translucent wash on archival scroll",
    dimensions: "96 x 54 cm",
    image: "/artworks/spread-current-scroll.jpg",
    aspectClass: "aspect-[16/9]",
    description:
      "Layered silk currents sweep across pale seafoam paper beneath soaring cranes and gilded spray.",
    palette: ["#CFE0E2", "#75B9B4", "#1F5D6B", "#DF8334"],
    featuredInSpreads: true,
    featuredInBook: true,
  },
  {
    id: "lantern-harbor",
    title: "Pavilion of Still Water",
    series: "Nocturnal Tides",
    category: "Panoramas",
    format: "spread",
    year: "2025",
    medium: "Indigo ink, teal mineral wash, and amber gouache",
    dimensions: "96 x 54 cm",
    image: "/artworks/spread-lantern-harbor.jpg",
    aspectClass: "aspect-[16/9]",
    description:
      "Warm paper lanterns reflect across deep marine water inside a quiet harbor veiled in celadon mist.",
    palette: ["#0E2A33", "#245D68", "#7AB8B2", "#E59244"],
    featuredInSpreads: true,
    featuredInBook: true,
  },
  {
    id: "tide-spirits-study",
    title: "Four Garments of the Tide",
    series: "Figure Studies",
    category: "Studies",
    format: "study",
    year: "2026",
    medium: "Fine brush ink and mineral watercolor study sheet",
    dimensions: "80 x 45 cm",
    image: "/artworks/study-tide-spirits.jpg",
    aspectClass: "aspect-[16/9]",
    description:
      "Color and drapery study exploring four states of the sea: mist, shallow reef, deep trench, and sunset swell.",
    palette: ["#DCE7E8", "#88BEB9", "#1B3B48", "#D99C54"],
  },
  {
    id: "bookmark-mist-skiff",
    title: "Drifting Skiff",
    series: "Folio Bookmarks",
    category: "Bookmarks",
    format: "bookmark",
    year: "2026",
    medium: "Watercolor print on heavy textured cotton strip",
    dimensions: "14 x 25 cm",
    image: "/artworks/bookmark-1-mist.jpg",
    aspectClass: "aspect-[9/16]",
    description:
      "A small wooden boat glides gently through swirling celadon mist and floating white petals.",
    palette: ["#D7E4E5", "#7FC0BA", "#2B6D78", "#E6EEEB"],
    featuredInBookmarks: true,
  },
  {
    id: "bookmark-amber-swell",
    title: "Amber Horizon",
    series: "Folio Bookmarks",
    category: "Bookmarks",
    format: "bookmark",
    year: "2026",
    medium: "Mineral pigment and gold gouache strip",
    dimensions: "14 x 25 cm",
    image: "/artworks/bookmark-2-sun.jpg",
    aspectClass: "aspect-[9/16]",
    description:
      "Warm horizon sun suspended over layered cerulean ocean swells as two white cranes rise into sea fog.",
    palette: ["#DF8334", "#E6B882", "#347A86", "#11323D"],
    featuredInBookmarks: true,
  },
  {
    id: "bookmark-jade-arch",
    title: "Jade Archway",
    series: "Folio Bookmarks",
    category: "Bookmarks",
    format: "bookmark",
    year: "2026",
    medium: "Translucent watercolor and ink strip",
    dimensions: "14 x 25 cm",
    image: "/artworks/bookmark-3-bridge.jpg",
    aspectClass: "aspect-[9/16]",
    description:
      "A tranquil stone arch spans luminous sea-glass water wrapped in rising ribbons of teal silk.",
    palette: ["#CFE1E1", "#6DB5AE", "#22636F", "#E0A45A"],
    featuredInBookmarks: true,
  },
  {
    id: "bookmark-deep-rays",
    title: "Quiet Depths",
    series: "Folio Bookmarks",
    category: "Bookmarks",
    format: "bookmark",
    year: "2025",
    medium: "Layered indigo and turquoise watercolor strip",
    dimensions: "14 x 25 cm",
    image: "/artworks/bookmark-4-depths.jpg",
    aspectClass: "aspect-[9/16]",
    description:
      "Shafts of ocean sunlight descend from bright surface ripples into peaceful abyssal marine blue.",
    palette: ["#75C1BC", "#287280", "#113744", "#091E27"],
    featuredInBookmarks: true,
  },
];

export const DEFAULT_CATALOG: PortfolioCatalog = {
  version: 1,
  updatedAt: "2026-12-28T00:00:00.000Z",
  site: DEFAULT_SITE_SETTINGS,
  artworks: ARTWORKS,
};

export const ARTWORK_CATEGORIES: Array<"All" | ArtworkCategory> = [
  "All",
  "Posters",
  "Panoramas",
  "Studies",
  "Bookmarks",
];

export function isExternalUnoptimizedUrl(src: string): boolean {
  if (!src || src.startsWith("/")) return false;
  try {
    const parsed = new URL(src);
    return !parsed.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return true;
  }
}
