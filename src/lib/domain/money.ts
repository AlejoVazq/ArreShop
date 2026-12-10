/** Montos en centavos. "$ 12.345,50" / "$ 1.000" */
export function formatARS(cents: number): string {
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const pesos = Math.floor(abs / 100);
  const dec = abs % 100;
  const int = pesos.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${neg ? "-" : ""}$ ${int}${dec ? "," + dec.toString().padStart(2, "0") : ""}`;
}

/** "12.345,50" -> 1234550. Devuelve null si no es un número. */
export function parseARS(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  if (typeof input === "number") return Number.isFinite(input) ? Math.round(input * 100) : null;
  const s = input.replace(/\$/g, "").replace(/\s/g, "").replace(/\./g, "").replace(",", ".");
  if (s === "" || !/^-?\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}

/** Para inputs: 1234550 -> "12345,50" */
export function centsToInput(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  const pesos = Math.floor(cents / 100);
  const dec = cents % 100;
  return dec ? `${pesos},${dec.toString().padStart(2, "0")}` : `${pesos}`;
}
