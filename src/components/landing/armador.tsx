"use client";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { Croissant, Pipette, Shirt, ShoppingBag, ShoppingBasket, Sprout, Store, type LucideIcon } from "lucide-react";
import { COLORES_MARCA, contrastText } from "@/lib/color";
import { formatARS } from "@/lib/domain/money";
import { STORE_STYLES, storeStyleVars, type StoreStyle } from "@/lib/store-style";
import { cn } from "@/lib/utils";
import { Rotulo, useLocal } from "./rotulo";
import { Marquesina } from "./marquesina";

const R = "/fotos/ropa/", A = "/fotos/almacen/", F = "/fotos/";
type Producto = [nombre: string, precio: number, foto: string];
/** Los ids son los de src/lib/verticals: viajan al alta. */
const RUBROS: { id: string; label: string; icono: LucideIcon; frase: string; productos: Producto[] }[] = [
  { id: "indumentaria", label: "Ropa", icono: Shirt, frase: "Entró la temporada nueva", productos: [["Remera Vereda", 4800000, R + "remera-vereda-crudo.jpg"], ["Buzo Domingo", 8900000, R + "buzo-domingo-gris.jpg"], ["Zapatilla blanca", 11500000, R + "zapatilla-blanca.jpg"], ["Gorro de lana", 2200000, R + "gorro-lana.jpg"]] },
  { id: "panaderia", label: "Panadería", icono: Croissant, frase: "Encargá y pasá a buscarlo recién hecho", productos: [["Medialunas, docena", 720000, A + "medialunas.jpg"], ["Pan de masa madre", 450000, A + "pan-masa-madre.jpg"], ["Torta, porción", 580000, A + "torta.jpg"], ["Baguette", 190000, A + "baguettes.jpg"]] },
  { id: "almacen", label: "Almacén", icono: ShoppingBasket, frase: "Pedí online y te lo llevamos", productos: [["Aceite de oliva", 890000, A + "aceite-oliva.jpg"], ["Frutos secos", 690000, A + "frutos-secos.jpg"], ["Miel pura", 540000, A + "miel.jpg"], ["Yerba barbacuá", 520000, A + "mate.jpg"]] },
  { id: "vivero-growshop", label: "Vivero", icono: Sprout, frase: "Plantas sanas, listas para tu casa", productos: [["Lavanda en maceta", 650000, F + "lavanda-maceta-barro.jpg"], ["Suculentas", 380000, F + "suculentas-macetas-blancas.jpg"], ["Aloe vera", 720000, F + "aloe-maceta-blanca.jpg"], ["Regadera", 940000, F + "regadera-verde.jpg"]] },
  { id: "general", label: "Otro", icono: Store, frase: "Comprá online, retirá en el local", productos: [["Bolso de cuero", 9800000, R + "bolso-cuero.jpg"], ["Anteojos de sol", 4200000, R + "anteojos.jpg"], ["Cinturón", 2600000, R + "cinturon.jpg"], ["Miel pura", 540000, A + "miel.jpg"]] },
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
  const [debajo, setDebajo] = useState(color); // el vinilo anterior, hasta que el nuevo termina de pasar
  const shown = name.trim() || "Tu local";
  const ink = contrastText(color);
  const propio = !VINILOS[color];
  const urbana = estilo === "urbana";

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
      <div onPointerMove={mover} className="vidriera-vidrio relative overflow-hidden rounded-[22px] bg-asfalto text-white lg:min-h-[calc(100svh-4.75rem)]">
        {/* Luz de vidriera sobre el celular */}
        <div aria-hidden className="luz pointer-events-none absolute inset-y-0 right-0 w-full bg-[radial-gradient(60%_55%_at_72%_62%,rgb(255_236_200/0.16),transparent_70%)] lg:w-[70%]" />
        <div className="relative mx-auto grid max-w-[1440px] gap-x-12 [container-type:inline-size] lg:min-h-[inherit] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)] lg:grid-rows-[auto_1fr_auto]">
          <div className="px-5 pt-8 sm:px-10 sm:pt-10 lg:col-span-2 lg:pt-5">
            <Rotulo texto={shown} contorno="#2c313b" className="plotea text-lima [animation-delay:150ms]" style={{ fontSize: tamCartel(shown.length) }} />
          </div>

          <div className="max-lg:contents lg:px-10 lg:pb-4 lg:pt-3">
            <h1 className="entra max-w-[13ch] px-5 pt-6 font-display sm:px-10 lg:p-0 text-[clamp(2.1rem,2.8vw,2.6rem)] leading-[0.98] lg:max-w-none [animation-delay:350ms]">La vidriera que no cierra nunca</h1>
            <p className="entra mt-4 max-w-[44ch] px-5 text-[18px] max-lg:hidden sm:px-10 lg:px-0 leading-relaxed text-niebla [animation-delay:420ms]">Tu tienda online con tus fotos y tus colores. Cobrás directo en tu cuenta, sin comisión por venta.</p>

            {/* El taller: lo que el rotulista necesita saber para plotear tu frente */}
            <form action="/registro" className="calco mx-5 mb-8 mt-6 flex max-w-[600px] flex-col gap-5 rounded-[16px] bg-asfalto-2 p-5 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.8)] ring-1 ring-white/10 max-lg:order-2 sm:mx-10 sm:p-6 lg:mx-0 lg:mb-0 [animation-delay:520ms]">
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

          <div aria-hidden className="relative flex justify-center overflow-hidden px-4 max-lg:order-3 max-lg:mb-6 max-lg:h-[380px] max-lg:flex-col max-lg:items-center max-lg:justify-start lg:row-span-2 lg:flex-col lg:items-center lg:justify-end lg:pt-6">
            <p className="mb-4 text-center text-[14px] text-niebla">Vista previa con productos y precios de ejemplo</p>
            <div className="celular-gira translate-y-6 lg:translate-y-14">
              <div className="celular celular-noche">
                <div className={cn("store-theme flex h-full flex-col overflow-hidden rounded-[30px] bg-white text-t-ink", `font-store-${estilo}`)} style={storeStyleVars(color, estilo) as CSSProperties}>
                  <div className="flex h-13 shrink-0 items-center justify-between gap-3 px-4">
                    <span className={cn("truncate text-[17px] font-bold", urbana && "uppercase tracking-[0.02em]")}>{shown}</span>
                    <span className="relative">
                      <ShoppingBag className="h-5 w-5 shrink-0" strokeWidth={1.8} />
                      <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-(--brand) px-1 text-[10px] font-bold text-(--brand-contrast) transition-[background-color,color] duration-500">2</span>
                    </span>
                  </div>
                  {/* Frente: el vinilo nuevo se pasa con espátula sobre el anterior */}
                  <div className="relative shrink-0 overflow-hidden" style={{ background: debajo }}>
                    {color !== debajo && <>
                      <span key={color} className="vinilo-pasa absolute inset-0" style={{ background: color }} onAnimationEnd={() => setDebajo(color)} />
                      <span key={`e${color}`} className="espatula" />
                    </>}
                    <div key={estilo} className="entra relative px-4 pb-5 pt-6 transition-colors duration-300" style={{ color: ink }}>
                      <p className={cn("line-clamp-3 break-words leading-[0.98]", urbana ? "titulo-urbano uppercase" : "font-bold", shown.length > 26 ? "text-[24px]" : shown.length > 13 ? "text-[30px]" : "text-[38px]")}>{shown}</p>
                      <p className="mt-2 text-[14px] leading-snug">{rubro.frase}</p>
                    </div>
                  </div>
                  <ul key={rubro.id} className="arma grid grid-cols-2 gap-x-3 gap-y-4 p-4">
                    {rubro.productos.map(([n, p, foto], i) => (
                      <li key={n} className="min-w-0">
                        <span className="relative block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={foto} alt="" className="aspect-square w-full rounded-[10px] bg-t-soft object-cover" />
                          {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-[6px] bg-(--promo) px-1.5 py-0.5 text-[10px] font-bold text-(--promo-contrast) transition-[background-color,color] duration-500">Nuevo</span>}
                        </span>
                        <p className={cn("mt-1.5 truncate text-[13px]", urbana && "uppercase")}>{n}</p>
                        <p className="text-[14px] font-bold">{formatARS(p)}</p>
                      </li>
                    ))}
                  </ul>
                </div>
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

/** Un rollo de vinilo visto de frente; el elegido se levanta y suelta una lengüeta, como cuando se corta un tramo. */
function Rollo({ color, on }: { color: string; on: boolean }) {
  return (
    <span className="flex flex-col items-stretch peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lima">
      <span style={{ backgroundColor: color }} className={cn("rollo block h-12 rounded-[6px] ring-1 ring-white/10 transition-transform duration-(--t-medio) ease-(--ease-out-expo) sm:h-14", on ? "-translate-y-1" : "hover:-translate-y-0.5")} />
      <span style={{ backgroundColor: color }} className={cn("mx-[18%] block rounded-b-[3px] transition-[height] duration-(--t-largo) ease-(--ease-out-expo)", on ? "h-3.5" : "h-0")} />
    </span>
  );
}
