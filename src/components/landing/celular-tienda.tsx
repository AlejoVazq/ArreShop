"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Banknote, MessageCircle, Plus, Search, ShoppingBag, Store, Truck } from "lucide-react";
import { contrastText } from "@/lib/color";
import { formatARS } from "@/lib/domain/money";
import { storeStyleVars, type StoreStyle } from "@/lib/store-style";
import { cn } from "@/lib/utils";

const R = "/fotos/ropa/", A = "/fotos/almacen/", F = "/fotos/";
type Producto = [nombre: string, precio: number, foto: string];
export type RubroMuestra = { id: string; frase: string; portada: string; categorias: string[]; productos: Producto[] };

/** Lo que muestra la tienda del celular según el rubro. Los ids son los de src/lib/verticals: viajan al alta. */
export const MUESTRAS: Record<string, RubroMuestra> = {
  indumentaria: { id: "indumentaria", frase: "Entró la temporada nueva", portada: R + "campera-jean-puesta.jpg?v=2", categorias: ["Todo", "Remeras", "Buzos", "Calzado", "Accesorios"],
    productos: [["Remera Vereda", 4800000, R + "remera-vereda-crudo.jpg?v=2"], ["Buzo Domingo", 8900000, R + "buzo-domingo-gris.jpg?v=2"], ["Zapatilla blanca", 11500000, R + "zapatilla-blanca.jpg?v=2"], ["Hoodie Hora muerta", 7600000, R + "hoodie-hora-muerta-negro.jpg?v=2"], ["Gorro de lana", 2200000, R + "gorro-lana.jpg?v=2"], ["Sweater rayado", 6900000, R + "sweater-rayas.jpg?v=2"]] },
  panaderia: { id: "panaderia", frase: "Encargá y pasá a buscarlo recién hecho", portada: A + "baguettes.jpg", categorias: ["Todo", "Facturas", "Panes", "Tortas", "Despensa"],
    productos: [["Medialunas, docena", 720000, A + "medialunas.jpg"], ["Pan de masa madre", 450000, A + "pan-masa-madre.jpg"], ["Torta, porción", 580000, A + "torta.jpg"], ["Baguette", 190000, A + "baguettes.jpg"], ["Granola casera", 610000, A + "granola.jpg"], ["Harina 000, 1 kg", 120000, A + "harina.jpg"]] },
  almacen: { id: "almacen", frase: "Pedí online y te lo llevamos", portada: A + "vino-tinto.jpg", categorias: ["Todo", "Despensa", "Bebidas", "Dietética", "Infusiones"],
    productos: [["Aceite de oliva", 890000, A + "aceite-oliva.jpg"], ["Frutos secos", 690000, A + "frutos-secos.jpg"], ["Miel pura", 540000, A + "miel.jpg"], ["Yerba barbacuá", 520000, A + "mate.jpg"], ["Vino tinto", 980000, A + "vino-tinto.jpg"], ["Granola", 610000, A + "granola.jpg"]] },
  "vivero-growshop": { id: "vivero-growshop", frase: "Plantas sanas, listas para tu casa", portada: F + "vivero-plantas-en-venta.jpg", categorias: ["Todo", "Interior", "Aromáticas", "Macetas", "Herramientas"],
    productos: [["Lavanda en maceta", 650000, F + "lavanda-maceta-barro.jpg"], ["Suculentas", 380000, F + "suculentas-macetas-blancas.jpg"], ["Aloe vera", 720000, F + "aloe-maceta-blanca.jpg"], ["Regadera", 940000, F + "regadera-verde.jpg"], ["Tomillo", 310000, F + "tomillo-maceta-barro.jpg"], ["Pala y rastrillo", 1250000, F + "pala-y-regadera.jpg"]] },
  general: { id: "general", frase: "Comprá online, retirá en el local", portada: R + "jean-detalle.jpg?v=2", categorias: ["Todo", "Novedades", "Accesorios", "Regalos", "Ofertas"],
    productos: [["Bolso de cuero", 9800000, R + "bolso-cuero.jpg?v=2"], ["Anteojos de sol", 4200000, R + "anteojos.jpg?v=2"], ["Cinturón", 2600000, R + "cinturon.jpg?v=2"], ["Miel pura", 540000, A + "miel.jpg"], ["Gorro de lana", 2200000, R + "gorro-lana.jpg?v=2"], ["Sweater rayado", 6900000, R + "sweater-rayas.jpg?v=2"]] },
};

const TRANSFERENCIA = 0.1; // descuento de ejemplo por transferencia
const ANUNCIO = ["10% off con transferencia", "Envío a domicilio", "Retiro sin cargo en el local"];

/**
 * La tienda de muestra adentro del celular de la portada: las mismas piezas que una tienda real
 * (anuncio, encabezado, categorías, portada, beneficios, novedades y botón de WhatsApp), con el nombre,
 * el color y la letra elegidos. Se recorre sola, despacio, como alguien mirando; con el puntero encima se frena.
 */
export function CelularTienda({ nombre, color, estilo, muestra }: { nombre: string; color: string; estilo: StoreStyle; muestra: RubroMuestra }) {
  const urbana = estilo === "urbana";
  const vars = storeStyleVars(color, estilo) as CSSProperties;
  const [debajo, setDebajo] = useState(color); // el vinilo anterior, hasta que el nuevo termina de pasar
  const pantalla = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);

  // Cuánto hay para recorrer: lo que la página se pasa del alto de la pantalla.
  useEffect(() => {
    const p = pantalla.current, h = hoja.current;
    if (!p || !h) return;
    const medir = () => h.style.setProperty("--recorrido", `${Math.max(0, h.scrollHeight - p.clientHeight)}px`);
    const ro = new ResizeObserver(medir);
    ro.observe(h); ro.observe(p);
    return () => ro.disconnect();
  }, [muestra.id, estilo]);

  return (
    <div className={cn("store-theme flex h-full flex-col overflow-hidden rounded-[30px] bg-white text-t-ink", `font-store-${estilo}`)} style={vars}>
      {/* Barra del sistema */}
      <div className="flex h-7 shrink-0 items-center justify-between px-6 text-[11px] font-semibold">
        <span>9:41</span>
        <span className="flex items-center gap-1"><span className="h-2 w-3.5 rounded-[2px] border border-current p-px"><span className="block h-full w-2/3 rounded-[1px] bg-current" /></span></span>
      </div>

      {/* Anuncio en el color del local: el vinilo nuevo se pasa con espátula sobre el anterior */}
      <div className="relative h-7 shrink-0 overflow-hidden" style={{ background: debajo, color: contrastText(debajo) }}>
        {color !== debajo && <>
          <span key={color} className="vinilo-pasa absolute inset-0" style={{ background: color }} onAnimationEnd={() => setDebajo(color)} />
          <span key={`e${color}`} className="espatula" />
        </>}
        <div className="relative flex h-full overflow-hidden" style={{ color: contrastText(color) }}>
          <div className="marquesina items-center [--dur:14s]">
            {[...ANUNCIO, ...ANUNCIO].map((t, i) => <span key={i} className="whitespace-nowrap px-4 text-[11px] font-semibold">{t}</span>)}
          </div>
        </div>
      </div>

      {/* Encabezado */}
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-t-line px-4">
        <span className={cn("min-w-0 flex-1 truncate text-[17px] font-bold", urbana && "titulo-urbano uppercase")}>{nombre}</span>
        <Search className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
        <span className="relative">
          <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.8} />
          <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-(--brand) px-1 text-[10px] font-bold text-(--brand-contrast) transition-[background-color,color] duration-500">2</span>
        </span>
      </div>

      <div ref={pantalla} className="relative min-h-0 flex-1 overflow-hidden">
        <div ref={hoja} key={muestra.id + estilo} className="recorre">
          {/* Categorías */}
          <div className="flex gap-1.5 overflow-hidden px-4 py-2.5">
            {muestra.categorias.map((c, i) => (
              <span key={c} className={cn("shrink-0 rounded-full px-3 py-1 text-[12px] font-semibold transition-[background-color,color] duration-500", i === 0 ? "bg-(--brand) text-(--brand-contrast)" : "bg-t-soft")}>{c}</span>
            ))}
          </div>

          {/* Portada con foto */}
          <div className="relative mx-3 h-[230px] overflow-hidden rounded-[14px] bg-t-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={muestra.portada} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(0_0_0/0.72))]" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className={cn("line-clamp-2 break-words leading-[0.98]", urbana ? "titulo-urbano uppercase" : "font-bold", nombre.length > 18 ? "text-[24px]" : "text-[30px]")}>{nombre}</p>
              <p className="mt-1 text-[13px] leading-snug opacity-90">{muestra.frase}</p>
              <span className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-(--brand) px-3 text-[12.5px] font-bold text-(--brand-contrast) transition-[background-color,color] duration-500">Ver productos <ArrowRight className="h-3.5 w-3.5" /></span>
            </div>
          </div>

          {/* Beneficios */}
          <ul className="mx-4 mt-3 grid grid-cols-3 gap-2 border-b border-t-line pb-3 text-[10.5px] leading-tight">
            {[[Truck, "Envío a domicilio"], [Store, "Retiro en el local"], [Banknote, "10% off transfiriendo"]].map(([I, t]) => {
              const Icono = I as typeof Truck;
              return <li key={t as string} className="flex flex-col items-center gap-1 text-center"><Icono className="h-4 w-4" strokeWidth={1.75} />{t as string}</li>;
            })}
          </ul>

          {/* Novedades */}
          <div className="flex items-baseline justify-between px-4 pb-2 pt-4">
            <span className={cn("text-[17px] font-bold", urbana && "titulo-urbano uppercase")}>Lo nuevo</span>
            <span className="text-[12px] font-semibold">Ver todo</span>
          </div>
          <ul className="arma grid grid-cols-2 gap-x-3 gap-y-4 px-4 pb-20">
            {muestra.productos.map(([n, p, foto], i) => {
              const oferta = i === 1;
              const precio = oferta ? Math.round(p * 0.85) : p;
              return (
                <li key={n} className="min-w-0">
                  <span className="relative block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={foto} alt="" className="aspect-square w-full rounded-[10px] bg-t-soft object-cover" />
                    {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-[5px] bg-(--promo) px-1.5 py-0.5 text-[10px] font-bold text-(--promo-contrast) transition-[background-color,color] duration-500">Nuevo</span>}
                    {oferta && <span className="absolute left-1.5 top-1.5 rounded-[5px] bg-(--promo) px-1.5 py-0.5 text-[10px] font-bold text-(--promo-contrast) transition-[background-color,color] duration-500">-15%</span>}
                    <span className="absolute bottom-1.5 right-1.5 grid h-7 w-7 place-items-center rounded-full bg-white text-[16px] font-bold shadow-[0_2px_6px_rgb(0_0_0/0.18)]"><Plus className="h-4 w-4" strokeWidth={2.2} /></span>
                  </span>
                  <p className={cn("mt-1.5 truncate text-[12.5px]", urbana && "uppercase")}>{n}</p>
                  <p className="flex items-baseline gap-1.5 text-[13.5px] font-bold tabular-nums">{formatARS(precio)}{oferta && <s className="text-[11px] font-normal text-t-ink-2">{formatARS(p)}</s>}</p>
                  <p className="text-[11px] text-t-ink-2 tabular-nums"><b className="text-t-ink">{formatARS(Math.round(precio * (1 - TRANSFERENCIA)))}</b> con transferencia</p>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Botón de WhatsApp, como en las tiendas */}
        <span className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_6px_16px_-4px_rgb(0_0_0/0.35)]">
          <MessageCircle className="h-5 w-5" strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}
