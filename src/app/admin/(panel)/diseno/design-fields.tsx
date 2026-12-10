"use client";
import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { Field, Input, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";
import { contrastText } from "@/lib/color";

const PRESETS = ["#1F6F5C", "#1D3B8F", "#B23A48", "#C2571A", "#7A4E2D", "#5B3E8C", "#0F766E", "#1E1B16"];
const FONTS = [
  { v: "moderna", l: "Moderna", cls: "font-store-moderna" },
  { v: "clasica", l: "Clásica", cls: "font-store-clasica" },
  { v: "amigable", l: "Amigable", cls: "font-store-amigable" },
];

export function DesignFields(props: {
  name: string; color: string; font: string; logoUrl: string | null; bannerUrl: string | null;
  announcement: string | null; bannerTitle: string | null; bannerText: string | null;
}) {
  const [color, setColor] = useState(props.color);
  const [font, setFont] = useState(props.font);
  const [ann, setAnn] = useState(props.announcement ?? "");
  const [title, setTitle] = useState(props.bannerTitle ?? "");
  const [text, setText] = useState(props.bannerText ?? "");
  const [logo, setLogo] = useState<string | null>(props.logoUrl);
  const [banner, setBanner] = useState<string | null>(props.bannerUrl);
  const [logoRemove, setLogoRemove] = useState(false);
  const [bannerRemove, setBannerRemove] = useState(false);
  const fontCls = FONTS.find((f) => f.v === font)?.cls;
  const fg = contrastText(color);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-6">
        <section className="rounded-[14px] bg-white p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[17px] font-bold">Color de tu marca</h2>
          <p className="text-sm text-muted">Se usa en botones, precios destacados y detalles.</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
                className={cn("h-10 w-10 rounded-full transition-transform hover:scale-105", color.toLowerCase() === c.toLowerCase() && "ring-2 ring-char ring-offset-2")}
                style={{ background: c }}
              />
            ))}
            <label className="ml-1 flex h-10 items-center gap-2 rounded-full border border-line-strong bg-white pl-1 pr-3 text-[14px] font-semibold">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-8 cursor-pointer rounded-full border-0 bg-transparent p-0" />
              Otro
            </label>
            <input type="hidden" name="primaryColor" value={color} />
          </div>
        </section>

        <section className="rounded-[14px] bg-white p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[17px] font-bold">Tipografía</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {FONTS.map((f) => (
              <label key={f.v} className={cn("cursor-pointer rounded-[12px] border-2 px-3 py-4 text-center transition-colors", font === f.v ? "border-ink bg-ink-soft" : "border-line hover:border-line-strong")}>
                <input type="radio" name="fontStyle" value={f.v} checked={font === f.v} onChange={() => setFont(f.v)} className="sr-only" />
                <span className={cn("block text-[26px] font-bold leading-none", f.cls)}>Aa</span>
                <span className="mt-1.5 block text-[13px] font-semibold">{f.l}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="grid gap-4 rounded-[14px] bg-white p-5 shadow-[var(--shadow-card)] sm:grid-cols-2">
          <ImageField label="Logo" hint="PNG con fondo transparente queda mejor." name="logo" url={logoRemove ? null : logo} onPick={(u) => { setLogo(u); setLogoRemove(false); }} onRemove={() => setLogoRemove(true)} removeName="logoRemove" removed={logoRemove} contain />
          <ImageField label="Imagen de portada" hint="Horizontal, 1600 × 700 px aprox." name="banner" url={bannerRemove ? null : banner} onPick={(u) => { setBanner(u); setBannerRemove(false); }} onRemove={() => setBannerRemove(true)} removeName="bannerRemove" removed={bannerRemove} />
        </section>

        <section className="flex flex-col gap-4 rounded-[14px] bg-white p-5 shadow-[var(--shadow-card)]">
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
        </section>
      </div>

      {/* Vista previa */}
      <div className="lg:sticky lg:top-6 lg:self-start">
        <p className="mb-2 text-sm font-semibold text-muted">Vista previa</p>
        <div className={cn("overflow-hidden rounded-[18px] border border-line bg-white shadow-[var(--shadow-lift)]", fontCls)}>
          {ann ? (
            <div className="px-3 py-1.5 text-center text-[12px] font-semibold" style={{ background: color, color: fg }}>
              {ann}
            </div>
          ) : null}
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            {logo && !logoRemove ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" className="h-8 max-w-28 object-contain" />
            ) : (
              <span className="text-[16px] font-bold">{props.name}</span>
            )}
          </div>
          <div className="relative h-40 overflow-hidden" style={{ background: banner && !bannerRemove ? undefined : color }}>
            {banner && !bannerRemove ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : null}
            <div className="absolute inset-0 flex flex-col justify-end p-4" style={{ background: banner && !bannerRemove ? "linear-gradient(to top, rgb(0 0 0 / .55), transparent 70%)" : undefined, color: banner && !bannerRemove ? "#fff" : fg }}>
              <p className="text-[20px] font-bold leading-tight">{title || props.name}</p>
              {text ? <p className="mt-1 line-clamp-2 text-[13px] opacity-90">{text}</p> : null}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 p-4">
            {[0, 1].map((i) => (
              <div key={i}>
                <div className="aspect-square rounded-[10px] bg-paper-2" />
                <p className="mt-2 text-[13px]">Producto</p>
                <p className="text-[14px] font-bold">$ 12.500</p>
              </div>
            ))}
            <button type="button" className="col-span-2 rounded-[10px] py-2.5 text-[14px] font-bold" style={{ background: color, color: fg }}>
              Agregar al carrito
            </button>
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
      <label className="mt-1.5 flex aspect-[16/9] cursor-pointer items-center justify-center overflow-hidden rounded-[12px] border-2 border-dashed border-line-strong bg-paper transition-colors hover:border-ink">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className={cn("h-full w-full", contain ? "object-contain p-4" : "object-cover")} />
        ) : (
          <span className="flex flex-col items-center gap-1 text-[13px] font-semibold text-muted">
            <ImagePlus className="h-6 w-6" /> Subir imagen
          </span>
        )}
        <input type="file" name={name} accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(URL.createObjectURL(f)); }} />
      </label>
      <input type="hidden" name={removeName} value={removed ? "on" : ""} />
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <p className="text-[12.5px] text-muted">{hint}</p>
        {url ? (
          <button type="button" onClick={onRemove} className="text-[12.5px] font-semibold text-bad hover:underline">
            Quitar
          </button>
        ) : null}
      </div>
    </div>
  );
}
