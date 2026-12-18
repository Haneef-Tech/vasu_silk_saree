import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Cormorant_Garamond, Bebas_Neue } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const bebas = Bebas_Neue({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Vasu Kanchipattu Sarees · Pure Kanchipuram Silk & Zari",
  description:
    "Vasu Kanchipattu Sarees brings the temple looms of Kanchipuram home: Kanjivaram silk in heritage colours, bordered in real zari and finished by hand.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${cormorant.variable} ${bebas.variable} scroll-smooth`}
    >
      <body className="bg-white text-[#1a1315] antialiased selection:bg-[#6b162b] selection:text-white">
        {children}
      </body>
    </html>
  );
}
