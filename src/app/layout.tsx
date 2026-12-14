import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cumple de Anabella 2026 · Kittie Edition",
  description:
    "Invitación al cumpleaños de Anabella (Kittie) 2026. Estética Boy Harsher, látex, cold wave, proyector, 5 michis y fiesta el 20 de diciembre.",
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
          href="https://fonts.googleapis.com/css2?family=Anton&family=Bodoni+Moda:opsz,wght@6..96,400;6..96,600;6..96,700&family=Bricolage+Grotesque:wght@400;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
