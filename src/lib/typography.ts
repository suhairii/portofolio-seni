import type { CSSProperties } from "react";

export interface TypographySettings {
  /** Percentage scale (70..160), where 100 = V18 elevated default (+1 tier) */
  navbarBrand: number;
  navbarLinks: number;
  heroTitle: number;
  heroSubtitle: number;
  sectionTitle: number;
  sectionSubtitle: number;
  bookCoverTitle: number;
  artworkTitle: number;
}

export const DEFAULT_TYPOGRAPHY: TypographySettings = {
  navbarBrand: 100,
  navbarLinks: 100,
  heroTitle: 100,
  heroSubtitle: 100,
  sectionTitle: 100,
  sectionSubtitle: 100,
  bookCoverTitle: 100,
  artworkTitle: 100,
};

export interface TypographyControlMeta {
  key: keyof TypographySettings;
  label: string;
  description: string;
}

export const TYPOGRAPHY_CONTROLS: TypographyControlMeta[] = [
  {
    key: "navbarBrand",
    label: "Navbar Brand Name",
    description: "Top-left gallery signature (and footer brand name)",
  },
  {
    key: "navbarLinks",
    label: "Navbar Menu Links",
    description: "Top-right navigation items (Traditional, Digital, etc.)",
  },
  {
    key: "heroTitle",
    label: "Hero Main Headline",
    description: "Primary display title at the top of the page",
  },
  {
    key: "heroSubtitle",
    label: "Hero Subtitle",
    description: "Tagline beside or beneath the Hero headline",
  },
  {
    key: "sectionTitle",
    label: "Section Headings",
    description: "Room titles such as Traditional Arts & Digital Arts",
  },
  {
    key: "sectionSubtitle",
    label: "Section Subtitles",
    description: "Descriptive lines directly beneath each section heading",
  },
  {
    key: "bookCoverTitle",
    label: "Book Cover & Chapter Titles",
    description: "Sub-group names on hardcover books & open chapter headers",
  },
  {
    key: "artworkTitle",
    label: "Artwork Titles & Captions",
    description: "Artwork names & medium notes on book pages and gallery plates",
  },
];

function clampScale(val: unknown, fallback = 100): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(70, Math.min(160, Math.round(n)));
}

export function sanitizeTypography(raw: unknown): TypographySettings {
  const obj =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    navbarBrand: clampScale(obj.navbarBrand, DEFAULT_TYPOGRAPHY.navbarBrand),
    navbarLinks: clampScale(obj.navbarLinks, DEFAULT_TYPOGRAPHY.navbarLinks),
    heroTitle: clampScale(obj.heroTitle, DEFAULT_TYPOGRAPHY.heroTitle),
    heroSubtitle: clampScale(obj.heroSubtitle, DEFAULT_TYPOGRAPHY.heroSubtitle),
    sectionTitle: clampScale(obj.sectionTitle, DEFAULT_TYPOGRAPHY.sectionTitle),
    sectionSubtitle: clampScale(
      obj.sectionSubtitle,
      DEFAULT_TYPOGRAPHY.sectionSubtitle
    ),
    bookCoverTitle: clampScale(
      obj.bookCoverTitle,
      DEFAULT_TYPOGRAPHY.bookCoverTitle
    ),
    artworkTitle: clampScale(obj.artworkTitle, DEFAULT_TYPOGRAPHY.artworkTitle),
  };
}

export function getTypographyCssVars(
  typo?: Partial<TypographySettings>
): CSSProperties {
  const safe = sanitizeTypography(typo);
  return {
    "--typo-nav-brand": String(safe.navbarBrand / 100),
    "--typo-nav-link": String(safe.navbarLinks / 100),
    "--typo-hero-title": String(safe.heroTitle / 100),
    "--typo-hero-sub": String(safe.heroSubtitle / 100),
    "--typo-sec-title": String(safe.sectionTitle / 100),
    "--typo-sec-sub": String(safe.sectionSubtitle / 100),
    "--typo-book-title": String(safe.bookCoverTitle / 100),
    "--typo-art-title": String(safe.artworkTitle / 100),
  } as CSSProperties;
}
