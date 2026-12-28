import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[var(--ocean-border)] bg-[var(--ocean-canvas)]">
      <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 px-6 py-12 sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="font-display text-2xl font-medium tracking-tight text-[var(--ocean-ink)]">
            Portofolio
          </p>
          <p className="mt-1 text-sm text-[var(--ocean-muted)]">
            Personal archive of ocean illustrations, panoramic spreads, and printed folios.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-[var(--ocean-muted)]">
          <a
            href="#top"
            className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Back to Top
            <ArrowUpRight size={15} weight="light" />
          </a>
          <a
            href="#spreads"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Spreads
          </a>
          <a
            href="#archive"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Full Archive
          </a>
        </div>
      </div>
    </footer>
  );
}
