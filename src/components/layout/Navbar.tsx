"use client";

import { useEffect, useState } from "react";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sentinel = document.getElementById("nav-sentinel");
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "border-b border-[var(--ocean-line)] bg-[#edf5f7]/88 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-6 sm:px-10"
      >
        <a
          href="#top"
          className="font-display text-2xl font-medium tracking-tight text-[var(--ocean-ink)] transition-opacity hover:opacity-75"
        >
          Portofolio
        </a>

        <div className="flex items-center gap-7 text-[13px] font-medium text-[var(--ocean-muted)] sm:gap-10">
          <a
            href="#spreads"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Spreads
          </a>
          <a
            href="#edition"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Folio 3D
          </a>
          <a
            href="#index"
            className="whitespace-nowrap transition-colors hover:text-[var(--ocean-ink)]"
          >
            Archive
          </a>
        </div>
      </nav>
    </header>
  );
}
