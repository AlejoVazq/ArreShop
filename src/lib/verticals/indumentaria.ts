import type { Vertical } from "./types";

export const indumentaria: Vertical = {
  id: "indumentaria",
  name: "Indumentaria",
  tagline: "Ropa, calzado y accesorios",
  categories: [{ name: "Remeras" }, { name: "Buzos" }, { name: "Accesorios" }],
  attributeFields: [],
  specsTitle: "Detalles",
  features: { ageGate: false },
  bannerText: "Nueva temporada. Comprá online y retiralo en el local.",
  samples: [
    { cat: 0, name: "Remera básica algodón peinado", price: 1890000, desc: "Algodón peinado 24/1, corte recto. Lavar del revés.", options: [{ name: "Talle", values: ["S", "M", "L", "XL"] }, { name: "Color", values: ["Blanco", "Negro"] }] },
    { cat: 1, name: "Buzo frisa con capucha", price: 4290000, compare: 4990000, desc: "Frisa invisible, bolsillo canguro.", options: [{ name: "Talle", values: ["S", "M", "L"] }] },
    { cat: 2, name: "Gorra de gabardina", price: 1290000, desc: "Regulable, visera curva." }
  ],
};
