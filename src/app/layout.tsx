import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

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
  title: "Portofolio | Ocean Artworks & Printed Editions",
  description:
    "Curated showcase of painterly ocean illustrations, panoramic spreads, and interactive 3D folio editions.",
  openGraph: {
    title: "Portofolio | Ocean Artworks & Printed Editions",
    description:
      "Curated showcase of painterly ocean illustrations, panoramic spreads, and interactive 3D folio editions.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#edf5f7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
