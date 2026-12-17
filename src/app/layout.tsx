import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UGC Studio — Nordiska brands × världsklass creators",
  description:
    "Coach-ledd matchning mellan nordiska brands och creators. UGC-kontrakt, portfolio och synlighet världen över.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
