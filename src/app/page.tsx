import { cache } from "react";
import type { Metadata } from "next";
import { getPortfolioCatalog } from "@/lib/catalog";
import { getTypographyCssVars } from "@/lib/typography";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

const loadCatalog = cache(() => getPortfolioCatalog());

export async function generateMetadata(): Promise<Metadata> {
  const catalog = await loadCatalog();
  const brand = catalog.site.brandName || "Portofolio";
  const tagline = catalog.site.footerTagline || "Selected Sea Works";

  return {
    title: `${brand} | ${tagline}`,
    description: catalog.site.heroSubtitle,
    openGraph: {
      title: `${brand} | ${tagline}`,
      description: catalog.site.heroSubtitle,
      type: "website",
    },
  };
}

export default async function HomePage() {
  const catalog = await loadCatalog();

  return (
    <div style={getTypographyCssVars(catalog.site.typography)}>
      <PortfolioGallery
        site={catalog.site}
        sections={catalog.sections}
        artworks={catalog.artworks}
      />
      <Footer site={catalog.site} />
    </div>
  );
}
