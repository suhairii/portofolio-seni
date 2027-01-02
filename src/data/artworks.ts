import {
  DEFAULT_TYPOGRAPHY,
  type TypographySettings,
} from "@/lib/typography";

export type { TypographySettings };

export type ArtworkCategory = "Panoramas" | "Studies" | "Bookmarks" | "Posters";

export type ArtworkFormat =
  | "poster"
  | "spread"
  | "study"
  | "bookmark"
  | "square";

export type HeroSlot = "poster" | "study" | "spread";

export type HeroLayoutMode =
  | "silk-film-ribbon"
  | "triptych"
  | "book-showcase"
  | "horizontal-carousel"
  | "split-spotlight"
  | "gallery-strip"
  | "minimal";

export type HeroAlignment = "split" | "left" | "center";

export type SlideAnimation =
  | "book-turn"
  | "book-fold"
  | "book-sheet"
  | "folio-spread"
  | "cards-depth"
  | "deck-shuffle"
  | "cube-swing"
  | "spring-snap"
  | "glide"
  | "curtain-wipe"
  | "ink-dissolve"
  | "ocean-swell"
  | "fade-drift";

export type RevealAnimation =
  | "curtain"
  | "slide-up"
  | "slide-side"
  | "zoom-soft"
  | "none";

export type SectionLayout =
  | "subgroup-slider"
  | "horizontal-shelves"
  | "continuous-carousel"
  | "printed-folio"
  | "book-spreads"
  | "staggered-spreads"
  | "spotlight-feature"
  | "curated-grid";

export type CardAspectMode =
  | "auto"
  | "poster"
  | "spread"
  | "square"
  | "bookmark";

export type SectionDepthTone = "auto" | "light" | "deep";

export type SectionSourceMode = "section" | "all";

export type ArtworkStageMode = "book" | "cards" | "single";

export interface SectionGroup {
  id: string;
  title: string;
  description?: string;
  /** Optional custom cover artwork URL shown on the closed hardcover book */
  coverImage?: string;
}

export interface PortfolioSection {
  id: string;
  title: string;
  navLabel: string;
  subtitle?: string;
  visible: boolean;
  showInNav: boolean;
  source: SectionSourceMode;
  layout: SectionLayout;
  cardAspect: CardAspectMode;
  columns: 2 | 3 | 4;
  tone: SectionDepthTone;
  artworkStage: ArtworkStageMode;
  slideAnimation: SlideAnimation;
  revealAnimation: RevealAnimation;
  autoPlaySeconds: number;
  showBookStrips: boolean;
  groups: SectionGroup[];
}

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
  /** Optional book/gallery image rotation in degrees (-180 to 180) */
  rotation?: number;
  /** V2+ dynamic section & sub-group placement */
  sectionId?: string;
  groupId?: string;
  /** Optional spotlight position in the top Hero Board */
  heroSlot?: HeroSlot | null;
  /** Legacy V1 flags kept for smooth backward compatibility */
  featuredInHero?: boolean;
  featuredInSpreads?: boolean;
  featuredInBookmarks?: boolean;
  featuredInBook?: boolean;
}

export interface BioLetterSettings {
  eyebrow: string;
  greeting: string;
  role: string;
  location?: string;
  body: string;
  specialties: string[];
  signature: string;
}

export interface SiteSettings {
  brandName: string;
  heroPrefix: string;
  heroAccent: string;
  heroSuffix: string;
  heroSubtitle: string;
  heroLayout: HeroLayoutMode;
  heroAlignment: HeroAlignment;
  heroAnimation: SlideAnimation;
  heroReveal: RevealAnimation;
  heroAutoPlaySeconds: number;
  /** Number of featured artworks shown in the Hero showcase (1 to 12) */
  heroArtworkCount: number;
  heroArtworkIds: string[];
  typography: TypographySettings;
  showAtmosphere: boolean;
  showMarineLife: boolean;
  showTapBrush: boolean;
  showSeabedReef: boolean;
  instagramUrl?: string;
  contactEmail?: string;
  bioLetter?: BioLetterSettings;
  spreadsHeading: string;
  editionHeading: string;
  archiveHeading: string;
  footerTagline: string;
}

export interface PortfolioCatalog {
  version: number;
  updatedAt: string;
  site: SiteSettings;
  sections: PortfolioSection[];
  artworks: Artwork[];
}

export const FORMAT_ASPECT_MAP: Record<ArtworkFormat, string> = {
  poster: "aspect-[3/4]",
  spread: "aspect-[16/9]",
  study: "aspect-[16/9]",
  bookmark: "aspect-[9/16]",
  square: "aspect-square",
};

export const CARD_ASPECT_CLASS_MAP: Record<
  Exclude<CardAspectMode, "auto">,
  string
> = {
  poster: "aspect-[3/4]",
  spread: "aspect-[16/9]",
  square: "aspect-square",
  bookmark: "aspect-[9/16]",
};

export function resolveCardAspectClass(
  artwork: Artwork,
  mode: CardAspectMode
): string {
  if (mode === "auto") {
    return (
      artwork.aspectClass || FORMAT_ASPECT_MAP[artwork.format] || "aspect-[3/4]"
    );
  }
  return CARD_ASPECT_CLASS_MAP[mode];
}

export const DEFAULT_SECTIONS: PortfolioSection[] = [
  {
    id: "traditional-arts",
    title: "Traditional Arts",
    navLabel: "Traditional",
    subtitle:
      "Hand-rendered studies in colored pencil, graphite, and watercolor wash.",
    visible: true,
    showInNav: true,
    source: "section",
    layout: "subgroup-slider",
    cardAspect: "auto",
    columns: 3,
    tone: "auto",
    artworkStage: "book",
    slideAnimation: "book-turn",
    revealAnimation: "curtain",
    autoPlaySeconds: 0,
    showBookStrips: true,
    groups: [
      {
        id: "colored-pencil",
        title: "Colored Pencil",
        description:
          "Layered pigment realism and portrait character studies on paper.",
      },
      {
        id: "black-and-white-pencil",
        title: "Black and White Pencil",
        description:
          "Tonal graphite sketches exploring light, texture, and quiet expression.",
      },
      {
        id: "watercolor",
        title: "Watercolor",
        description:
          "Translucent mineral washes, culinary plates, and quiet sunlit scenes.",
      },
    ],
  },
  {
    id: "digital-arts",
    title: "Digital Arts",
    navLabel: "Digital",
    subtitle:
      "Editorial illustrations, apparel graphics, infographics, and heritage architecture.",
    visible: true,
    showInNav: true,
    source: "section",
    layout: "subgroup-slider",
    cardAspect: "auto",
    columns: 3,
    tone: "auto",
    artworkStage: "book",
    slideAnimation: "book-turn",
    revealAnimation: "curtain",
    autoPlaySeconds: 0,
    showBookStrips: true,
    groups: [
      {
        id: "shirts-design",
        title: "Shirts Design",
        description: "Wearable graphic artwork and heritage apparel compositions.",
      },
      {
        id: "infographic",
        title: "Infographic",
        description:
          "Visual storytelling and structured editorial narrative maps.",
      },
      {
        id: "buildings-and-goods",
        title: "Buildings & Goods",
        description:
          "Architectural landmarks, cultural vessels, and illustrated objects.",
      },
    ],
  },
  {
    id: "archive",
    title: "Archive",
    navLabel: "Archive",
    subtitle: "Complete exhibition index across all rooms and mediums.",
    visible: true,
    showInNav: true,
    source: "all",
    layout: "curated-grid",
    cardAspect: "auto",
    columns: 4,
    tone: "deep",
    artworkStage: "cards",
    slideAnimation: "book-turn",
    revealAnimation: "curtain",
    autoPlaySeconds: 0,
    showBookStrips: false,
    groups: [],
  },
];

export const DEFAULT_BIO_LETTER: BioLetterSettings = {
  eyebrow: "A Note From the Artist",
  greeting: "Hello, I'm Fina Rusmita",
  role: "Traditional & Digital Illustrator",
  location: "Indonesia",
  body:
    "Thank you for finding this little bottle drifting along the tide. I am an illustrator who moves between tactile traditional media and digital craft, capturing quiet human expressions, botanical details, and story-rich scenes.\n\nEach volume beneath these waters gathers years of patient pencil layering, graphite studies, mineral watercolor washes, and visual design work. Take your time exploring the books below.",
  specialties: [
    "Colored Pencil",
    "Graphite",
    "Watercolor",
    "Digital Illustration",
  ],
  signature: "Warmly, Fina",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "Portofolio",
  heroPrefix: "Selected",
  heroAccent: "Sea",
  heroSuffix: "Works",
  heroSubtitle: "Watercolor & Printed Editions, 2025-2026",
  heroLayout: "silk-film-ribbon",
  heroAlignment: "split",
  heroAnimation: "glide",
  heroReveal: "curtain",
  heroAutoPlaySeconds: 0,
  heroArtworkCount: 3,
  heroArtworkIds: [],
  typography: { ...DEFAULT_TYPOGRAPHY },
  showAtmosphere: true,
  showMarineLife: true,
  showTapBrush: true,
  showSeabedReef: true,
  instagramUrl: "",
  contactEmail: "",
  bioLetter: { ...DEFAULT_BIO_LETTER },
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
    sectionId: "traditional-arts",
    groupId: "watercolor",
    heroSlot: "poster",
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
    sectionId: "digital-arts",
    groupId: "buildings-and-goods",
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
    sectionId: "digital-arts",
    groupId: "infographic",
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
    sectionId: "digital-arts",
    groupId: "infographic",
    heroSlot: "spread",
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
    sectionId: "digital-arts",
    groupId: "buildings-and-goods",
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
    sectionId: "digital-arts",
    groupId: "shirts-design",
    heroSlot: "study",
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
    sectionId: "traditional-arts",
    groupId: "watercolor",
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
    sectionId: "traditional-arts",
    groupId: "colored-pencil",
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
    sectionId: "traditional-arts",
    groupId: "colored-pencil",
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
    sectionId: "traditional-arts",
    groupId: "black-and-white-pencil",
    featuredInBookmarks: true,
  },
];

export const DEFAULT_CATALOG: PortfolioCatalog = {
  version: 3,
  updatedAt: "2026-12-29T00:00:00.000Z",
  site: DEFAULT_SITE_SETTINGS,
  sections: DEFAULT_SECTIONS,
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

export function slugifyId(input: string, fallback = "item"): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || fallback;
}

export function getSectionArtworks(
  section: PortfolioSection,
  artworks: Artwork[]
): Artwork[] {
  if (section.source === "all") return artworks;
  return artworks.filter((item) => item.sectionId === section.id);
}

export function getGroupArtworks(
  sectionId: string,
  groupId: string,
  artworks: Artwork[]
): Artwork[] {
  return artworks.filter(
    (item) => item.sectionId === sectionId && item.groupId === groupId
  );
}
