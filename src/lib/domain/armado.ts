import { STORE_STYLES } from "../store-style";

/** Lo que alguien eligió en la portada (nombre, rubro, color y estilo), para que el alta arranque con eso puesto. */
export interface Armado { tienda: string; rubro: string; color: string; estilo: string }

type Entrada = Record<string, string | string[] | undefined>;
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

/** Lee los datos de la dirección. Lo que no sirve vuelve vacío: cualquiera puede escribir ahí. */
export function leerArmado(sp: Entrada, rubros: string[]): Armado {
  const rubro = uno(sp.rubro);
  const color = uno(sp.color);
  const estilo = uno(sp.estilo);
  return {
    tienda: uno(sp.tienda).slice(0, 80),
    rubro: rubros.includes(rubro) ? rubro : "",
    color: /^#[0-9a-f]{6}$/i.test(color) ? color : "",
    estilo: (STORE_STYLES as readonly string[]).includes(estilo) ? estilo : "",
  };
}

/** "?tienda=…&rubro=…&color=…&estilo=…", o "" si no hay nada elegido. */
export function armadoQuery(a: Armado): string {
  const q = new URLSearchParams(Object.entries(a).filter(([, v]) => v)).toString();
  return q ? `?${q}` : "";
}
