/** Provincias con su letra oficial (ISO 3166-2:AR), la misma que usa Correo Argentino. */
export const PROVINCES: Record<string, string> = {
  B: "Buenos Aires", C: "Ciudad de Buenos Aires", K: "Catamarca", H: "Chaco", U: "Chubut", X: "Córdoba", W: "Corrientes", E: "Entre Ríos",
  P: "Formosa", Y: "Jujuy", L: "La Pampa", F: "La Rioja", M: "Mendoza", N: "Misiones", Q: "Neuquén", R: "Río Negro", A: "Salta", J: "San Juan",
  D: "San Luis", Z: "Santa Cruz", S: "Santa Fe", G: "Santiago del Estero", V: "Tierra del Fuego", T: "Tucumán",
};

/** "B2740ABC", "b 2740" y "2740" son el mismo código postal: "2740". null si no es uno. */
export function postalCode(raw: string | null | undefined): string | null {
  const m = /^[A-Z]?(\d{4})([A-Z]{3})?$/.exec((raw ?? "").toUpperCase().replace(/\s/g, ""));
  return m ? m[1] : null;
}

/** "San Martín 123, Arrecifes (2740), Buenos Aires" */
export function fullAddress(o: { shippingAddress: string | null; shippingCity: string | null; shippingPostalCode?: string | null; shippingProvince?: string | null }): string {
  const city = [o.shippingCity, o.shippingPostalCode ? `(${o.shippingPostalCode})` : null].filter(Boolean).join(" ");
  return [o.shippingAddress, city, o.shippingProvince ? PROVINCES[o.shippingProvince] : null].filter(Boolean).join(", ");
}
