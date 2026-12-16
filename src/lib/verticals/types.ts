import type { SizeChartData } from "../domain/size-chart";

export type AttributeField =
  | { key: string; label: string; type: "select"; options: string[]; filterable?: boolean; icon?: string; /** Valor que también aparece al filtrar por los de `in` (p. ej. Unisex en Hombre y en Mujer). */ matchAll?: { value: string; in: string[] } }
  | { key: string; label: string; type: "boolean"; filterable?: boolean; icon?: string }
  | { key: string; label: string; type: "text"; icon?: string };

export interface SampleProduct {
  name: string;
  price: number; // centavos
  compare?: number;
  desc: string;
  cat: number; // índice en Vertical.categories
  attributes?: Record<string, string | boolean>;
  options?: { name: string; values: string[] }[];
  image?: string;
  /** Varias fotos; `color` dice qué valor de la opción Color muestra cada una. */
  images?: { url: string; color?: string }[];
  barcode?: string;
  /** Stock por título de variante ("Negro / M"). Lo que no figura vale 10. */
  stock?: Record<string, number>;
  /** Guía de talles propia: índice en Vertical.sizeCharts. Sin esto usa la de su categoría. */
  chart?: number;
  /** Destacado en la portada. Sin este dato en ninguna muestra del rubro, se destacan las primeras 8. */
  featured?: boolean;
}

/** Un rubro: categorías, campos de ficha, muestras y funciones propias. */
export interface Vertical {
  id: string;
  name: string;
  tagline: string;
  /** Estilo con el que arrancan las tiendas del rubro (ver store-style.ts). */
  defaultStyle?: string;
  /** Agrupan categorías (p. ej. "Vivero" y "Grow"); una sección +18 pide la edad al entrar. */
  sections?: { name: string; slug: string; description: string; ageRestricted?: boolean }[];
  categories: { name: string; ageRestricted?: boolean; section?: string }[]; // section = slug de `sections`
  attributeFields: AttributeField[];
  /** Filtros por talle y color en el catálogo, sacados de las variantes. */
  variantFilters?: boolean;
  /** Guías de talles de muestra; `cats` son índices en `categories`. */
  sizeCharts?: (SizeChartData & { cats: number[] })[];
  /** Solo para demos: en la tienda de un cliente no se cargan promos ni colecciones que no pidió. */
  demo?: {
    installments?: number;
    promotions: { name: string; type: "N_FOR_M" | "N_FOR_PRICE"; buyQty: number; payQty?: number; packPrice?: number; cats: number[] }[];
    collections: { name: string; description: string; image?: string; samples: number[]; inMenu?: boolean }[];
  };
  specsTitle: string; // "Ficha de cuidados" | "Detalles"
  features: { ageGate: boolean; adultOnly?: boolean }; // adultOnly: la tienda entera pide +18 al entrar
  samples: SampleProduct[];
  /** Combos de ejemplo: `items[].sample` es el índice en `samples` (se usa su primera variante). */
  sampleBundles?: { name: string; price: number; desc: string; cat: number; image?: string; items: { sample: number; qty: number }[] }[];
  bannerText: string;
  pages?: { title: string; slug: string; content: string }[];
}
