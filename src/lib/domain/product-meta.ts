import type { Metadata } from "next";

type MetaProduct = { name: string; description: string | null; images: { url: string }[] };

/** Título, descripción y foto para buscadores y vistas previas (WhatsApp, redes). Un producto +18 no muestra nada propio. */
export function productMetadata(p: MetaProduct, adult: boolean, storeName: string): Metadata {
  if (adult) return { title: "Producto para mayores de 18", description: `Producto para mayores de 18 en ${storeName}.`, robots: { index: false } };
  return { title: p.name, description: p.description?.slice(0, 160), openGraph: { images: p.images[0] ? [p.images[0].url] : undefined } };
}
