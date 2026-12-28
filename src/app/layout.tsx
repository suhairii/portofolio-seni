import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SmoothScrollProvider } from "@/components/layout/SmoothScrollProvider";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portofolio | Selected Ocean Artworks & Visual Worlds",
  description:
    "An interactive digital art exhibition presenting painterly ocean illustrations, panoramic spreads, and tactile 3D folio editions.",
  openGraph: {
    title: "Portofolio | Selected Ocean Artworks & Visual Worlds",
    description:
      "An interactive digital art exhibition presenting painterly ocean illustrations, panoramic spreads, and tactile 3D folio editions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d2e0e3" },
    { media: "(prefers-color-scheme: dark)", color: "#091b22" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[var(--accent-sun)]">
        <ThemeProvider>
          <SmoothScrollProvider>
            <div className="ocean-paper-grain" aria-hidden="true" />
            {children}
          </SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
