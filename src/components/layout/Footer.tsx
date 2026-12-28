import { ArrowUp } from "@phosphor-icons/react/dist/ssr";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[var(--sea-line)] bg-[#9fd1c3]/75 pt-6">
      <div className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-4 px-6 py-10 sm:flex-row sm:items-center sm:px-10">
        <p className="font-display text-xl font-medium text-[var(--sea-ink)]">
          Portofolio
        </p>

        <div className="flex items-center gap-8 text-xs font-medium text-[var(--sea-ink)]/80">
          <span>Selected Sea Works</span>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-[var(--sea-ink)] transition-opacity hover:opacity-70"
          >
            <span>Top</span>
            <ArrowUp size={13} weight="light" />
          </a>
        </div>
      </div>
    </footer>
  );
}
