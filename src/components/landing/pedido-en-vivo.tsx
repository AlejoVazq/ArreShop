"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const PASOS = [
  { titulo: "Entró un pedido", estado: "Espera el pago", tono: "bg-warn-soft text-warn", boton: "Confirmar el pago", aviso: "Marta transfirió con el código K7QM-4XPA. Lo buscás en tu cuenta y confirmás." },
  { titulo: "Hay 1 pedido para preparar", estado: "Pagado", tono: "bg-ok-soft text-ok", boton: "Ya lo preparé", aviso: "El stock se descontó solo: de este talle quedan 2." },
  { titulo: "Estás al día", estado: "Listo para retirar", tono: "bg-texto text-white", boton: "Ver de nuevo", aviso: "Le avisamos a Marta por mail que ya puede pasar." },
] as const;

/** El panel, funcionando: avanza solo una vez al aparecer en pantalla y después lo maneja quien mira. */
export function PedidoEnVivo() {
  const [paso, setPaso] = useState(0);
  const [solo, setSolo] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const tocado = useRef(false);

  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      if (!tocado.current) setSolo(true);
    }, { threshold: 0.6 });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  useEffect(() => {
    if (!solo || paso >= PASOS.length - 1) return;
    const t = setTimeout(() => setPaso((p) => p + 1), 2600);
    return () => clearTimeout(t);
  }, [solo, paso]);

  const p = PASOS[paso];
  return (
    <div ref={ref} className="rounded-[14px] bg-white p-5 text-texto sm:p-6">
      <div aria-live={solo ? "off" : "polite"}>
        <p key={`t${paso}`} className="entra min-h-[2em] font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-none">{p.titulo}</p>
        <div className="mt-5 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/fotos/ropa/remera-tres-de-la-tarde-crudo.jpg" alt="" loading="lazy" className="h-16 w-16 rounded-lg object-cover" />
          <p className="min-w-0 flex-1 text-[16px]"><b className="block">Marta G.</b>Talle M, retira mañana</p>
          <b className="text-[17px]">$ 48.000</b>
        </div>
        <p className="mt-4"><span key={`e${paso}`} className={cn("entra inline-block rounded-md px-2.5 py-1 text-[14px] font-bold", p.tono)}>{p.estado}</span></p>
        <p key={`a${paso}`} className="entra mt-3 min-h-[4.5em] text-[16px] leading-normal text-texto-2">{p.aviso}</p>
      </div>
      <button type="button" onClick={() => { tocado.current = true; setSolo(false); setPaso((paso + 1) % PASOS.length); }} className={cn("mt-2 h-12 w-full rounded-[10px] text-[16px] font-bold transition-transform duration-(--t-rapido) active:scale-[0.97]", paso === 2 ? "bg-relleno" : "bg-texto text-white")}>{p.boton}</button>
    </div>
  );
}
