/** Bloques de la portada de una tienda. El comercio los ordena y apaga; lo que no guardó usa el orden de su estilo. */
export const HOME_BLOCKS = {
  beneficios: "Envíos, retiro y descuentos",
  promos: "Promos y colecciones",
  secciones: "Secciones",
  ofertas: "Ofertas",
  combos: "Combos",
  categorias: "Categorías",
  destacados: "Destacados",
  nuevos: "Lo último que entró",
  marca: "Sobre la tienda",
  visita: "Dónde está el local",
} as const;
export type HomeBlockId = keyof typeof HOME_BLOCKS;
export interface HomeBlock { id: HomeBlockId; on: boolean }

const ORDEN: Record<"comun" | "urbana", HomeBlockId[]> = {
  comun: ["beneficios", "promos", "secciones", "ofertas", "combos", "categorias", "destacados", "nuevos", "visita"],
  urbana: ["beneficios", "nuevos", "promos", "categorias", "ofertas", "combos", "destacados", "marca", "visita"],
};

/** Orden completo para un estilo: lo guardado primero y, al final, los bloques que falten. Ignora repetidos y desconocidos. */
export function homeBlocks(saved: unknown, style: string): HomeBlock[] {
  const base = ORDEN[style === "urbana" ? "urbana" : "comun"];
  const out: HomeBlock[] = [];
  for (const b of Array.isArray(saved) ? saved : []) {
    const id = (b as HomeBlock | null)?.id;
    if (base.includes(id as HomeBlockId) && !out.some((x) => x.id === id)) out.push({ id: id as HomeBlockId, on: (b as HomeBlock).on !== false });
  }
  for (const id of base) if (!out.some((x) => x.id === id)) out.push({ id, on: true });
  return out;
}
