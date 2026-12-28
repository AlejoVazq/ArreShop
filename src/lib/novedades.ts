/** Tiendas que siguen con el aspecto anterior hasta que su dueño vea el nuevo y lo apruebe. */
const EN_ESPERA = new Set(["rollup"]);

export const conNovedades = (slug: string) => !EN_ESPERA.has(slug);
