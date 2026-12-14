import type { Metadata } from "next";
import {
  Anton,
  Bodoni_Moda,
  Bricolage_Grotesque,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const anton = Anton({
  variable: "--font-jeans-sans",
  subsets: ["latin"],
  weight: ["400"],
});

const bodoni = Bodoni_Moda({
  variable: "--font-jeans-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-crt-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "CUMPLE KITTIE 2026 // BOY HARSHER — JEANS EDITION",
  description:
    "Nude Club / Studio Unit 2982 — Invitación Cumple Kittie 2026. Cold wave, látex negro brillante, monitor JVC CRT, 5 michis y fiesta en Buenos Aires.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${anton.variable} ${bodoni.variable} ${bricolage.variable} ${jetbrainsMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
