"use client";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { Croissant, Pipette, Shirt, ShoppingBasket, Sprout, Store, type LucideIcon } from "lucide-react";
import { COLORES_MARCA } from "@/lib/color";
import { STORE_STYLES, type StoreStyle } from "@/lib/store-style";
import { cn } from "@/lib/utils";
import { Rotulo, useLocal } from "./rotulo";
import { Marquesina } from "./marquesina";
import { CelularTienda, MUESTRAS } from "./celular-tienda";

/** Los ids son los de src/lib/verticals: viajan al alta. */
const RUBROS: { id: string; label: string; icono: LucideIcon }[] = [
  { id: "indumentaria", label: "Ropa", icono: Shirt },
  { id: "panaderia", label: "Panadería", icono: Croissant },
  { id: "almacen", label: "Almacén", icono: ShoppingBasket },
  { id: "vivero-growshop", label: "Vivero", icono: Sprout },
  { id: "general", label: "Otro", icono: Store },
];

/** Cada color de marca es un rollo de vinilo con su nombre, como en el catálogo de un rotulista. */
const VINILOS: Record<string, string> = {
  "#1F6F5C": "Verde botella", "#1D3B8F": "Azul francia", "#B23A48": "Bordó", "#C2571A": "Ladrillo",
  "#7A4E2D": "Cuero", "#5B3E8C": "Uva", "#0F766E": "Petróleo", "#1E1B16": "Carbón",
};

/** Los estilos que la tienda trae de verdad (Store.fontStyle), con la letra de cada uno. */
const ESTILOS: Record<StoreStyle, { label: string; letra: CSSProperties }> = {
  moderna: { label: "Moderna", letra: { fontFamily: "var(--font-archivo)", fontWeight: 700 } },
  clasica: { label: "Clásica", letra: { fontFamily: "var(--font-alegreya)", fontWeight: 700 } },
  amigable: { label: "Amigable", letra: { fontFamily: "var(--font-encode)", fontWeight: 700 } },
  urbana: { label: "Urbana", letra: { fontFamily: "var(--font-archivo)", fontWeight: 850, fontVariationSettings: '"wdth" 118', textTransform: "uppercase" } },
};

/** Escala del cartel según el largo del nombre: un nombre corto ocupa el vidrio, uno largo baja a dos líneas. */
function tamCartel(n: number) {
  const vw = 100 / (Math.max(n, 7) * 0.78);
  return `min(${n > 18 ? 5.5 : 8}rem, ${vw.toFixed(2)}cqw)`;
}

const CALCOS = ["Abierto las 24 hs", "0% de comisión por venta", "Cobrás directo en tu cuenta", "Lista en 5 minutos"];

const tecla = "flex h-11 items-center gap-2 rounded-[10px] px-3.5 text-[16px] font-semibold transition-[background-color,color,transform,box-shadow] duration-(--t-rapido) active:translate-y-px active:shadow-none peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lima";
const teclaApagada = "bg-white/[0.07] text-white shadow-[inset_0_-2px_0_rgb(0_0_0/0.4)] hover:bg-white/[0.12]";
const teclaPrendida = "bg-white text-texto shadow-[inset_0_-2px_0_rgb(0_0_0/0.14)]";

/**
 * Portada, primera pantalla: una vidriera de noche con el taller del rotulista adelante.
 * Lo que se elige se rotula en el vidrio, arma la tienda del celular y viaja al alta.
 */
export function Armador({ price }: { price: string }) {
  const { nombre: name, setNombre: setName, color, setColor } = useLocal();
  const [rubro, setRubro] = useState(RUBROS[0]);
  const [estilo, setEstilo] = useState<StoreStyle>("moderna");
  const shown = name.trim() || "Tu local";
  const propio = !VINILOS[color];

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--reflejo", `${x * 80}px`);
    e.currentTarget.style.setProperty("--giro-y", `${(x * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--giro-x", `${(-y * 6).toFixed(2)}deg`);
  };

  return (
    <section className="px-2 pb-2 sm:px-3 sm:pb-3">
      <div onPointerMove={mover} className="vidriera-vidrio relative flex flex-col overflow-hidden rounded-[22px] bg-asfalto text-white lg:min-h-[calc(100svh-4.75rem)]">
        {/* Luz de vidriera sobre el celular */}
        <div aria-hidden className="luz pointer-events-none absolute inset-y-0 right-0 w-full bg-[radial-gradient(45%_55%_at_66%_50%,rgb(255_236_200/0.16),transparent_70%)] lg:w-[70%]" />
        <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 items-center gap-x-16 gap-y-10 px-5 pb-10 pt-7 sm:px-10 lg:grid-cols-[minmax(0,660px)_auto] lg:justify-center lg:py-10 xl:gap-x-28">
          <div className="min-w-0 [container-type:inline-size]">
            <Rotulo texto={shown} contorno="#2c313b" className="plotea text-lima [animation-delay:150ms]" style={{ fontSize: tamCartel(shown.length) }} />
            <h1 className="entra mt-4 font-display text-[clamp(2.1rem,2.8vw,2.6rem)] leading-[0.98] [animation-delay:350ms]">La vidriera que no cierra nunca</h1>
            <p className="entra mt-3 max-w-[48ch] text-[18px] leading-relaxed text-niebla [animation-delay:420ms]">Tu tienda online con tus fotos y tus colores. Cobrás directo en tu cuenta, sin comisión por venta.</p>

            {/* El taller: lo que el rotulista necesita saber para plotear tu frente */}
            <form action="/registro" className="calco mt-6 flex max-w-[620px] flex-col gap-5 rounded-[16px] bg-asfalto-2 p-5 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/10 sm:p-6 [animation-delay:520ms]">
              <div>
                <label htmlFor="tienda" className="text-[15px] font-bold text-niebla">Nombre del local</label>
                <input id="tienda" name="tienda" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="organization" placeholder="Escribilo y miralo rotularse"
                  className="mt-2 h-14 w-full rounded-[10px] border border-white/15 bg-asfalto px-4 font-display text-[22px] text-white caret-lima outline-none transition-[border-color,box-shadow] duration-(--t-rapido) placeholder:font-sans placeholder:text-[17px] placeholder:font-normal placeholder:text-niebla/70 focus:border-lima focus:ring-1 focus:ring-lima" />
              </div>

              <fieldset>
                <legend className="text-[15px] font-bold text-niebla">Qué vendés</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {RUBROS.map((r) => {
                    const on = r.id === rubro.id;
                    const Icono = r.icono;
                    return (
                      <label key={r.id} className="cursor-pointer">
                        <input type="radio" name="rubro" value={r.id} checked={on} onChange={() => setRubro(r)} className="peer sr-only" />
                        <span className={cn(tecla, on ? teclaPrendida : teclaApagada)}>
                          <Icono key={on ? "on" : "off"} aria-hidden className={cn("h-[18px] w-[18px]", on && "[animation:pulso_420ms_var(--ease-out-expo)]")} strokeWidth={2} />
                          {r.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-[15px] font-bold text-niebla">Vinilo: <span className="text-white">{VINILOS[color] ?? "el tuyo"}</span></legend>
                <div className="mt-2 grid grid-cols-9 items-start gap-1.5 sm:gap-2">
                  {COLORES_MARCA.map((c) => (
                    <label key={c} className="cursor-pointer">
                      <input type="radio" name="color" value={c} checked={c === color} onChange={() => setColor(c)} aria-label={VINILOS[c]} className="peer sr-only" />
                      <Rollo color={c} on={c === color} />
                    </label>
                  ))}
                  <label className="relative cursor-pointer" title="Otro color">
                    <input type="color" name={propio ? "color" : undefined} value={propio ? color : "#3a6ea5"} onChange={(e) => setColor(e.target.value)} aria-label="Otro color" className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                    {propio ? <Rollo color={color} on /> : (
                      <span className="flex h-12 items-center justify-center rounded-[6px] border border-dashed border-white/30 text-niebla transition-colors duration-(--t-rapido) hover:border-white/60 hover:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lima sm:h-14">
                        <Pipette aria-hidden className="h-4 w-4" />
                      </span>
                    )}
                  </label>
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-[15px] font-bold text-niebla">Letra de la tienda</legend>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {STORE_STYLES.map((s) => {
                    const on = s === estilo;
                    return (
                      <label key={s} className="cursor-pointer">
                        <input type="radio" name="estilo" value={s} checked={on} onChange={() => setEstilo(s)} className="peer sr-only" />
                        <span className={cn(tecla, "h-auto flex-col gap-0 px-1 py-2", on ? teclaPrendida : teclaApagada)}>
                          <span aria-hidden className="text-[24px] leading-none" style={ESTILOS[s].letra}>Aa</span>
                          <span className="mt-1 text-[13px] font-semibold">{ESTILOS[s].label}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <button className="h-14 w-full rounded-[10px] bg-lima px-7 font-display text-[19px] text-texto transition-[background-color,transform] duration-(--t-rapido) hover:bg-lima-fuerte active:scale-[0.97] sm:w-auto">Abrir mi tienda gratis</button>
                <p className="mt-3 text-[15px] text-niebla">14 días gratis, sin tarjeta. Después, desde <span className="whitespace-nowrap text-white">{price}</span> por mes. Todo se cambia después desde tu panel.</p>
              </div>
            </form>
          </div>

          <div aria-hidden className="flex flex-col items-center">
            <div className="celular-gira w-full max-w-[330px]">
              <div className="celular celular-noche mx-auto">
                <CelularTienda nombre={shown} color={color} estilo={estilo} muestra={MUESTRAS[rubro.id]} />
              </div>
            </div>
            <p className="mt-4 text-center text-[14px] text-niebla">Vista previa con productos y precios de ejemplo</p>
          </div>
        </div>

          <Marquesina label="Lo que incluye" segundos={36} className="calco relative z-10 bg-lima py-3.5 text-texto [animation-delay:700ms]">
            {[...CALCOS, ...CALCOS].map((c, i) => <li key={i} className="flex shrink-0 items-center gap-8 whitespace-nowrap pr-8 font-display text-[15px] font-bold uppercase tracking-[0.02em] sm:text-[16px]">{c}<span aria-hidden className="h-2 w-2 rotate-45 bg-texto" /></li>)}
          </Marquesina>
      </div>
    </section>
  );
}

/** Un rollo de vinilo visto de frente; el elegido se levanta y suelta una lengüeta, como cuando se corta un tramo. */
function Rollo({ color, on }: { color: string; on: boolean }) {
  return (
    <span className="flex flex-col items-stretch peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lima">
      <span style={{ backgroundColor: color }} className={cn("rollo block h-12 rounded-[6px] ring-1 ring-white/10 transition-transform duration-(--t-medio) ease-(--ease-out-expo) sm:h-14", on ? "-translate-y-1" : "hover:-translate-y-0.5")} />
      <span style={{ backgroundColor: color }} className={cn("mx-[18%] block rounded-b-[3px] transition-[height] duration-(--t-largo) ease-(--ease-out-expo)", on ? "h-3.5" : "h-0")} />
    </span>
  );
}
