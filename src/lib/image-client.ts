import type { ArtworkFormat } from "@/data/artworks";

export interface PreparedImage {
  file: File;
  suggestedFormat: ArtworkFormat;
  extractedPalette: [string, string, string, string];
  width: number;
  height: number;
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

function suggestFormat(w: number, h: number): ArtworkFormat {
  const ratio = w / Math.max(1, h);
  if (ratio >= 1.35) return "spread";
  if (ratio <= 0.65) return "bookmark";
  if (ratio >= 0.88 && ratio <= 1.12) return "square";
  return "poster";
}

function extractFourPigments(
  img: HTMLImageElement
): [string, string, string, string] {
  const fallback: [string, string, string, string] = [
    "#D2E0E3",
    "#6FAAB0",
    "#1E5966",
    "#DF8334",
  ];
  try {
    const sampleW = 48;
    const sampleH = 48;
    const canvas = document.createElement("canvas");
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return fallback;
    ctx.drawImage(img, 0, 0, sampleW, sampleH);
    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

    // Quantize pixels into coarse 24-step color buckets
    const buckets = new Map<
      string,
      { r: number; g: number; b: number; count: number }
    >();
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = `${Math.floor(r / 28)}-${Math.floor(g / 28)}-${Math.floor(
        b / 28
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

    const sorted = Array.from(buckets.values())
      .map((b) => ({
        r: b.r / b.count,
        g: b.g / b.count,
        b: b.b / b.count,
        count: b.count,
      }))
      .sort((a, b) => b.count - a.count);

    const chosen: Array<{ r: number; g: number; b: number }> = [];
    for (const cand of sorted) {
      if (chosen.length >= 4) break;
      const distinct = chosen.every(
        (c) => Math.hypot(c.r - cand.r, c.g - cand.g, c.b - cand.b) > 46
      );
      if (distinct) chosen.push(cand);
    }

    while (chosen.length < 4 && sorted.length > 0) {
      const next = sorted[chosen.length % sorted.length];
      chosen.push(next);
    }

    if (chosen.length === 4) {
      return [
        rgbToHex(chosen[0].r, chosen[0].g, chosen[0].b),
        rgbToHex(chosen[1].r, chosen[1].g, chosen[1].b),
        rgbToHex(chosen[2].r, chosen[2].g, chosen[2].b),
        rgbToHex(chosen[3].r, chosen[3].g, chosen[3].b),
      ];
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Optimizes an uploaded artwork in the browser (resizes > 1800px or > 1.8MB)
 * so uploads stay fast & well within Vercel serverless limits, while extracting
 * its 4 dominant pigment colors and natural format.
 */
export async function prepareArtworkImage(file: File): Promise<PreparedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gagal membaca file gambar."));
      el.src = objectUrl;
    });

    const width = img.naturalWidth || 1200;
    const height = img.naturalHeight || 1200;
    const suggestedFormat = suggestFormat(width, height);
    const extractedPalette = extractFourPigments(img);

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
