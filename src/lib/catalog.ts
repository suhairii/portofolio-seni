import { list, put, del } from "@vercel/blob";
import {
  DEFAULT_CATALOG,
  DEFAULT_SITE_SETTINGS,
  FORMAT_ASPECT_MAP,
  type Artwork,
  type ArtworkCategory,
  type ArtworkFormat,
  type PortfolioCatalog,
  type SiteSettings,
} from "@/data/artworks";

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

export function normalizeSiteSettings(raw: unknown): SiteSettings {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  return {
    brandName: sanitizeText(obj.brandName, DEFAULT_SITE_SETTINGS.brandName, 48),
    heroPrefix: sanitizeText(obj.heroPrefix, DEFAULT_SITE_SETTINGS.heroPrefix, 32),
    heroAccent: sanitizeText(obj.heroAccent, DEFAULT_SITE_SETTINGS.heroAccent, 32),
    heroSuffix: sanitizeText(obj.heroSuffix, DEFAULT_SITE_SETTINGS.heroSuffix, 32),
    heroSubtitle: sanitizeText(
      obj.heroSubtitle,
      DEFAULT_SITE_SETTINGS.heroSubtitle,
      90
    ),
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

  return {
    id: rawId,
    title: sanitizeText(obj.title, "Untitled Work", 96),
    series: sanitizeText(obj.series, "Personal Series", 64),
    category,
    format,
    year: sanitizeText(obj.year, String(new Date().getFullYear()), 16),
    medium: sanitizeText(obj.medium, "Mixed media", 120),
    dimensions: sanitizeText(obj.dimensions, "Variable", 48),
    image,
    aspectClass: FORMAT_ASPECT_MAP[format],
    description: sanitizeText(obj.description, "", 420),
    palette,
    featuredInHero: Boolean(obj.featuredInHero),
    featuredInSpreads: Boolean(obj.featuredInSpreads),
    featuredInBookmarks: Boolean(obj.featuredInBookmarks),
    featuredInBook: Boolean(obj.featuredInBook),
  };
}

export function normalizeCatalog(raw: unknown): PortfolioCatalog {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const site = normalizeSiteSettings(obj.site);
  const rawArtworks = Array.isArray(obj.artworks) ? obj.artworks : [];
  const artworks = rawArtworks
    .map((item, i) => normalizeArtwork(item, i))
    .filter((item): item is Artwork => item !== null)
    .slice(0, 120);

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    site,
    artworks,
  };
}

export function isBlobStorageConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

/**
 * Fetches live dynamic catalog from Vercel Blob, gracefully falling back
 * to DEFAULT_CATALOG during build or prior to first Studio save.
 */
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
    // Preserve stored updatedAt timestamp if valid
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

/**
 * Persists catalog atomically to Vercel Blob and returns normalized snapshot.
 */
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

/**
 * Best-effort cleanup of a removed artwork's Blob image asset.
 */
export async function deleteBlobAssetIfManaged(imageUrl: string): Promise<void> {
  if (!isBlobStorageConfigured()) return;
  if (!imageUrl.includes(".public.blob.vercel-storage.com")) return;
  try {
    await del(imageUrl);
  } catch {
    // Non-fatal: catalog save already succeeded
  }
}
