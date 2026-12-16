"use client";
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { Field, Input, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";
import { contrastText } from "@/lib/color";
import { storeStyleVars } from "@/lib/store-style";

export const PRESETS = ["#1F6F5C", "#1D3B8F", "#B23A48", "#C2571A", "#7A4E2D", "#5B3E8C", "#0F766E", "#1E1B16"];
const FONTS = [
  { v: "moderna", l: "Moderna", cls: "font-store-moderna" },
  { v: "clasica", l: "Clásica", cls: "font-store-clasica" },
  { v: "amigable", l: "Amigable", cls: "font-store-amigable" },
  { v: "urbana", l: "Urbana", cls: "font-store-urbana" },
];

export function DesignFields(props: {
  name: string; color: string; font: string; logoUrl: string | null; bannerUrl: string | null; bannerMobileUrl: string | null;
  announcement: string | null; bannerTitle: string | null; bannerText: string | null; adultOnly: boolean;
}) {
  const [color, setColor] = useState(props.color);
  const [font, setFont] = useState(props.font);
  const [ann, setAnn] = useState(props.announcement ?? "");
  const [title, setTitle] = useState(props.bannerTitle ?? "");
  const [text, setText] = useState(props.bannerText ?? "");
  const [logo, setLogo] = useState<string | null>(props.logoUrl);
  const [banner, setBanner] = useState<string | null>(props.bannerUrl);
  const [bannerMobile, setBannerMobile] = useState<string | null>(props.bannerMobileUrl);
  const [bannerMobileRemove, setBannerMobileRemove] = useState(false);
  const [logoRemove, setLogoRemove] = useState(false);
  const [bannerRemove, setBannerRemove] = useState(false);
  const fontCls = FONTS.find((f) => f.v === font)?.cls;
  const urban = font === "urbana";
  const promoFg = contrastText(color);
  const btn = storeStyleVars(color, font)["--brand"];
  const btnFg = contrastText(btn);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-6">
        <section className="rounded-[6px] border border-filete bg-papel p-5">
          <h2 className="text-[17px] font-bold">Color de tu marca</h2>
          <p className="text-sm text-tinta-2">Se usa en botones, precios destacados y detalles.</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
                className={cn("h-11 w-11 rounded-[4px] border border-black/10 transition-transform hover:scale-105", color.toLowerCase() === c.toLowerCase() && "ring-2 ring-tinta ring-offset-2")}
                style={{ background: c }}
              />
            ))}
            <label className="ml-1 flex h-11 items-center gap-2 rounded-[4px] border border-filete-fuerte bg-papel pl-1.5 pr-3 text-[14px] font-semibold">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-8 cursor-pointer rounded-[3px] border-0 bg-transparent p-0" />
              Otro
            </label>
            <input type="hidden" name="primaryColor" value={color} />
          </div>
        </section>

        <section className="rounded-[6px] border border-filete bg-papel p-5">
          <h2 className="text-[17px] font-bold">Tipografía</h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FONTS.map((f) => (
              <label key={f.v} className={cn("cursor-pointer rounded-[4px] border px-3 py-4 text-center transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-verde", font === f.v ? "border-verde bg-zona shadow-[inset_0_0_0_1px_var(--color-verde)]" : "border-filete hover:border-filete-fuerte")}>
                <input type="radio" name="fontStyle" value={f.v} checked={font === f.v} onChange={() => setFont(f.v)} className="sr-only" />
                <span className={cn("block text-[26px] font-bold leading-none", f.cls)}>Aa</span>
                <span className="mt-1.5 block text-[13px] font-semibold">{f.l}</span>
              </label>
            ))}
          </div>
          {urban ? <p className="mt-3 text-[13.5px] text-tinta-2">Pensada para ropa: blanco y negro, títulos anchos, fotos verticales y portada a todo el ancho. El color de tu marca queda para las ofertas.</p> : null}
        </section>

        <section className="grid gap-4 rounded-[6px] border border-filete bg-papel p-5 sm:grid-cols-2">
          <ImageField label="Logo" hint="PNG con fondo transparente queda mejor." name="logo" url={logoRemove ? null : logo} onPick={(u) => { setLogo(u); setLogoRemove(false); }} onRemove={() => setLogoRemove(true)} removeName="logoRemove" removed={logoRemove} contain />
          <ImageField label="Imagen de portada" hint="Horizontal, 1600 × 700 px aprox." name="banner" url={bannerRemove ? null : banner} onPick={(u) => { setBanner(u); setBannerRemove(false); }} onRemove={() => setBannerRemove(true)} removeName="bannerRemove" removed={bannerRemove} />
          <div hidden={!urban}>
            <ImageField label="Portada para celular" hint="Vertical, 1080 × 1350 px aprox." name="bannerMobile" url={bannerMobileRemove ? null : bannerMobile} onPick={(u) => { setBannerMobile(u); setBannerMobileRemove(false); }} onRemove={() => setBannerMobileRemove(true)} removeName="bannerMobileRemove" removed={bannerMobileRemove} />
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-[6px] border border-filete bg-papel p-5">
          <h2 className="text-[17px] font-bold">Textos de la portada</h2>
          <Field label="Título" htmlFor="bannerTitle">
            <Input id="bannerTitle" name="bannerTitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={props.name} />
          </Field>
          <Field label="Bajada" htmlFor="bannerText">
            <Textarea id="bannerText" name="bannerText" rows={2} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Field label="Barra de anuncios (opcional)" htmlFor="announcement" hint="Aparece arriba de todo. Ej: “Envío gratis en el centro desde $30.000”">
            <Input id="announcement" name="announcement" value={ann} onChange={(e) => setAnn(e.target.value)} />
          </Field>
          <label className="flex cursor-pointer items-start gap-3 rounded-[6px] border border-filete p-3.5 hover:border-filete-fuerte">
            <input type="checkbox" name="adultOnly" defaultChecked={props.adultOnly} className="mt-1 h-4 w-4 accent-[var(--color-verde)]" />
            <span>
              <span className="block text-[14.5px] font-semibold">Pedir +18 al entrar a la tienda</span>
              <span className="block text-[13.5px] text-tinta-2">Antes de ver cualquier página, el cliente confirma que es mayor de edad.</span>
            </span>
          </label>
        </section>
      </div>

      {/* Vista previa: misma estructura que la tienda pública */}
      <div className="lg:sticky lg:top-6 lg:self-start">
        <p className="font-rotulo mb-2 text-[12px] text-tinta-2">Vista previa en vivo</p>
        <div className={cn("overflow-hidden rounded-[6px] border border-filete-fuerte bg-white text-t-ink", fontCls)}>
          {ann ? (
            <div className="px-3 py-1.5 text-center text-[12px] font-semibold" style={{ background: color, color: promoFg }}>
              {ann}
            </div>
          ) : null}
          <div className="flex items-center gap-2 border-b border-t-line px-4 py-3">
            {logo && !logoRemove ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-8 max-w-28 object-contain" />
            ) : (
              <span className="truncate text-[16px] font-bold">{props.name}</span>
            )}
          </div>
          {banner && !bannerRemove ? (
            <div className="m-3 overflow-hidden rounded-[6px] border border-t-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={banner} alt="" className="aspect-[4/3] w-full object-cover" />
              <div className="p-3.5">
                <p className="text-[19px] font-bold leading-tight tracking-[-0.02em]">{title || props.name}</p>
                {text ? <p className="mt-1 line-clamp-2 text-[13px] text-t-ink-2">{text}</p> : null}
                <span className="mt-3 inline-flex h-9 items-center rounded-[6px] px-3.5 text-[13px] font-bold" style={{ background: btn, color: btnFg }}>Ver productos</span>
              </div>
            </div>
          ) : (
            <div className="px-4 py-7" style={{ background: btn, color: btnFg }}>
              <p className="text-[22px] font-bold leading-[1.05] tracking-[-0.03em]">{title || props.name}</p>
              {text ? <p className="mt-1.5 line-clamp-2 text-[13px] opacity-90">{text}</p> : null}
              <span className="mt-3 inline-flex h-9 items-center rounded-[6px] px-3.5 text-[13px] font-bold" style={{ background: btnFg, color: btn }}>Ver productos</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 p-4">
            {[0, 1].map((i) => (
              <div key={i}>
                <div className="aspect-[var(--foto,1/1)] rounded-[6px] bg-black/[0.045]" />
                <p className="mt-2 text-[13px]">Producto de ejemplo</p>
                <p className="tabular text-[14px] font-bold">$ 12.500</p>
              </div>
            ))}
            <span className="col-span-2 flex h-10 items-center justify-center rounded-[6px] text-[14px] font-bold shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" style={{ background: btn, color: btnFg }}>
              Agregar al carrito
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImageField({ label, hint, name, url, onPick, onRemove, removeName, removed, contain }: {
  label: string; hint: string; name: string; url: string | null; onPick: (u: string) => void; onRemove: () => void; removeName: string; removed: boolean; contain?: boolean;
}) {
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <label className="mt-1.5 flex aspect-[16/9] cursor-pointer items-center justify-center overflow-hidden rounded-[4px] border-[1.5px] border-dashed border-filete-fuerte bg-papel-2 transition-colors hover:border-verde">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className={cn("h-full w-full", contain ? "object-contain p-4" : "object-cover")} />
        ) : (
          <span className="flex flex-col items-center gap-1 text-[13px] font-semibold text-tinta-2">
            <ImagePlus className="h-6 w-6" /> Subir imagen
          </span>
        )}
        <input type="file" name={name} accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(URL.createObjectURL(f)); }} />
      </label>
      <input type="hidden" name={removeName} value={removed ? "on" : ""} />
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="text-[12.5px] text-tinta-2">{hint}</p>
        {url ? (
          <button type="button" onClick={onRemove} className="text-[12.5px] font-semibold text-bad hover:underline">
            Quitar
          </button>
        ) : null}
      </div>
    </div>
  );
}
