import { z } from "zod";
import type { Vertical } from "./types";
import { general } from "./general";
import { indumentaria } from "./indumentaria";
import { almacen } from "./almacen";
import { panaderia } from "./panaderia";
import { viveroGrowshop } from "./vivero-growshop";

export type { AttributeField, SampleProduct, Vertical } from "./types";

const ALL: Vertical[] = [viveroGrowshop, indumentaria, almacen, panaderia, general];
const BY_ID = new Map(ALL.map((v) => [v.id, v]));

/** Rubro por id; uno desconocido (o tiendas de antes de P2, con null) usa "general". */
export function getVertical(id: string | null | undefined): Vertical {
  return (id && BY_ID.get(id)) || general;
}

/** Para elegir en el alta de tienda: "general" va último ("Otro rubro"). */
export function listVerticals(): Vertical[] {
  return ALL;
}

/** Esquema de la ficha del rubro: solo claves conocidas, select dentro de opciones. */
export function attributesSchema(v: Vertical): z.ZodType<Record<string, string | boolean>> {
  const shape: Record<string, z.ZodType<string | boolean>> = {};
  for (const f of v.attributeFields) {
    shape[f.key] = f.type === "select" ? z.enum(f.options as [string, ...string[]], { error: `Elegí una opción válida para "${f.label}"` })
      : f.type === "boolean" ? z.boolean()
      : z.string().trim().max(120, `"${f.label}" puede tener hasta 120 caracteres`);
  }
  return z.object(shape).partial().strict() as unknown as z.ZodType<Record<string, string | boolean>>;
}
