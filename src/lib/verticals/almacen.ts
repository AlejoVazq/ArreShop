import type { Vertical } from "./types";

export const almacen: Vertical = {
  id: "almacen",
  name: "Almacén y dietética",
  tagline: "Almacén, dietética y kiosco",
  categories: [{ name: "Frutos secos" }, { name: "Harinas" }, { name: "Infusiones" }],
  attributeFields: [],
  specsTitle: "Detalles",
  features: { ageGate: false },
  bannerText: "Pedí online y retiralo o te lo llevamos en el día.",
  samples: [
    { cat: 0, name: "Mix de frutos secos x 500 g", price: 690000, desc: "Nueces, almendras, castañas y pasas." },
    { cat: 1, name: "Harina integral orgánica x 1 kg", price: 250000, desc: "Molienda a piedra." },
    { cat: 2, name: "Yerba mate barbacuá x 500 g", price: 520000, desc: "Secado a leña, sabor intenso." }
  ],
};
