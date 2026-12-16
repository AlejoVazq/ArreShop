import type { Metadata, Viewport } from "next";
import { Archivo, Alegreya, Encode_Sans, Schibsted_Grotesk } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { appUrl } from "@/lib/utils";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });
const schibsted = Schibsted_Grotesk({ variable: "--font-schibsted", subsets: ["latin"], display: "swap" });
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
    <html lang="es-AR" className={`${schibsted.variable} ${archivo.variable} ${alegreya.variable} ${encode.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
