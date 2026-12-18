"use client";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Rotulo, useLocal } from "./rotulo";

/** Cierre de la portada: el nombre que se escribió arriba vuelve rotulado en el último vidrio. */
export function Cierre({ wa }: { wa: string | null }) {
  const { nombre } = useLocal();
  const n = nombre.trim();
  return (
    <section className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div className="vidriera-vidrio relative overflow-hidden rounded-[22px] bg-accion text-white">
        <div className="mx-auto max-w-[1440px] px-5 py-16 [container-type:inline-size] sm:px-10 sm:py-24">
          <h2 className="font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">Abrí la tienda de</h2>
          <Rotulo as="p" alVer texto={n || "Tu local"} contorno="var(--color-asfalto)" className="mt-2" style={{ fontSize: `min(8rem, ${(100 / (Math.max((n || "Tu local").length, 7) * 0.78)).toFixed(2)}cqw)` }} />
          <p className="mt-4 font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">hoy, gratis por 14 días.</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link href={n ? `/registro?tienda=${encodeURIComponent(n)}` : "/registro"} className="inline-flex h-14 items-center rounded-[10px] bg-white px-7 font-display text-[19px] italic text-texto transition-transform duration-(--t-rapido) active:scale-[0.97]">Abrir mi tienda gratis</Link>
            {wa ? <a href={wa} target="_blank" rel="noreferrer" className="inline-flex h-14 items-center gap-2 rounded-[10px] px-4 text-[18px] font-bold underline underline-offset-4 hover:bg-white/10"><MessageCircle className="h-5 w-5" /> Hablemos por WhatsApp</a> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
