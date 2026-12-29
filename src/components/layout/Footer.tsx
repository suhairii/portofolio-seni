import Link from "next/link";
import {
  ArrowUp,
  SlidersHorizontal,
  InstagramLogo,
  EnvelopeSimple,
} from "@phosphor-icons/react/dist/ssr";
import type { SiteSettings } from "@/data/artworks";
import { SeabedReefLayer } from "@/components/sea/SeabedReefLayer";

interface FooterProps {
  site: SiteSettings;
}

export function Footer({ site }: FooterProps) {
  return (
    <footer className="relative z-10 overflow-x-clip overflow-y-visible bg-transparent">
      {site.showSeabedReef !== false && <SeabedReefLayer />}

      <div className="relative z-10 border-t border-[#eff8f5]/16 bg-[#133b36]/55 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-4 px-5 py-9 sm:flex-row sm:items-center sm:px-10">
          <p className="typo-footer-brand font-display font-medium text-[#eff8f5]">
            {site.brandName}
          </p>

          <div className="typo-footer-link flex flex-wrap items-center gap-6 font-medium text-[#c2e3da] sm:gap-7">
            <span>{site.footerTagline}</span>
            {site.instagramUrl && (
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#a9d8cc] transition-colors hover:text-[#eff8f5]"
              >
                <InstagramLogo size={14} weight="light" />
                <span>Instagram</span>
              </a>
            )}
            {site.contactEmail && (
              <a
                href={`mailto:${site.contactEmail}`}
                className="inline-flex items-center gap-1.5 text-[#a9d8cc] transition-colors hover:text-[#eff8f5]"
              >
                <EnvelopeSimple size={14} weight="light" />
                <span>Email</span>
              </a>
            )}
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 text-[#a9d8cc] transition-colors hover:text-[#eff8f5]"
            >
              <SlidersHorizontal size={13} weight="light" />
              <span>Studio</span>
            </Link>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 text-[#eff8f5] transition-opacity hover:opacity-75"
            >
              <span>Return to Surface</span>
              <ArrowUp size={13} weight="light" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
