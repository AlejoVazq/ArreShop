import type { Metadata, Viewport } from "next";
import { Archivo, Alegreya, Encode_Sans, Hanken_Grotesk, Saira } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { appUrl } from "@/lib/utils";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
// Plataforma: Saira (ancho variable, itálica) para el rotulado y Hanken Grotesk para leer
const saira = Saira({ variable: "--font-saira", subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], display: "swap" });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });
const alegreya = Alegreya({ variable: "--font-alegreya", subsets: ["latin"], display: "swap" });
const encode = Encode_Sans({ variable: "--font-encode", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — Tu tienda online sin comisiones`, template: `%s · ${BRAND.name}` },
  description: BRAND.tagline,
  metadataBase: new URL(appUrl()),
  openGraph: { siteName: BRAND.name, locale: "es_AR", type: "website" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FFFFFF" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={`${saira.variable} ${hanken.variable} ${archivo.variable} ${alegreya.variable} ${encode.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
