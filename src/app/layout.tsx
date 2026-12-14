import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL =
  "https://cumplekittie-boyharsher-691507562206.us-central1.run.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Cumple de Anabella 2026 · Kittie 🐾",
  description:
    "19 de Diciembre · 22:00 hs · Av. Santa Fe 2982, 5° I. Menos palabras, más fiesta: Boy Harsher, Depeche Mode, visuales, comida vegana y 5 michis anfitriones.",
  keywords: [
    "Cumple Anabella",
    "Kittie 2026",
    "Invitación",
    "Fiesta",
    "Palermo",
    "Boy Harsher",
    "Depeche Mode",
  ],
  authors: [{ name: "Anabella (Kittie)" }],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Cumple de Anabella 2026 · Kittie 🐾",
    description:
      "19 de Diciembre · 22:00 hs · Av. Santa Fe 2982, 5° I. Menos palabras, más fiesta: música para bailar, visuales, comida vegana y 5 michis en la isla.",
    url: SITE_URL,
    siteName: "Cumple Kittie 2026",
    locale: "es_AR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cumple de Anabella 2026 · Kittie 🐾",
    description:
      "19 de Diciembre · 22:00 hs · Av. Santa Fe 2982, 5° I. Menos palabras, más fiesta 🐾✨",
  },
};

export const viewport: Viewport = {
  themeColor: "#2b1b2e",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Jost:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap"
        />
      </head>
      <body className="antialiased bg-[#2b1b2e] text-[#fff3eb]">{children}</body>
    </html>
  );
}
