import type { Metadata } from "next";
import {
  Antonio,
  Libre_Baskerville,
  Pinyon_Script,
  Courier_Prime,
} from "next/font/google";
import "./globals.css";

// Tall condensed display font echoing "Steelfish" (Born to Die / Paradise)
const antonio = Antonio({
  variable: "--font-steelfish",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

// Classic literary serif (scraped from Lana Del Rey editorial sites)
const libreBaskerville = Libre_Baskerville({
  variable: "--font-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

// Vintage Polaroid handwritten script
const pinyonScript = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
});

// 35mm film & vinyl tracklist typewriter mono
const courierPrime = Courier_Prime({
  variable: "--font-typewriter",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "KITTIE DEL REY · Cumple 2026",
  description:
    "Edición Especial Lana Del Rey — Cumple Kittie 2026. Vinilos, 35mm, Polaroids, 5 michis y fiesta en Buenos Aires.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${antonio.variable} ${libreBaskerville.variable} ${pinyonScript.variable} ${courierPrime.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
