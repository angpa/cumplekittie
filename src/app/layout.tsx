import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cumple de Anabella 2026 · Kittie",
  description:
    "20 de Diciembre · 22:30 hs · Cumpleaños de Anabella (Kittie) 2026.",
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
