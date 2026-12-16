/** Lo que alguien eligió en la portada (nombre, rubro y color), para que el alta arranque con eso puesto. */
export interface Armado { tienda: string; rubro: string; color: string }

type Entrada = Record<string, string | string[] | undefined>;
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

/** Lee los datos de la dirección. Lo que no sirve vuelve vacío: cualquiera puede escribir ahí. */
export function leerArmado(sp: Entrada, rubros: string[]): Armado {
  const rubro = uno(sp.rubro);
  const color = uno(sp.color);
  return {
    tienda: uno(sp.tienda).slice(0, 80),
    rubro: rubros.includes(rubro) ? rubro : "",
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : "",
  };
}

/** "?tienda=…&rubro=…&color=…", o "" si no hay nada elegido. */
export function armadoQuery(a: Armado): string {
  const q = new URLSearchParams(Object.entries(a).filter(([, v]) => v)).toString();
  return q ? `?${q}` : "";
}
