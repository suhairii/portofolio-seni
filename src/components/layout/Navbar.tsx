"use client";

import { useEffect, useState } from "react";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

interface NavbarProps {
  brandName?: string;
  hasSpreads?: boolean;
  hasEdition?: boolean;
}

export function Navbar({
  brandName = "Portofolio",
  hasSpreads = true,
  hasEdition = true,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [inDeepWater, setInDeepWater] = useState(false);

  useEffect(() => {
    const sentinel = document.getElementById("nav-sentinel");
    const deepEl = document.getElementById("index");

    const navObs = sentinel
      ? new IntersectionObserver(
          ([entry]) => setScrolled(!entry.isIntersecting),
          { threshold: 0 }
        )
      : null;

    const deepObs = deepEl
      ? new IntersectionObserver(
          ([entry]) => setInDeepWater(entry.isIntersecting),
          { rootMargin: "-10% 0px -70% 0px", threshold: 0 }
        )
      : null;

    if (sentinel && navObs) navObs.observe(sentinel);
    if (deepEl && deepObs) deepObs.observe(deepEl);

    return () => {
      navObs?.disconnect();
      deepObs?.disconnect();
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        !scrolled
          ? "border-b border-transparent bg-transparent"
          : inDeepWater
          ? "border-b border-[#eff8f5]/15 bg-[#1b504a]/88 backdrop-blur-md"
          : "border-b border-[var(--sea-line)] bg-[#ddf0ea]/88 backdrop-blur-md"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 max-w-[1380px] items-center justify-between px-5 sm:h-16 sm:px-10"
      >
        <a
          href="#top"
          className={`font-display text-xl font-medium tracking-tight transition-colors duration-300 hover:opacity-75 sm:text-2xl ${
            inDeepWater ? "text-[#eff8f5]" : "text-[var(--sea-ink)]"
          }`}
        >
          {brandName}
        </a>

        <div
          className={`flex items-center gap-5 text-[12px] font-medium transition-colors duration-300 sm:gap-10 sm:text-[13px] ${
            inDeepWater ? "text-[#c4e4db]" : "text-[var(--sea-muted)]"
          }`}
        >
          {hasSpreads && (
            <a
              href="#spreads"
              className={`group relative whitespace-nowrap py-1 transition-colors ${
                inDeepWater ? "hover:text-[#ffffff]" : "hover:text-[var(--sea-ink)]"
              }`}
            >
              Spreads
              <SumiBrushUnderline color={inDeepWater ? "#f2aa5c" : "#136d5f"} />
            </a>
          )}
          {hasEdition && (
            <a
              href="#edition"
              className={`group relative whitespace-nowrap py-1 transition-colors ${
                inDeepWater ? "hover:text-[#ffffff]" : "hover:text-[var(--sea-ink)]"
              }`}
            >
              Edition
              <SumiBrushUnderline color={inDeepWater ? "#f2aa5c" : "#136d5f"} />
            </a>
          )}
          <a
            href="#index"
            className={`group relative whitespace-nowrap py-1 transition-colors ${
              inDeepWater ? "hover:text-[#ffffff]" : "hover:text-[var(--sea-ink)]"
            }`}
          >
            Archive
            <SumiBrushUnderline color={inDeepWater ? "#f2aa5c" : "#136d5f"} />
          </a>
        </div>
      </nav>
    </header>
  );
}
