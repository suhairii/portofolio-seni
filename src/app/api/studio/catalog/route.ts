import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { metric } from "@vercel/functions";
import {
  deleteBlobAssetIfManaged,
  getPortfolioCatalog,
  savePortfolioCatalog,
} from "@/lib/catalog";
import {
  isPasscodeConfigured,
  isStudioAuthenticated,
} from "@/lib/studio-auth";
import { DEFAULT_CATALOG } from "@/data/artworks";

export async function GET() {
  const catalog = await getPortfolioCatalog();
  return NextResponse.json(catalog, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PUT(request: Request) {
  const startedAt = performance.now();

  if (!isPasscodeConfigured()) {
    return NextResponse.json(
      { error: "STUDIO_PASSCODE is not configured in Vercel Environment Variables." },
      { status: 503 }
    );
  }

  const authed = await isStudioAuthenticated();
  if (!authed) {
    metric("portfolio.catalog.saved", 1, { outcome: "unauthorized" });
    return NextResponse.json(
      { error: "Studio session expired. Please sign in again." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      resetToDefaults?: boolean;
      removedImageUrls?: string[];
      site?: unknown;
      sections?: unknown;
      artworks?: unknown;
    };

    const payload = body.resetToDefaults
      ? DEFAULT_CATALOG
      : { ...body, version: 4 };
    const saved = await savePortfolioCatalog(payload);

    if (Array.isArray(body.removedImageUrls)) {
      const activeUrls = new Set(saved.artworks.map((item) => item.image));
      await Promise.all(
        body.removedImageUrls
          .filter(
            (url): url is string =>
              typeof url === "string" && !activeUrls.has(url)
          )
          .slice(0, 20)
          .map((url) => deleteBlobAssetIfManaged(url))
      );
    }

    revalidatePath("/");
    revalidatePath("/studio");

    metric("portfolio.catalog.saved", 1, {
      outcome: "success",
      action: body.resetToDefaults ? "reset" : "update",
    });
    metric("portfolio.catalog.duration_ms", performance.now() - startedAt);

    return NextResponse.json({ ok: true, catalog: saved });
  } catch (err) {
    metric("portfolio.catalog.saved", 1, { outcome: "error" });
    metric("portfolio.catalog.duration_ms", performance.now() - startedAt);
    console.error("[api/studio/catalog] Save failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to save catalog to cloud storage.",
      },
      { status: 500 }
    );
  }
}
