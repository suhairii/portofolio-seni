"use client";

import { Moon, Sun } from "@phosphor-icons/react";
import { useOceanTheme } from "@/components/layout/ThemeProvider";

export function Navbar() {
  const { theme, toggleTheme } = useOceanTheme();

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-8">
      <nav
        aria-label="Primary"
        className="ocean-glass mx-auto flex h-16 max-w-[1360px] items-center justify-between rounded-full px-5 sm:px-7"
      >
        <a
          href="#top"
          className="font-display text-2xl font-medium tracking-tight text-[var(--ocean-ink)] transition-opacity hover:opacity-80"
        >
          Portofolio
        </a>

        <div className="hidden items-center gap-8 text-sm font-medium text-[var(--ocean-muted)] md:flex">
          <a
            href="#spreads"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Spreads
          </a>
          <a
            href="#folio-3d"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Folio 3D
          </a>
          <a
            href="#archive"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Archive
          </a>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "light"
              ? "Switch to Abyssal Tide dark mode"
              : "Switch to Morning Tide light mode"
          }
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--ocean-border)] bg-[var(--ocean-surface-elevated)] px-4 text-xs font-medium text-[var(--ocean-ink)] transition-colors hover:border-[var(--accent-sun)] active:scale-[0.98]"
        >
          {theme === "light" ? (
            <>
              <Moon size={16} weight="light" />
              <span className="hidden sm:inline">Abyssal</span>
            </>
          ) : (
            <>
              <Sun size={16} weight="light" />
              <span className="hidden sm:inline">Morning</span>
            </>
          )}
        </button>
      </nav>
    </header>
  );
}
