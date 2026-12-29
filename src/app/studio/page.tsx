import type { Metadata } from "next";
import {
  isPasscodeConfigured,
  isStudioAuthenticated,
} from "@/lib/studio-auth";
import {
  getPortfolioCatalog,
  isBlobStorageConfigured,
} from "@/lib/catalog";
import { StudioDashboard } from "@/components/studio/StudioDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio | Portofolio",
  robots: { index: false, follow: false },
};

export default async function StudioPage() {
  const configured = isPasscodeConfigured();
  const storageReady = isBlobStorageConfigured();
  const authenticated = configured ? await isStudioAuthenticated() : false;
  const catalog = authenticated ? await getPortfolioCatalog() : null;

  return (
    <StudioDashboard
      initialConfigured={configured}
      initialStorageReady={storageReady}
      initialAuthenticated={authenticated}
      initialCatalog={catalog}
    />
  );
}
