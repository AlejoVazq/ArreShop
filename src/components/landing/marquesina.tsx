import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Carrusel infinito: dos copias iguales que corren media vuelta y empiezan de nuevo sin corte.
 * La segunda copia no la leen los lectores de pantalla. Con "reducir movimiento" queda quieta.
 */
export function Marquesina({ children, segundos = 40, alReves = false, className, label }: {
  children: ReactNode; segundos?: number; alReves?: boolean; className?: string; label?: string;
}) {
  return (
    <div className={cn("overflow-hidden", className)} role={label ? "region" : undefined} aria-label={label}>
      <div className={cn("marquesina", alReves && "marquesina-reves")} style={{ ["--dur" as string]: `${segundos}s` }}>
        <ul className="flex shrink-0 items-center">{children}</ul>
        <ul className="flex shrink-0 items-center" aria-hidden>{children}</ul>
      </div>
    </div>
  );
}
