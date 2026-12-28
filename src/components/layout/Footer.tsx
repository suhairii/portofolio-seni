import { ArrowUp } from "@phosphor-icons/react/dist/ssr";
import { SeabedReefLayer } from "@/components/sea/SeabedReefLayer";

export function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden bg-transparent">
      {/* Dedicated 3-depth coral reef anchored strictly at the bottom seabed */}
      <SeabedReefLayer />

      <div className="relative z-10 border-t border-[#eff8f5]/16 bg-[#133b36]/55 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-[1380px] flex-col items-start justify-between gap-4 px-5 py-9 sm:flex-row sm:items-center sm:px-10">
          <p className="font-display text-xl font-medium text-[#eff8f5]">
            Portofolio
          </p>

          <div className="flex items-center gap-7 text-xs font-medium text-[#c2e3da]">
            <span>Selected Sea Works</span>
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
