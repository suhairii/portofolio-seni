import { NextResponse } from "next/server";
import { metric } from "@vercel/functions";
import {
  buildSessionCookieOptions,
  createSessionToken,
  isPasscodeConfigured,
  STUDIO_COOKIE_NAME,
  verifyPasscode,
} from "@/lib/studio-auth";

export async function POST(request: Request) {
  if (!isPasscodeConfigured()) {
    metric("portfolio.studio.auth", 1, { outcome: "unconfigured" });
    return NextResponse.json(
      {
        configured: false,
        error:
          "STUDIO_PASSCODE is not set yet in Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { passcode?: unknown };
    const passcode = typeof body.passcode === "string" ? body.passcode : "";

    if (!verifyPasscode(passcode)) {
      metric("portfolio.studio.auth", 1, { outcome: "invalid" });
      return NextResponse.json(
        { error: "Passcode tidak sesuai. Silakan coba lagi." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(STUDIO_COOKIE_NAME, token, buildSessionCookieOptions());
    metric("portfolio.studio.auth", 1, { outcome: "success" });
    return res;
  } catch {
    metric("portfolio.studio.auth", 1, { outcome: "error" });
    return NextResponse.json(
      { error: "Permintaan login tidak valid." },
      { status: 400 }
    );
  }
}
