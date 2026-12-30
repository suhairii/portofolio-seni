"use client";

import { useEffect, useState } from "react";
import { SumiBrushUnderline } from "@/components/ui/SumiBrushUnderline";

export interface NavItem {
  id: string;
  label: string;
}

interface NavbarProps {
  brandName?: string;
  navItems?: NavItem[];
}

export function Navbar({
  brandName = "Portofolio",
  navItems = [],
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [inDeepWater, setInDeepWater] = useState(false);

  const navIdsKey = navItems.map((i) => i.id).join("|");

  useEffect(() => {
    const sentinel = document.getElementById("nav-sentinel");
    const deepSections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-ocean-tone="deep"]')
    );

    const navObs = sentinel
      ? new IntersectionObserver(
          ([entry]) => setScrolled(!entry.isIntersecting),
          { threshold: 0 }
        )
      : null;

    const visibleDeep = new Set<Element>();
    const deepObs =
      deepSections.length > 0
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  visibleDeep.add(entry.target);
                } else {
                  visibleDeep.delete(entry.target);
                }
              }
              setInDeepWater(visibleDeep.size > 0);
            },
            { rootMargin: "-10% 0px -70% 0px", threshold: 0 }
          )
        : null;

    if (sentinel && navObs) navObs.observe(sentinel);
    if (deepObs) {
      deepSections.forEach((el) => deepObs.observe(el));
    }

    return () => {
      navObs?.disconnect();
      deepObs?.disconnect();
    };
  }, [navIdsKey]);

  const cappedItems = navItems.slice(0, 6);

  const useLightText = scrolled || inDeepWater;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        !scrolled
          ? "border-b border-transparent bg-transparent"
          : inDeepWater
          ? "border-b border-[#eef7fc]/15 bg-[#082c46]/88 backdrop-blur-md"
          : "border-b border-[#eef7fc]/16 bg-[#0b4264]/86 backdrop-blur-md"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex min-h-16 max-w-[1380px] items-center justify-between gap-4 px-5 py-2.5 sm:min-h-[4.5rem] sm:px-10"
      >
        <a
          href="#top"
          className={`typo-nav-brand shrink-0 whitespace-nowrap font-display font-medium tracking-tight transition-colors duration-300 hover:opacity-75 ${
            useLightText
              ? "text-[#eff8fd]"
              : "text-[#0c2944] drop-shadow-[0_1px_10px_rgba(255,255,255,0.45)]"
          }`}
        >
          {brandName}
        </a>

        <div
          className={`typo-nav-link no-scrollbar flex items-center gap-5 overflow-x-auto font-medium transition-colors duration-300 sm:gap-8 ${
            useLightText
              ? "text-[#c8e6f5]"
              : "text-[#143752] drop-shadow-[0_1px_8px_rgba(255,255,255,0.4)]"
          }`}
        >
          {cappedItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`group relative shrink-0 whitespace-nowrap py-1 transition-colors ${
                useLightText
                  ? "hover:text-[#ffffff]"
                  : "hover:text-[#082036]"
              }`}
            >
              {item.label}
              <SumiBrushUnderline
                color={useLightText ? "#f2aa5c" : "#1c7c92"}
              />
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
