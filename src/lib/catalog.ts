import { list, put, del } from "@vercel/blob";
import {
  DEFAULT_BIO_LETTER,
  DEFAULT_CATALOG,
  DEFAULT_SECTIONS,
  DEFAULT_SITE_SETTINGS,
  FORMAT_ASPECT_MAP,
  slugifyId,
  type Artwork,
  type ArtworkCategory,
  type ArtworkFormat,
  type ArtworkStageMode,
  type BioLetterSettings,
  type CardAspectMode,
  type HeroAlignment,
  type HeroLayoutMode,
  type HeroSlot,
  type PortfolioCatalog,
  type PortfolioSection,
  type RevealAnimation,
  type SectionDepthTone,
  type SectionGroup,
  type SectionLayout,
  type SectionSourceMode,
  type SiteSettings,
  type SlideAnimation,
} from "@/data/artworks";
import { sanitizeTypography } from "@/lib/typography";

const CATALOG_PATHNAME = "catalog/portfolio-data.json";
const VALID_CATEGORIES: ArtworkCategory[] = [
  "Posters",
  "Panoramas",
  "Studies",
  "Bookmarks",
];
const VALID_FORMATS: ArtworkFormat[] = [
  "poster",
  "spread",
  "study",
  "bookmark",
  "square",
];
const VALID_LAYOUTS: SectionLayout[] = [
  "subgroup-slider",
  "horizontal-shelves",
  "continuous-carousel",
  "printed-folio",
  "book-spreads",
  "staggered-spreads",
  "spotlight-feature",
  "curated-grid",
];
const VALID_ASPECTS: CardAspectMode[] = [
  "auto",
  "poster",
  "spread",
  "square",
  "bookmark",
];
const VALID_TONES: SectionDepthTone[] = ["auto", "light", "deep"];
const VALID_SOURCES: SectionSourceMode[] = ["section", "all"];
const VALID_ARTWORK_STAGES: ArtworkStageMode[] = ["book", "cards", "single"];
const VALID_HERO_LAYOUTS: HeroLayoutMode[] = [
  "silk-film-ribbon",
  "triptych",
  "book-showcase",
  "horizontal-carousel",
  "split-spotlight",
  "gallery-strip",
  "minimal",
];
const VALID_HERO_ALIGNMENTS: HeroAlignment[] = ["split", "left", "center"];
const VALID_HERO_SLOTS: HeroSlot[] = ["poster", "study", "spread"];
const VALID_SLIDE_ANIMS: SlideAnimation[] = [
  "book-turn",
  "book-fold",
  "book-sheet",
  "folio-spread",
  "cards-depth",
  "deck-shuffle",
  "cube-swing",
  "spring-snap",
  "glide",
  "curtain-wipe",
  "ink-dissolve",
  "ocean-swell",
  "fade-drift",
];
const VALID_REVEAL_ANIMS: RevealAnimation[] = [
  "curtain",
  "slide-up",
  "slide-side",
  "zoom-soft",
  "none",
];

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/artworks/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function sanitizeSafeExternalUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim().slice(0, 200);
  if (!trimmed) return "";
  try {
    const parsed = new URL(
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed}`
    );
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : "";
  } catch {
    return "";
  }
}

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toUpperCase();
  }
  return fallback;
}

function sanitizeText(value: unknown, fallback: string, maxLen = 280): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.trim().slice(0, maxLen);
  return cleaned || fallback;
}

function sanitizeOptionalText(value: unknown, maxLen = 220): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim().slice(0, maxLen);
  return cleaned || undefined;
}

function sanitizeMultilineText(
  value: unknown,
  fallback: string,
  maxLen = 1800
): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
}

function sanitizeBioLetter(raw: unknown): BioLetterSettings {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  const rawSpecialties = Array.isArray(obj.specialties)
    ? obj.specialties
        .filter((s): s is string => typeof s === "string")
        .map((s) => s.trim().slice(0, 36))
        .filter(Boolean)
        .slice(0, 8)
    : DEFAULT_BIO_LETTER.specialties;

  return {
    eyebrow: sanitizeText(obj.eyebrow, DEFAULT_BIO_LETTER.eyebrow, 60),
    greeting: sanitizeText(obj.greeting, DEFAULT_BIO_LETTER.greeting, 90),
    role: sanitizeText(obj.role, DEFAULT_BIO_LETTER.role, 90),
    location:
      typeof obj.location === "string"
        ? obj.location.trim().slice(0, 60)
        : DEFAULT_BIO_LETTER.location || "",
    body: sanitizeMultilineText(obj.body, DEFAULT_BIO_LETTER.body, 1800),
    specialties: rawSpecialties,
    signature: sanitizeText(obj.signature, DEFAULT_BIO_LETTER.signature, 60),
  };
}

function sanitizeAutoPlay(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.max(3, Math.min(20, Math.round(n)));
}

export function normalizeSiteSettings(raw: unknown): SiteSettings {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;

  // Map legacy "single" heroLayout gracefully to "split-spotlight"
  const rawHeroLayout =
    obj.heroLayout === "single" ? "split-spotlight" : obj.heroLayout;
  const heroLayout: HeroLayoutMode = VALID_HERO_LAYOUTS.includes(
    rawHeroLayout as HeroLayoutMode
  )
    ? (rawHeroLayout as HeroLayoutMode)
    : DEFAULT_SITE_SETTINGS.heroLayout;

  const heroAlignment: HeroAlignment = VALID_HERO_ALIGNMENTS.includes(
    obj.heroAlignment as HeroAlignment
  )
    ? (obj.heroAlignment as HeroAlignment)
    : DEFAULT_SITE_SETTINGS.heroAlignment;

  const heroAnimation: SlideAnimation = VALID_SLIDE_ANIMS.includes(
    obj.heroAnimation as SlideAnimation
  )
    ? (obj.heroAnimation as SlideAnimation)
    : DEFAULT_SITE_SETTINGS.heroAnimation;

  const heroReveal: RevealAnimation = VALID_REVEAL_ANIMS.includes(
    obj.heroReveal as RevealAnimation
  )
    ? (obj.heroReveal as RevealAnimation)
    : DEFAULT_SITE_SETTINGS.heroReveal;

  const rawHeroIds = Array.isArray(obj.heroArtworkIds)
    ? obj.heroArtworkIds
        .filter((id): id is string => typeof id === "string" && Boolean(id.trim()))
        .slice(0, 12)
    : [];

  const rawCount = Number(obj.heroArtworkCount);
  const heroArtworkCount = Number.isFinite(rawCount)
    ? Math.max(1, Math.min(12, Math.round(rawCount)))
    : DEFAULT_SITE_SETTINGS.heroArtworkCount;

  return {
    brandName: sanitizeText(obj.brandName, DEFAULT_SITE_SETTINGS.brandName, 48),
    heroPrefix: sanitizeText(obj.heroPrefix, DEFAULT_SITE_SETTINGS.heroPrefix, 32),
    heroAccent: sanitizeText(obj.heroAccent, DEFAULT_SITE_SETTINGS.heroAccent, 32),
    heroSuffix: sanitizeText(obj.heroSuffix, DEFAULT_SITE_SETTINGS.heroSuffix, 32),
    heroSubtitle: sanitizeText(
      obj.heroSubtitle,
      DEFAULT_SITE_SETTINGS.heroSubtitle,
      110
    ),
    heroLayout,
    heroAlignment,
    heroAnimation,
    heroReveal,
    heroAutoPlaySeconds: sanitizeAutoPlay(obj.heroAutoPlaySeconds),
    heroArtworkCount,
    heroArtworkIds: rawHeroIds,
    typography: sanitizeTypography(obj.typography),
    showAtmosphere: obj.showAtmosphere !== false,
    showMarineLife: obj.showMarineLife !== false,
    showTapBrush: obj.showTapBrush !== false,
    showSeabedReef: obj.showSeabedReef !== false,
    instagramUrl: sanitizeSafeExternalUrl(obj.instagramUrl),
    contactEmail: sanitizeOptionalText(obj.contactEmail, 120) || "",
    bioLetter: sanitizeBioLetter(obj.bioLetter),
    spreadsHeading: sanitizeText(
      obj.spreadsHeading,
      DEFAULT_SITE_SETTINGS.spreadsHeading,
      64
    ),
    editionHeading: sanitizeText(
      obj.editionHeading,
      DEFAULT_SITE_SETTINGS.editionHeading,
      64
    ),
    archiveHeading: sanitizeText(
      obj.archiveHeading,
      DEFAULT_SITE_SETTINGS.archiveHeading,
      64
    ),
    footerTagline: sanitizeText(
      obj.footerTagline,
      DEFAULT_SITE_SETTINGS.footerTagline,
      80
    ),
  };
}

function normalizeSectionGroup(
  raw: unknown,
  index: number,
  usedIds: Set<string>
): SectionGroup | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const title = sanitizeText(obj.title, `Group ${index + 1}`, 52);
  let id = slugifyId(
    typeof obj.id === "string" && obj.id.trim() ? obj.id : title,
    `group-${index + 1}`
  );
  if (usedIds.has(id)) {
    id = `${id}-${index + 1}`;
  }
  usedIds.add(id);

  const rawCover =
    typeof obj.coverImage === "string" ? obj.coverImage.trim() : "";
  const coverImage = rawCover && isSafeImageUrl(rawCover) ? rawCover : undefined;

  return {
    id,
    title,
    description: sanitizeOptionalText(obj.description, 160),
    coverImage,
  };
}

export function normalizeSection(
  raw: unknown,
  index: number,
  usedSectionIds: Set<string>
): PortfolioSection | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const title = sanitizeText(obj.title, `Section ${index + 1}`, 64);

  let id = slugifyId(
    typeof obj.id === "string" && obj.id.trim() ? obj.id : title,
    `section-${index + 1}`
  );
  if (usedSectionIds.has(id)) {
    id = `${id}-${index + 1}`;
  }
  usedSectionIds.add(id);

  const navLabel = sanitizeText(obj.navLabel, title.split(" ")[0] || title, 24);
  const layout: SectionLayout = VALID_LAYOUTS.includes(
    obj.layout as SectionLayout
  )
    ? (obj.layout as SectionLayout)
    : "subgroup-slider";
  const cardAspect: CardAspectMode = VALID_ASPECTS.includes(
    obj.cardAspect as CardAspectMode
  )
    ? (obj.cardAspect as CardAspectMode)
    : "auto";
  const tone: SectionDepthTone = VALID_TONES.includes(
    obj.tone as SectionDepthTone
  )
    ? (obj.tone as SectionDepthTone)
    : "auto";
  const source: SectionSourceMode = VALID_SOURCES.includes(
    obj.source as SectionSourceMode
  )
    ? (obj.source as SectionSourceMode)
    : "section";
  const artworkStage: ArtworkStageMode = VALID_ARTWORK_STAGES.includes(
    obj.artworkStage as ArtworkStageMode
  )
    ? (obj.artworkStage as ArtworkStageMode)
    : "book";
  const slideAnimation: SlideAnimation = VALID_SLIDE_ANIMS.includes(
    obj.slideAnimation as SlideAnimation
  )
    ? (obj.slideAnimation as SlideAnimation)
    : "book-turn";
  const revealAnimation: RevealAnimation = VALID_REVEAL_ANIMS.includes(
    obj.revealAnimation as RevealAnimation
  )
    ? (obj.revealAnimation as RevealAnimation)
    : "curtain";

  const rawCols = Number(obj.columns);
  const columns: 2 | 3 | 4 =
    rawCols === 2 || rawCols === 3 || rawCols === 4 ? rawCols : 3;

  const usedGroupIds = new Set<string>();
  const rawGroups = Array.isArray(obj.groups) ? obj.groups : [];
  const groups = rawGroups
    .map((g, gi) => normalizeSectionGroup(g, gi, usedGroupIds))
    .filter((g): g is SectionGroup => g !== null)
    .slice(0, 16);

  return {
    id,
    title,
    navLabel,
    subtitle: sanitizeOptionalText(obj.subtitle, 160),
    visible: obj.visible !== false,
    showInNav: obj.showInNav !== false,
    source,
    layout,
    cardAspect,
    columns,
    tone,
    artworkStage,
    slideAnimation,
    revealAnimation,
    autoPlaySeconds: sanitizeAutoPlay(obj.autoPlaySeconds),
    showBookStrips: obj.showBookStrips !== false,
    groups,
  };
}

export function normalizeArtwork(raw: unknown, index: number): Artwork | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  const image = typeof obj.image === "string" ? obj.image.trim() : "";
  if (!isSafeImageUrl(image)) return null;

  const category: ArtworkCategory = VALID_CATEGORIES.includes(
    obj.category as ArtworkCategory
  )
    ? (obj.category as ArtworkCategory)
    : "Posters";

  const format: ArtworkFormat = VALID_FORMATS.includes(
    obj.format as ArtworkFormat
  )
    ? (obj.format as ArtworkFormat)
    : "poster";

  const rawPalette = Array.isArray(obj.palette) ? obj.palette : [];
  const palette: [string, string, string, string] = [
    sanitizeHex(rawPalette[0], "#D2E0E3"),
    sanitizeHex(rawPalette[1], "#6FAAB0"),
    sanitizeHex(rawPalette[2], "#1E5966"),
    sanitizeHex(rawPalette[3], "#DF8334"),
  ];

  const rawId =
    typeof obj.id === "string" && obj.id.trim()
      ? obj.id
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]/g, "-")
          .slice(0, 64)
      : `artwork-${Date.now()}-${index}`;

  const rawHeroSlot = obj.heroSlot;
  const heroSlot: HeroSlot | null = VALID_HERO_SLOTS.includes(
    rawHeroSlot as HeroSlot
  )
    ? (rawHeroSlot as HeroSlot)
    : obj.featuredInHero
    ? "poster"
    : null;

  const sectionId =
    typeof obj.sectionId === "string" && obj.sectionId.trim()
      ? slugifyId(obj.sectionId)
      : undefined;
  const groupId =
    typeof obj.groupId === "string" && obj.groupId.trim()
      ? slugifyId(obj.groupId)
      : undefined;

  const rawRotation = Number(obj.rotation);
  let rotation: number | undefined = undefined;
  if (Number.isFinite(rawRotation) && rawRotation !== 0) {
    let wrapped = Math.round(rawRotation) % 360;
    if (wrapped > 180) wrapped -= 360;
    if (wrapped <= -180) wrapped += 360;
    if (wrapped !== 0) rotation = wrapped;
  }

  return {
    id: rawId,
    title: sanitizeText(obj.title, "Untitled Work", 96),
    series: sanitizeText(obj.series, "Personal Series", 84),
    category,
    format,
    year: sanitizeText(obj.year, String(new Date().getFullYear()), 16),
    medium: sanitizeText(obj.medium, "Mixed media", 140),
    dimensions: sanitizeText(obj.dimensions, "Variable", 48),
    image,
    aspectClass: FORMAT_ASPECT_MAP[format],
    description: sanitizeText(obj.description, "", 480),
    palette,
    rotation,
    sectionId,
    groupId,
    heroSlot,
    featuredInHero: heroSlot === "poster" || Boolean(obj.featuredInHero),
    featuredInSpreads: Boolean(obj.featuredInSpreads),
    featuredInBookmarks: Boolean(obj.featuredInBookmarks),
    featuredInBook: Boolean(obj.featuredInBook),
  };
}

/**
 * Smart zero-data-loss auto-mapper for V1 artworks into the V2/V3
 * Traditional Arts / Digital Arts sub-group structure.
 */
export function inferDefaultPlacement(art: Artwork): {
  sectionId: string;
  groupId: string;
} {
  const haystack =
    `${art.title} ${art.series} ${art.medium} ${art.description}`.toLowerCase();

  if (
    haystack.includes("colored pencil") ||
    haystack.includes("colour pencil") ||
    haystack.includes("pensil warna")
  ) {
    return { sectionId: "traditional-arts", groupId: "colored-pencil" };
  }
  if (
    haystack.includes("graphite") ||
    haystack.includes("black & white") ||
    haystack.includes("black and white") ||
    haystack.includes("charcoal") ||
    haystack.includes("sketchbook pencil")
  ) {
    return {
      sectionId: "traditional-arts",
      groupId: "black-and-white-pencil",
    };
  }
  if (
    haystack.includes("watercolor") ||
    haystack.includes("watercolour") ||
    haystack.includes("gouache") ||
    haystack.includes("cat air")
  ) {
    return { sectionId: "traditional-arts", groupId: "watercolor" };
  }

  if (
    haystack.includes("apparel") ||
    haystack.includes("shirt") ||
    haystack.includes("t-shirt") ||
    haystack.includes("merch") ||
    haystack.includes("garment")
  ) {
    return { sectionId: "digital-arts", groupId: "shirts-design" };
  }
  if (
    haystack.includes("infographic") ||
    haystack.includes("siklus") ||
    haystack.includes("siak hijau") ||
    haystack.includes("kabupaten hijau") ||
    haystack.includes("visual narrative") ||
    haystack.includes("editorial illustration series") ||
    haystack.includes("perencanaan")
  ) {
    return { sectionId: "digital-arts", groupId: "infographic" };
  }
  if (
    haystack.includes("digital") ||
    haystack.includes("istana") ||
    haystack.includes("klenteng") ||
    haystack.includes("architectural") ||
    haystack.includes("heritage") ||
    haystack.includes("building") ||
    haystack.includes("boat") ||
    haystack.includes("pavilion")
  ) {
    return { sectionId: "digital-arts", groupId: "buildings-and-goods" };
  }

  if (art.category === "Bookmarks" || art.category === "Posters") {
    return { sectionId: "traditional-arts", groupId: "colored-pencil" };
  }
  return { sectionId: "digital-arts", groupId: "buildings-and-goods" };
}

function cloneDefaultSections(): PortfolioSection[] {
  return DEFAULT_SECTIONS.map((sec) => ({
    ...sec,
    groups: sec.groups.map((g) => ({ ...g })),
  }));
}

export function normalizeCatalog(raw: unknown): PortfolioCatalog {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const rawVersion = Number(obj.version);
  const site = normalizeSiteSettings(obj.site);

  // One-time V20 upgrade: activate the new Silk Filmstrip Ribbon Hero for pre-V20 catalogs
  // (version < 4) while always respecting any Hero layout explicitly saved from Studio (version >= 4).
  if (Number.isFinite(rawVersion) && rawVersion > 0 && rawVersion < 4) {
    site.heroLayout = "silk-film-ribbon";
  }
  const rawArtworks = Array.isArray(obj.artworks) ? obj.artworks : [];
  let artworks = rawArtworks
    .map((item, i) => normalizeArtwork(item, i))
    .filter((item): item is Artwork => item !== null)
    .slice(0, 160);

  const hasExplicitSections = Array.isArray(obj.sections);
  const usedSectionIds = new Set<string>();
  let sections: PortfolioSection[];

  if (hasExplicitSections) {
    sections = (obj.sections as unknown[])
      .map((s, idx) => normalizeSection(s, idx, usedSectionIds))
      .filter((s): s is PortfolioSection => s !== null)
      .slice(0, 12);
  } else {
    sections = cloneDefaultSections();
    const archiveSec = sections.find((s) => s.source === "all");
    if (archiveSec && site.archiveHeading) {
      archiveSec.title = site.archiveHeading;
    }

    artworks = artworks.map((art) => {
      if (art.sectionId) return art;
      const inferred = inferDefaultPlacement(art);
      return {
        ...art,
        sectionId: inferred.sectionId,
        groupId: inferred.groupId,
      };
    });
  }

  const sectionMap = new Map(sections.map((s) => [s.id, s]));
  artworks = artworks.map((art) => {
    if (!art.sectionId) return art;
    const sec = sectionMap.get(art.sectionId);
    if (!sec) {
      return { ...art, sectionId: undefined, groupId: undefined };
    }
    if (
      art.groupId &&
      sec.groups.length > 0 &&
      !sec.groups.some((g) => g.id === art.groupId)
    ) {
      return { ...art, groupId: undefined };
    }
    return art;
  });

  const seenSlots = new Set<HeroSlot>();
  artworks = artworks.map((art) => {
    if (!art.heroSlot) return art;
    if (seenSlots.has(art.heroSlot)) {
      return {
        ...art,
        heroSlot: null,
        featuredInHero: false,
      };
    }
    seenSlots.add(art.heroSlot);
    return {
      ...art,
      featuredInHero: art.heroSlot === "poster",
    };
  });

  // Prune any stale heroArtworkIds
  const validArtworkIds = new Set(artworks.map((a) => a.id));
  site.heroArtworkIds = site.heroArtworkIds.filter((id) =>
    validArtworkIds.has(id)
  );

  return {
    version: 4,
    updatedAt: new Date().toISOString(),
    site,
    sections,
    artworks,
  };
}

export function isBlobStorageConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export async function getPortfolioCatalog(): Promise<PortfolioCatalog> {
  if (!isBlobStorageConfigured()) {
    return DEFAULT_CATALOG;
  }

  try {
    const { blobs } = await list({ prefix: CATALOG_PATHNAME, limit: 5 });
    const match = blobs.find((b) => b.pathname === CATALOG_PATHNAME) ?? blobs[0];
    if (!match) {
      return DEFAULT_CATALOG;
    }

    const cacheBust = match.uploadedAt
      ? `${new Date(match.uploadedAt).getTime()}-${Date.now()}`
      : String(Date.now());
    const res = await fetch(`${match.url}?v=${cacheBust}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    if (!res.ok) {
      return DEFAULT_CATALOG;
    }

    const data = (await res.json()) as unknown;
    const normalized = normalizeCatalog(data);
    if (
      data &&
      typeof data === "object" &&
      typeof (data as { updatedAt?: unknown }).updatedAt === "string"
    ) {
      normalized.updatedAt = (data as { updatedAt: string }).updatedAt;
    }
    return normalized;
  } catch (err) {
    console.error("[catalog] Failed to load from Vercel Blob:", err);
    return DEFAULT_CATALOG;
  }
}

export async function savePortfolioCatalog(
  input: unknown
): Promise<PortfolioCatalog> {
  if (!isBlobStorageConfigured()) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not configured.");
  }

  const normalized = normalizeCatalog(input);
  await put(CATALOG_PATHNAME, JSON.stringify(normalized, null, 2), {
    access: "public",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 0,
  });

  return normalized;
}

export async function deleteBlobAssetIfManaged(imageUrl: string): Promise<void> {
  if (!isBlobStorageConfigured()) return;
  if (!imageUrl.includes(".public.blob.vercel-storage.com")) return;
  try {
    await del(imageUrl);
  } catch {
    // Non-fatal
  }
}
