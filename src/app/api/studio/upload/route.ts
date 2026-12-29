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
      { error: "STUDIO_PASSCODE is not configured in Vercel Environment Variables." },
      { status: 503 }
    );
  }

  const authed = await isStudioAuthenticated();
  if (!authed) {
    metric("portfolio.upload.completed", 1, { outcome: "unauthorized" });
    return NextResponse.json(
      { error: "Studio session expired. Please sign in again." },
      { status: 401 }
    );
  }

  if (!isBlobStorageConfigured()) {
    return NextResponse.json(
      { error: "Vercel Blob storage is not connected to this project." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file was provided." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Supported formats are JPG, PNG, WebP, or AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Maximum file size is 4 MB after browser optimization." },
        { status: 413 }
      );
    }

    const safeStem =
      file.name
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
      { error: "Failed to upload image to Vercel Blob." },
      { status: 500 }
    );
  }
}
