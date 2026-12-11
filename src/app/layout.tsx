import type { Metadata, Viewport } from "next";
import { Archivo, Alegreya, Encode_Sans } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const alegreya = Alegreya({ variable: "--font-alegreya", subsets: ["latin"], display: "swap" });
const encode = Encode_Sans({ variable: "--font-encode", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — Tu tienda online sin comisiones`, template: `%s · ${BRAND.name}` },
  description: BRAND.tagline,
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FAFBF8" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={`${archivo.variable} ${alegreya.variable} ${encode.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
