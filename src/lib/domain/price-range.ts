import { parseARS } from "./money";

/** Filtro de precio del catálogo. Acepta "10.000" o "10000"; si vienen al revés, los da vuelta. En centavos. */
export function priceRange(desde: string | undefined, hasta: string | undefined): { min?: number; max?: number } {
  const n = (v: string | undefined) => {
    const c = parseARS(v?.slice(0, 15));
    return c !== null && c > 0 && c <= 2_000_000_000 ? c : undefined;
  };
  const a = n(desde), b = n(hasta);
  return a && b && a > b ? { min: b, max: a } : { min: a, max: b };
}
