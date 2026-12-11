export type AttributeField =
  | { key: string; label: string; type: "select"; options: string[]; filterable?: boolean; icon?: string }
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
  barcode?: string;
}

/** Un rubro: categorías, campos de ficha, muestras y funciones propias. */
export interface Vertical {
  id: string;
  name: string;
  tagline: string;
  /** Agrupan categorías (p. ej. "Vivero" y "Grow"); una sección +18 pide la edad al entrar. */
  sections?: { name: string; slug: string; description: string; ageRestricted?: boolean }[];
  categories: { name: string; ageRestricted?: boolean; section?: string }[]; // section = slug de `sections`
  attributeFields: AttributeField[];
  specsTitle: string; // "Ficha de cuidados" | "Detalles"
  features: { ageGate: boolean; adultOnly?: boolean }; // adultOnly: la tienda entera pide +18 al entrar
  samples: SampleProduct[];
  /** Combos de ejemplo: `items[].sample` es el índice en `samples` (se usa su primera variante). */
  sampleBundles?: { name: string; price: number; desc: string; cat: number; image?: string; items: { sample: number; qty: number }[] }[];
  bannerText: string;
  pages?: { title: string; slug: string; content: string }[];
}
