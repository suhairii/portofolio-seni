import type { ArtworkFormat } from "@/data/artworks";

export interface PreparedImage {
  file: File;
  suggestedFormat: ArtworkFormat;
  extractedPalette: [string, string, string, string];
  width: number;
  height: number;
}

interface ColorCandidate {
  r: number;
  g: number;
  b: number;
  count: number;
  lum: number;
  sat: number;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function colorDistance(
  a: { r: number; g: number; b: number },
  b: { r: number; g: number; b: number }
): number {
  // Perceptually weighted Euclidean distance in RGB space
  const rMean = (a.r + b.r) / 2;
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db
  );
}

function getLuminance(r: number, g: number, b: number): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function getSaturation(r: number, g: number, b: number): number {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  if (max === min) return 0;
  const d = max - min;
  const l = (max + min) / 2;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}

export function suggestFormatFromDimensions(
  w: number,
  h: number
): ArtworkFormat {
  const ratio = w / Math.max(1, h);
  if (ratio >= 1.35) return "spread";
  if (ratio <= 0.65) return "bookmark";
  if (ratio >= 0.88 && ratio <= 1.12) return "square";
  return "poster";
}

/**
 * Extracts a balanced, painterly 4-pigment palette directly from an image:
 * [Highlight / Light Wash, Primary Midtone, Deep Anchor, Vibrant Accent].
 */
export function extractFourPigmentsFromImage(
  img: HTMLImageElement
): [string, string, string, string] {
  const fallback: [string, string, string, string] = [
    "#D2E0E3",
    "#6FAAB0",
    "#1E5966",
    "#DF8334",
  ];

  try {
    const sampleW = 96;
    const sampleH = 96;
    const canvas = document.createElement("canvas");
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return fallback;

    ctx.drawImage(img, 0, 0, sampleW, sampleH);
    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

    // Quantize visible pixels into fine 18-step RGB clusters
    const buckets = new Map<
      string,
      { r: number; g: number; b: number; count: number }
    >();

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 140) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = `${Math.floor(r / 18)}-${Math.floor(g / 18)}-${Math.floor(
        b / 18
      )}`;
      const entry = buckets.get(key);
      if (entry) {
        entry.r += r;
        entry.g += g;
        entry.b += b;
        entry.count++;
      } else {
        buckets.set(key, { r, g, b, count: 1 });
      }
    }

    const totalPixels = Math.max(
      1,
      Array.from(buckets.values()).reduce((sum, b) => sum + b.count, 0)
    );

    const candidates: ColorCandidate[] = Array.from(buckets.values())
      .filter((b) => b.count >= Math.max(3, totalPixels * 0.002))
      .map((b) => {
        const r = b.r / b.count;
        const g = b.g / b.count;
        const bl = b.b / b.count;
        return {
          r,
          g,
          b: bl,
          count: b.count,
          lum: getLuminance(r, g, bl),
          sat: getSaturation(r, g, bl),
        };
      });

    if (candidates.length === 0) return fallback;

    const byFrequency = [...candidates].sort((a, b) => b.count - a.count);
    const chosen: ColorCandidate[] = [];

    const isDistinct = (cand: ColorCandidate, minDist: number) =>
      chosen.every((c) => colorDistance(c, cand) >= minDist);

    // 1. Dominant main color (anchor midtone / primary wash)
    const primary = byFrequency[0];
    chosen.push(primary);

    // 2. Most vibrant chromatic accent (captures amber sun, coral, gold, emerald)
    const accentPool = [...candidates].sort((a, b) => {
      const scoreA =
        a.sat * (1 - Math.abs(a.lum - 0.52)) * Math.log2(a.count + 2);
      const scoreB =
        b.sat * (1 - Math.abs(b.lum - 0.52)) * Math.log2(b.count + 2);
      return scoreB - scoreA;
    });
    const accent = accentPool.find((c) => c.sat > 0.18 && isDistinct(c, 85));
    if (accent) chosen.push(accent);

    // 3. Deepest rich shadow / ink tone
    const darkPool = [...candidates].sort((a, b) => {
      const scoreA = (1 - a.lum) * 1.4 + Math.log2(a.count + 1) * 0.12;
      const scoreB = (1 - b.lum) * 1.4 + Math.log2(b.count + 1) * 0.12;
      return scoreB - scoreA;
    });
    const dark = darkPool.find((c) => isDistinct(c, 80));
    if (dark) chosen.push(dark);

    // 4. Lightest atmospheric highlight
    const lightPool = [...candidates].sort((a, b) => {
      const scoreA = a.lum * 1.4 + Math.log2(a.count + 1) * 0.12;
      const scoreB = b.lum * 1.4 + Math.log2(b.count + 1) * 0.12;
      return scoreB - scoreA;
    });
    const light = lightPool.find((c) => isDistinct(c, 75));
    if (light) chosen.push(light);

    // Fill any remaining slots with most frequent distinct tones
    for (const minDist of [85, 55, 30, 0]) {
      if (chosen.length >= 4) break;
      for (const cand of byFrequency) {
        if (chosen.length >= 4) break;
        if (isDistinct(cand, minDist)) {
          chosen.push(cand);
        }
      }
    }

    while (chosen.length < 4) {
      chosen.push(byFrequency[chosen.length % byFrequency.length]);
    }

    // Order visually: Lightest -> Midtone -> Deepest -> Accent (or sorted light to dark + accent)
    const topFour = chosen.slice(0, 4);
    const mostVibrantIdx = topFour.reduce(
      (bestIdx, curr, idx, arr) =>
        curr.sat > arr[bestIdx].sat ? idx : bestIdx,
      0
    );
    const vibrant = topFour[mostVibrantIdx];
    const others = topFour
      .filter((_, idx) => idx !== mostVibrantIdx)
      .sort((a, b) => b.lum - a.lum);
    const ordered = [...others, vibrant];

    return [
      rgbToHex(ordered[0].r, ordered[0].g, ordered[0].b),
      rgbToHex(ordered[1].r, ordered[1].g, ordered[1].b),
      rgbToHex(ordered[2].r, ordered[2].g, ordered[2].b),
      rgbToHex(ordered[3].r, ordered[3].g, ordered[3].b),
    ];
  } catch {
    return fallback;
  }
}

/**
 * Detects a 4-color pigment palette from an existing or pasted image URL
 * (works with local /artworks/* paths and CORS-enabled Vercel Blob URLs).
 */
export async function extractPaletteFromUrl(
  imageUrl: string
): Promise<[string, string, string, string] | null> {
  const trimmed = imageUrl.trim();
  if (!trimmed) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        resolve(extractFourPigmentsFromImage(img));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = trimmed;
  });
}

/**
 * Optimizes an uploaded artwork in the browser (resizes > 1800px or > 1.8MB)
 * so uploads stay fast and well within Vercel serverless limits, while extracting
 * its 4 dominant pigment colors and natural format.
 */
export async function prepareArtworkImage(file: File): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image file."));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || 1200;
    const height = img.naturalHeight || 1200;
    const suggestedFormat = suggestFormatFromDimensions(width, height);
    const extractedPalette = extractFourPigmentsFromImage(img);

    const maxEdge = 1800;
    const needsResize =
      Math.max(width, height) > maxEdge || file.size > 1.8 * 1024 * 1024;

    if (!needsResize) {
      return {
        file,
        suggestedFormat,
        extractedPalette,
        width,
        height,
      };
    }

    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { file, suggestedFormat, extractedPalette, width, height };
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputType = file.type === "image/png" ? "image/webp" : "image/jpeg";
    const outputExt = outputType === "image/webp" ? "webp" : "jpg";

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputType, 0.86)
    );

    if (!blob) {
      return { file, suggestedFormat, extractedPalette, width, height };
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "artwork";
    const optimizedFile = new File([blob], `${baseName}.${outputExt}`, {
      type: outputType,
    });

    return {
      file: optimizedFile,
      suggestedFormat,
      extractedPalette,
      width: targetW,
      height: targetH,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Prepares a transparent (no-bg) PNG book cover for /studio upload:
 * - Strictly preserves 100% PNG alpha transparency (never converts to JPEG/WebP, never fills white).
 * - Files <= 1600px and <= 3.8MB are uploaded completely untouched.
 */
export async function prepareBookCoverPng(file: File): Promise<File> {
  const isPng =
    file.type === "image/png" || /\.png$/i.test(file.name);
  if (!isPng) {
    throw new Error("Please select a transparent PNG (.png) file for the book cover.");
  }

  const maxEdge = 1600;
  const maxBytes = 3.8 * 1024 * 1024;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read PNG file."));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || 1;
    const height = img.naturalHeight || 1;

    if (Math.max(width, height) <= maxEdge && file.size <= maxBytes) {
      return file;
    }

    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) return file;

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "book-cover";
    return new File([blob], `${baseName}.png`, { type: "image/png" });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
