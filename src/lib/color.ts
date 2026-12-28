/** Devuelve blanco o casi negro según qué contraste mejor con el color de fondo (WCAG). */
export function contrastText(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#ffffff";
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  const cWhite = 1.05 / (L + 0.05);
  const cDark = (L + 0.05) / 0.0617; // #1e1b16 aprox L=0.0117
  return cWhite >= cDark ? "#ffffff" : "#1e1b16";
}

/** Colores sugeridos para la marca de un comercio. */
export const COLORES_MARCA = ["#1F6F5C", "#1D3B8F", "#B23A48", "#C2571A", "#7A4E2D", "#5B3E8C", "#0F766E", "#1E1B16"];
