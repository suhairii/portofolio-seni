import { NextResponse } from "next/server";
import {
  isPasscodeConfigured,
  isStudioAuthenticated,
} from "@/lib/studio-auth";
import { isBlobStorageConfigured } from "@/lib/catalog";

export async function GET() {
  const configured = isPasscodeConfigured();
  const storageReady = isBlobStorageConfigured();
  const authenticated = configured ? await isStudioAuthenticated() : false;

  return NextResponse.json(
    { configured, storageReady, authenticated },
    { headers: { "Cache-Control": "no-store" } }
  );
}
