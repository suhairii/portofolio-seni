import crypto from "crypto";
import { cookies } from "next/headers";

export const STUDIO_COOKIE_NAME = "portofolio_studio_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function isPasscodeConfigured(): boolean {
  return Boolean(process.env.STUDIO_PASSCODE?.trim());
}

function getSigningSecret(): string {
  const custom = process.env.STUDIO_SESSION_SECRET?.trim();
  if (custom) return custom;
  const pass = process.env.STUDIO_PASSCODE?.trim() ?? "";
  return crypto
    .createHash("sha256")
    .update(`portofolio-studio-session-v1:${pass}`)
    .digest("hex");
}

export function verifyPasscode(candidate: string): boolean {
  const configured = process.env.STUDIO_PASSCODE?.trim();
  if (!configured || !candidate) return false;

  const hashA = crypto.createHash("sha256").update(candidate).digest();
  const hashB = crypto.createHash("sha256").update(configured).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function createSessionToken(): string {
  const payload = {
    role: "studio-owner",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(8).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || !isPasscodeConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const sigBufA = Buffer.from(providedSig);
  const sigBufB = Buffer.from(expectedSig);
  if (sigBufA.length !== sigBufB.length) return false;
  if (!crypto.timingSafeEqual(sigBufA, sigBufB)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { exp?: number };
    if (typeof parsed.exp !== "number") return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function isStudioAuthenticated(): Promise<boolean> {
  if (!isPasscodeConfigured()) return false;
  const jar = await cookies();
  const token = jar.get(STUDIO_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function buildSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}
