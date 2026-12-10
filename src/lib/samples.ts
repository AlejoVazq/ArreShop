/** Productos de ejemplo por rubro, para que la tienda no arranque vacía. */
type Sample = { name: string; price: number; compare?: number; desc: string; options?: { name: string; values: string[] }[] };

export const STORE_CATEGORIES = [
  "Indumentaria", "Almacén y dietética", "Panadería y pastelería", "Regalería y deco", "Ferretería", "Librería", "Belleza", "Mascotas", "Otro",
] as const;

const S: Record<string, { cats: string[]; items: (Sample & { cat: number })[] }> = {
  Indumentaria: {
    cats: ["Remeras", "Buzos", "Accesorios"],
    items: [
      { cat: 0, name: "Remera básica algodón peinado", price: 1890000, desc: "Algodón peinado 24/1, corte recto. Lavar del revés.", options: [{ name: "Talle", values: ["S", "M", "L", "XL"] }, { name: "Color", values: ["Blanco", "Negro"] }] },
      { cat: 1, name: "Buzo frisa con capucha", price: 4290000, compare: 4990000, desc: "Frisa invisible, bolsillo canguro.", options: [{ name: "Talle", values: ["S", "M", "L"] }] },
      { cat: 2, name: "Gorra de gabardina", price: 1290000, desc: "Regulable, visera curva." },
    ],
  },
  "Almacén y dietética": {
    cats: ["Frutos secos", "Harinas", "Infusiones"],
    items: [
      { cat: 0, name: "Mix de frutos secos x 500 g", price: 690000, desc: "Nueces, almendras, castañas y pasas." },
      { cat: 1, name: "Harina integral orgánica x 1 kg", price: 250000, desc: "Molienda a piedra." },
      { cat: 2, name: "Yerba mate barbacuá x 500 g", price: 520000, desc: "Secado a leña, sabor intenso." },
    ],
  },
  "Panadería y pastelería": {
    cats: ["Panes", "Facturas", "Tortas"],
    items: [
      { cat: 0, name: "Pan de masa madre", price: 450000, desc: "Fermentación lenta de 24 h." },
      { cat: 1, name: "Docena de medialunas de manteca", price: 720000, desc: "Recién horneadas cada mañana." },
      { cat: 2, name: "Torta rogel", price: 2490000, desc: "Para 10 porciones. Pedila con 24 h de anticipación." },
    ],
  },
};

const generic = {
  cats: ["Destacados", "Novedades"],
  items: [
    { cat: 0, name: "Producto de ejemplo", price: 1000000, desc: "Editá este producto o borralo. Es solo para que veas cómo queda tu tienda." },
    { cat: 1, name: "Otro producto de ejemplo", price: 1550000, compare: 1800000, desc: "Podés cargar fotos, variantes y stock." },
  ] as (Sample & { cat: number })[],
};

export function samplesFor(category: string | null) {
  return (category && S[category]) || generic;
}
