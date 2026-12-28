"use client";
import { createContext, useContext, type ReactNode } from "react";

/** Si la tienda ya usa el aspecto nuevo (ver src/lib/novedades.ts). */
const Ctx = createContext(false);
export function NovedadesProvider({ value, children }: { value: boolean; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useNovedades = () => useContext(Ctx);
