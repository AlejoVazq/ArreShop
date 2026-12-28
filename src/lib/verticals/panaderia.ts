import type { Vertical } from "./types";

export const panaderia: Vertical = {
  id: "panaderia",
  name: "Panadería y pastelería",
  tagline: "Panes, facturas y tortas",
  categories: [{ name: "Panes" }, { name: "Facturas" }, { name: "Tortas" }],
  attributeFields: [],
  specsTitle: "Detalles",
  features: { ageGate: false },
  bannerText: "Encargá online y pasá a buscarlo recién hecho.",
  samples: [
    { cat: 0, name: "Pan de masa madre", price: 450000, desc: "Fermentación lenta de 24 h.", image: "/fotos/almacen/pan-masa-madre.jpg" },
    { cat: 1, name: "Docena de medialunas de manteca", price: 720000, desc: "Recién horneadas cada mañana.", image: "/fotos/almacen/medialunas.jpg" },
    { cat: 2, name: "Torta de chocolate y crema", price: 2490000, desc: "Para 10 porciones. Pedila con 24 h de anticipación.", image: "/fotos/almacen/torta.jpg" }
  ],
};
