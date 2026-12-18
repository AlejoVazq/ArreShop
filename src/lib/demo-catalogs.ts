import { getVertical } from "./verticals";
import type { SampleProduct, Vertical } from "./verticals/types";

/** Demo pública de ropa. */
export const ROPA_DEMO_SLUG = "ropa-de-muestra";

const F = "/fotos/ropa/";
const pics = (base: string, ...colors: string[]) => colors.map((c) => ({ url: `${F}${base}-${c.toLowerCase()}.jpg?v=2`, color: c }));

/** SIESTA: marca inventada. Nombre neutro → lo que cambia en la demo (los demás productos quedan como están). */
const SIESTA: Record<string, Pick<SampleProduct, "name" | "desc" | "images">> = {
  "Remera oversize": { name: "Remera Tres de la tarde", desc: "La hora en que no queda nadie en la calle.\nAlgodón pesado, hombro caído y estampa al frente.", images: pics("remera-tres-de-la-tarde", "Negro", "Crudo") },
  "Remera lavada": { name: "Remera No molestar", desc: "Para dejar en claro el horario.\nAlgodón pesado con lavado suave: no achica.", images: pics("remera-no-molestar", "Blanco", "Negro") },
  "Remera recta": { name: "Remera Vereda", desc: "Baldosas, reposera y mate.\nAlgodón liviano, corte recto.", images: pics("remera-vereda", "Crudo") },
  "Remera manga ancha": { name: "Remera Perro suelto", desc: "No muerde, duerme.\nAlgodón pesado con manga hasta el codo.", images: pics("remera-perro-suelto", "Negro") },
  "Remera boxy": { name: "Remera Persiana baja", desc: "Cerrado hasta las 17.\nAlgodón pesado, cuello ancho y corte cuadrado.", images: pics("remera-persiana-baja", "Blanco", "Negro") },
  "Remera básica oversize": { name: "Remera Básica Siesta", desc: "Lisa, con el nombre chiquito en el pecho. La que se usa todos los días.\nAlgodón 24/1 peinado, hombro caído.", images: pics("remera-basica", "Negro", "Blanco", "Crudo") },
  "Musculosa básica": { name: "Musculosa Básica Siesta", desc: "Para cuando ni el ventilador alcanza.\nAlgodón peinado, sisa amplia.", images: pics("musculosa-basica", "Blanco", "Negro") },
  "Buzo con capucha": { name: "Hoodie Hora muerta", desc: "De 13 a 17 no existís para nadie.\nFrisa pesada, capucha doble y bolsillo canguro.", images: ["Negro", "Gris"].flatMap((c) => [...pics("hoodie-hora-muerta", c), { url: `${F}hoodie-hora-muerta-${c.toLowerCase()}-puesto.jpg?v=2`, color: c }]) },
  "Buzo cuello redondo": { name: "Buzo Domingo", desc: "Se usa de lunes a lunes.\nFrisa pesada con puños y cintura en rib.", images: pics("buzo-domingo", "Crudo", "Gris") },
};

/** Fotos de campaña de SIESTA (portada): ancha para pantallas grandes y vertical para el celular. */
export const ROPA_DEMO_BANNER = { bannerUrl: F + "siesta-campana.jpg?v=2", bannerMobileUrl: F + "siesta-campana-movil.jpg?v=2" };

/** Catálogo propio de una demo pública, o null si usa el de su rubro. Sirve para que "Restablecer" no le borre la identidad. */
export function demoCatalog(slug: string): Vertical | null {
  if (slug !== ROPA_DEMO_SLUG) return null;
  const v = getVertical("indumentaria");
  return {
    ...v,
    samples: v.samples.map((s) => ({ ...s, ...SIESTA[s.name] })),
    demo: v.demo && {
      ...v.demo,
      collections: v.demo.collections.map((c) => ({ ...c, name: "Drop 01: Hora de la siesta", description: "De una a cinco no atiende nadie. Cinco estampas y dos abrigos para la única hora en que el barrio es tuyo.", image: F + "drop-01.jpg?v=2" })),
    },
  };
}
