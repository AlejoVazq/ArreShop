import type { Vertical } from "./types";

export const general: Vertical = {
  id: "general",
  name: "Otro rubro",
  tagline: "Cualquier comercio del barrio",
  categories: [{ name: "Destacados" }, { name: "Novedades" }],
  attributeFields: [],
  specsTitle: "Detalles",
  features: { ageGate: false },
  bannerText: "Comprá online y retirá en el local o recibilo en tu casa.",
  samples: [
    { cat: 0, name: "Producto de ejemplo", price: 1000000, desc: "Editá este producto o borralo. Es solo para que veas cómo queda tu tienda." },
    { cat: 1, name: "Otro producto de ejemplo", price: 1550000, compare: 1800000, desc: "Podés cargar fotos, variantes y stock." }
  ],
};
