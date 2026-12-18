"use client";
import { useState, type PointerEvent } from "react";
import { ShoppingBag } from "lucide-react";
import { COLORES_MARCA, contrastText } from "@/lib/color";
import { formatARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";
import { Rotulo, useLocal } from "./rotulo";
import { Marquesina } from "./marquesina";

const R = "/fotos/ropa/", A = "/fotos/almacen/", F = "/fotos/";
type Producto = [nombre: string, precio: number, foto: string];
/** Los ids son los de src/lib/verticals: viajan al alta. */
const RUBROS: { id: string; label: string; frase: string; productos: Producto[] }[] = [
  { id: "indumentaria", label: "Ropa", frase: "Entró la temporada nueva", productos: [["Remera Vereda", 4800000, R + "remera-vereda-crudo.jpg"], ["Buzo Domingo", 8900000, R + "buzo-domingo-gris.jpg"], ["Zapatilla blanca", 11500000, R + "zapatilla-blanca.jpg"], ["Gorro de lana", 2200000, R + "gorro-lana.jpg"]] },
  { id: "panaderia", label: "Panadería", frase: "Encargá y pasá a buscarlo recién hecho", productos: [["Medialunas, docena", 720000, A + "medialunas.jpg"], ["Pan de masa madre", 450000, A + "pan-masa-madre.jpg"], ["Torta, porción", 580000, A + "torta.jpg"], ["Baguette", 190000, A + "baguettes.jpg"]] },
  { id: "almacen", label: "Almacén", frase: "Pedí online y te lo llevamos", productos: [["Aceite de oliva", 890000, A + "aceite-oliva.jpg"], ["Frutos secos", 690000, A + "frutos-secos.jpg"], ["Miel pura", 540000, A + "miel.jpg"], ["Yerba barbacuá", 520000, A + "mate.jpg"]] },
  { id: "vivero-growshop", label: "Vivero", frase: "Plantas sanas, listas para tu casa", productos: [["Lavanda en maceta", 650000, F + "lavanda-maceta-barro.jpg"], ["Suculentas", 380000, F + "suculentas-macetas-blancas.jpg"], ["Aloe vera", 720000, F + "aloe-maceta-blanca.jpg"], ["Regadera", 940000, F + "regadera-verde.jpg"]] },
  { id: "general", label: "Otro", frase: "Comprá online, retirá en el local", productos: [["Bolso de cuero", 9800000, R + "bolso-cuero.jpg"], ["Anteojos de sol", 4200000, R + "anteojos.jpg"], ["Cinturón", 2600000, R + "cinturon.jpg"], ["Miel pura", 540000, A + "miel.jpg"]] },
];

/** Escala del cartel según el largo del nombre: un nombre corto ocupa el vidrio, uno largo baja a dos líneas. */
function tamCartel(n: number) {
  const vw = 100 / (Math.max(n, 7) * 0.78);
  return `min(${n > 18 ? 5.5 : 8}rem, ${vw.toFixed(2)}cqw)`;
}

const CALCOS = ["Abierto las 24 hs", "0% de comisión por venta", "Cobrás directo en tu cuenta", "Lista en 5 minutos"];

/**
 * Portada, primera pantalla: una vidriera de noche. Lo que escribís se rotula en el vidrio,
 * la tienda se arma en el celular de adentro y lo elegido viaja al alta.
 */
export function Armador({ price }: { price: string }) {
  const { nombre: name, setNombre: setName, color, setColor } = useLocal();
  const [rubro, setRubro] = useState(RUBROS[0]);
  const shown = name.trim() || "Tu local";
  const ink = contrastText(color);

  const reflejo = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--reflejo", `${(((e.clientX - r.left) / r.width) - 0.5) * 80}px`);
  };

  return (
    <section className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div onPointerMove={reflejo} className="vidriera-vidrio relative overflow-hidden rounded-[22px] bg-asfalto text-white lg:min-h-[calc(100svh-4.75rem)]">
        {/* Luz de vidriera sobre el celular */}
        <div aria-hidden className="luz pointer-events-none absolute inset-y-0 right-0 w-full bg-[radial-gradient(60%_55%_at_72%_62%,rgb(255_236_200/0.16),transparent_70%)] lg:w-[70%]" />
        <div className="relative mx-auto grid max-w-[1440px] gap-x-12 [container-type:inline-size] lg:min-h-[inherit] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)] lg:grid-rows-[auto_1fr_auto]">
          <div className="px-5 pt-8 sm:px-10 sm:pt-10 lg:col-span-2 lg:pt-5">
            <Rotulo texto={shown} contorno="#2c313b" className="plotea text-lima [animation-delay:150ms]" style={{ fontSize: tamCartel(shown.length) }} />
          </div>

          <div className="max-lg:contents lg:px-10 lg:pb-4 lg:pt-3">
            <h1 className="entra max-w-[13ch] px-5 pt-6 font-display sm:px-10 lg:p-0 text-[clamp(2.1rem,2.8vw,2.6rem)] leading-[0.98] lg:max-w-none [animation-delay:350ms]">La vidriera que no cierra nunca</h1>
            <p className="entra mt-4 max-w-[44ch] px-5 text-[18px] max-lg:hidden sm:px-10 lg:px-0 leading-relaxed text-niebla [animation-delay:420ms]">Tu tienda online con tus fotos y tus colores. Cobrás directo en tu cuenta, sin comisión por venta.</p>

            <form action="/registro" className="calco mx-5 mb-8 mt-6 flex max-w-[540px] flex-col gap-3.5 rounded-[16px] bg-white p-5 text-texto shadow-[0_24px_48px_-24px_rgb(0_0_0/0.7)] max-lg:order-2 max-lg:mt-6 sm:mx-10 sm:p-6 lg:mx-0 lg:mb-0 lg:p-5 [animation-delay:520ms]">
              <div>
                <label htmlFor="tienda" className="text-[16px] font-bold">¿Cómo se llama tu local?</label>
                <input id="tienda" name="tienda" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="organization" placeholder="Escribilo y miralo rotularse" className="mt-2 h-13 w-full rounded-[10px] border border-borde-fuerte bg-white px-4 text-[18px] outline-none transition-shadow duration-(--t-rapido) focus:border-texto focus:ring-2 focus:ring-texto" />
              </div>
              <fieldset>
                <legend className="text-[16px] font-bold">¿Qué vendés?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {RUBROS.map((r) => (
                    <label key={r.id} className="cursor-pointer">
                      <input type="radio" name="rubro" value={r.id} checked={r.id === rubro.id} onChange={() => setRubro(r)} className="peer sr-only" />
                      <span className="flex h-11 items-center rounded-[10px] bg-relleno px-4 text-[16px] font-semibold shadow-[inset_0_-2px_0_rgb(0_0_0/0.12)] transition-[background-color,color,transform,box-shadow] duration-(--t-rapido) active:translate-y-px active:shadow-none peer-checked:bg-texto peer-checked:text-white peer-checked:shadow-[inset_0_-2px_0_rgb(255_255_255/0.15)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-texto">{r.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-[16px] font-bold">Tu color</legend>
                <div className="mt-2 grid max-w-[360px] grid-cols-8 gap-2">
                  {COLORES_MARCA.map((c, i) => (
                    <label key={c} className="cursor-pointer">
                      <input type="radio" name="color" value={c} checked={c === color} onChange={() => setColor(c)} aria-label={`Color ${i + 1}`} className="peer sr-only" />
                      <span style={{ background: c }} className="block aspect-square rounded-[10px] transition-transform duration-(--t-rapido) active:scale-[0.94] peer-checked:ring-2 peer-checked:ring-texto peer-checked:ring-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-texto" />
                    </label>
                  ))}
                </div>
              </fieldset>
              <div>
                <button className="h-14 w-full rounded-[10px] bg-lima px-7 font-display text-[19px] text-texto transition-[background-color,transform] duration-(--t-rapido) hover:bg-lima-fuerte active:scale-[0.97] sm:w-auto">Abrir mi tienda gratis</button>
                <p className="mt-3 text-[15px] text-texto-2">14 días gratis, sin tarjeta. Después, desde <span className="whitespace-nowrap">{price}</span> por mes.</p>
              </div>
            </form>
          </div>

          <div aria-hidden className="relative flex justify-center overflow-hidden px-4 max-lg:order-3 max-lg:mb-6 max-lg:h-[380px] max-lg:flex-col max-lg:items-center max-lg:justify-start lg:row-span-2 lg:flex-col lg:items-center lg:justify-end lg:pt-6">
            <p className="mb-4 text-center text-[14px] text-niebla">Vista previa con productos y precios de ejemplo</p>
            <div className="celular celular-noche translate-y-6 lg:translate-y-14">
              <div className="store-theme flex h-full flex-col overflow-hidden rounded-[30px] bg-white text-t-ink">
                <div className="flex h-13 shrink-0 items-center justify-between gap-3 px-4">
                  <span className="truncate text-[17px] font-bold">{shown}</span>
                  <ShoppingBag className="h-5 w-5 shrink-0" strokeWidth={1.8} />
                </div>
                <div className="shrink-0 px-4 pb-5 pt-6 transition-[background-color,color] duration-(--t-medio)" style={{ background: color, color: ink }}>
                  <p className={cn("line-clamp-3 break-words font-display", shown.length > 26 ? "text-[24px]" : shown.length > 13 ? "text-[31px]" : "text-[40px]", "leading-[0.98]")}>{shown}</p>
                  <p className="mt-2 text-[14px] leading-snug">{rubro.frase}</p>
                </div>
                <ul key={rubro.id} className="arma grid grid-cols-2 gap-x-3 gap-y-4 p-4">
                  {rubro.productos.map(([n, p, foto]) => (
                    <li key={n} className="min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={foto} alt="" className="aspect-square w-full rounded-[10px] bg-t-soft object-cover" />
                      <p className="mt-1.5 truncate text-[13px]">{n}</p>
                      <p className="text-[14px] font-bold">{formatARS(p)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <Marquesina label="Lo que incluye" segundos={36} className="calco relative z-10 bg-lima text-texto py-3.5 text-texto max-lg:order-4 lg:col-span-2 lg:mx-[min(0px,calc((1444px-100vw)/2))] [animation-delay:700ms]">
            {[...CALCOS, ...CALCOS].map((c, i) => <li key={i} className="flex shrink-0 items-center gap-8 whitespace-nowrap pr-8 font-display text-[15px] font-bold uppercase tracking-[0.02em] sm:text-[16px]">{c}<span aria-hidden className="h-2 w-2 rotate-45 bg-texto" /></li>)}
          </Marquesina>
        </div>
      </div>
    </section>
  );
}
