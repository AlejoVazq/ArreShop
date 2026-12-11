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
  categories: { name: string; ageRestricted?: boolean }[];
  attributeFields: AttributeField[];
  specsTitle: string; // "Ficha de cuidados" | "Detalles"
  features: { ageGate: boolean };
  samples: SampleProduct[];
  bannerText: string;
  pages?: { title: string; slug: string; content: string }[];
}
