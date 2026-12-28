"use client";

import { useEffect, useState } from "react";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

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
          ? "border-b border-[var(--sea-line)] bg-[#f1f9f6]/90 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-[1380px] items-center justify-between px-5 sm:h-16 sm:px-10"
      >
        <a
          href="#top"
          className="font-display text-xl font-medium tracking-tight text-[var(--sea-ink)] transition-opacity hover:opacity-75 sm:text-2xl"
        >
          Portofolio
        </a>

        <div className="flex items-center gap-5 text-[12px] font-medium text-[var(--sea-muted)] sm:gap-10 sm:text-[13px]">
          <a
            href="#spreads"
            className="group relative whitespace-nowrap py-1 transition-colors hover:text-[var(--sea-ink)]"
          >
            Spreads
            <SumiBrushUnderline color="#177a6b" />
          </a>
          <a
            href="#edition"
            className="group relative whitespace-nowrap py-1 transition-colors hover:text-[var(--sea-ink)]"
          >
            Edition
            <SumiBrushUnderline color="#177a6b" />
          </a>
          <a
            href="#index"
            className="group relative whitespace-nowrap py-1 transition-colors hover:text-[var(--sea-ink)]"
          >
            Archive
            <SumiBrushUnderline color="#177a6b" />
          </a>
        </div>
      </nav>
    </header>
  );
}
