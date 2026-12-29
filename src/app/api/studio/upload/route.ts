import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { metric } from "@vercel/functions";
import {
  isPasscodeConfigured,
  isStudioAuthenticated,
} from "@/lib/studio-auth";
import { isBlobStorageConfigured } from "@/lib/catalog";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const MAX_BYTES = 4.2 * 1024 * 1024; // Safe under Vercel 4.5MB serverless body cap

export async function POST(request: Request) {
  const startedAt = performance.now();

  if (!isPasscodeConfigured()) {
    return NextResponse.json(
      { error: "STUDIO_PASSCODE belum diatur di Vercel Environment Variables." },
      { status: 503 }
    );
  }

  const authed = await isStudioAuthenticated();
  if (!authed) {
    metric("portfolio.upload.completed", 1, { outcome: "unauthorized" });
    return NextResponse.json(
      { error: "Sesi Studio tidak aktif. Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  if (!isBlobStorageConfigured()) {
    return NextResponse.json(
      { error: "Vercel Blob belum terhubung pada project ini." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Format harus JPG, PNG, WebP, atau AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Ukuran gambar maksimal 4 MB setelah optimasi." },
        { status: 413 }
      );
    }

    const safeStem = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "artwork";

    const pathname = `artworks/${safeStem}-${Date.now()}.${ext}`;
    const blob = await put(pathname, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    });

    metric("portfolio.upload.completed", 1, { outcome: "success" });
    metric("portfolio.upload.duration_ms", performance.now() - startedAt);

    return NextResponse.json({
      ok: true,
      url: blob.url,
      pathname: blob.pathname,
    });
  } catch (err) {
    metric("portfolio.upload.completed", 1, { outcome: "error" });
    metric("portfolio.upload.duration_ms", performance.now() - startedAt);
    console.error("[api/studio/upload] Upload failed:", err);
    return NextResponse.json(
      { error: "Gagal mengunggah gambar ke Vercel Blob." },
      { status: 500 }
    );
  }
}
