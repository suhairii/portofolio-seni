import { NextResponse } from "next/server";
import {
  buildSessionCookieOptions,
  STUDIO_COOKIE_NAME,
} from "@/lib/studio-auth";

export async function POST() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(STUDIO_COOKIE_NAME, "", buildSessionCookieOptions(0));
  return res;
}
