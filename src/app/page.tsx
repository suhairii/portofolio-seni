import { ARTWORKS } from "@/data/artworks";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { Footer } from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <>
      <PortfolioGallery artworks={ARTWORKS} />
      <Footer />
    </>
  );
}
