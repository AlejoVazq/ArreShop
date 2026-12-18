"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, ImagePlus } from "lucide-react";
import { ActionForm, SubmitButton, type ActionResult } from "@/components/ui/action-form";
import { Button, Field, Input, Toggle } from "@/components/ui";
import { COLORES_MARCA, contrastText } from "@/lib/color";
import type { Armado } from "@/lib/domain/armado";
import { cn } from "@/lib/utils";
import { SlugPreview } from "./slug-preview";

const STEPS = ["Tu tienda", "Qué vendés", "Cómo se ve"] as const;

/**
 * Tiendas de muestra por rubro. Salieron de la portada y del mapa (2026-12-18): solo las ve quien arma su tienda.
 * Se abren en otra pestaña para no perder lo cargado en el alta.
 */
const DEMOS: { rubro: string; name: string; href: string }[] = [
  { rubro: "indumentaria", name: "SIESTA, ropa", href: "/ropa-de-muestra" },
  { rubro: "almacen", name: "La Esquina, almacén", href: "/la-esquina" },
  { rubro: "vivero-growshop", name: "Vivero de muestra", href: "/vivero-de-muestra" },
  { rubro: "growshop", name: "Raíz Grow, growshop", href: "/growshop-de-muestra" },
];

/** Onboarding en 3 pasos: nombre → rubro → color y logo, con vista previa. Un solo formulario: los pasos solo se ocultan. */
export function CreateStoreWizard({ action, verticals, prefix, initial }: {
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
  verticals: { id: string; name: string; tagline: string }[];
  prefix: string;
  initial: Armado;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initial.tienda);
  const [category, setCategory] = useState(initial.rubro);
  const [color, setColor] = useState(initial.color || COLORES_MARCA[0]);
  const [logo, setLogo] = useState<string | null>(null);
  const [whatsapp, setWhatsapp] = useState("");
  const [samples, setSamples] = useState(true);
  const [armed, setArmed] = useState(false); // el botón Crear aparece donde estaba Siguiente: evita el doble clic
  const logoFile = useRef<File | null>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    stepRefs.current[step]?.focus();
    if (step !== 2) return setArmed(false);
    const t = setTimeout(() => setArmed(true), 450);
    return () => clearTimeout(t);
  }, [step]);
  useEffect(() => () => { if (logo) URL.revokeObjectURL(logo); }, [logo]);

  // React vacía el input de archivo al terminar el envío: si hubo error, le volvemos a poner el logo elegido.
  function onResult(r: NonNullable<ActionResult>) {
    if (!r.error) return;
    if (logoFile.current && logoInput.current) {
      const dt = new DataTransfer();
      dt.items.add(logoFile.current);
      logoInput.current.files = dt.files;
    }
    if (/nombre|direcci/i.test(r.error)) setStep(0);
  }
  const canNext = step === 0 ? name.trim().length >= 2 : step === 1 ? !!category : true;
  const fg = contrastText(color);

  return (
    <ActionForm action={action} onResult={onResult} className="mt-8">
      {/* Enter en los pasos 1 y 2 avanza en vez de enviar el formulario a medias */}
      <div
        onKeyDown={(e) => {
          if (e.key !== "Enter" || step === 2 || !(e.target instanceof HTMLInputElement)) return;
          e.preventDefault();
          if (canNext) setStep(step + 1);
        }}
      >
      <ol className="mb-8 grid grid-cols-3 gap-2" aria-label="Pasos">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <span className={cn("block h-1.5", i <= step ? "bg-accion" : "bg-relleno")} />
            <span className={cn("mt-2 block text-[13px]", i === step ? "font-bold text-texto" : "text-texto-2")}>
              <span className="tabular">{i + 1}.</span> {s}
            </span>
          </li>
        ))}
      </ol>

      <div ref={(el) => { stepRefs.current[0] = el; }} tabIndex={-1} aria-label={STEPS[0]} className={cn("flex flex-col gap-5 outline-none", step !== 0 && "hidden")}>
        <SlugPreview onName={setName} prefix={prefix} initialName={initial.tienda} />
        <Field label="WhatsApp del local (opcional)" htmlFor="whatsapp" hint="Con código de área, sin 0 ni 15. Ej: 2478 55 1234. Tus clientes te van a poder escribir directo.">
          <Input id="whatsapp" name="whatsapp" inputMode="tel" placeholder="2478 55 1234" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
        </Field>
      </div>

      <div ref={(el) => { stepRefs.current[1] = el; }} tabIndex={-1} aria-label={STEPS[1]} className={cn("flex flex-col gap-5 outline-none", step !== 1 && "hidden")}>
        <fieldset>
          <legend className="mb-3 text-[15px] font-semibold">¿Qué vende {name.trim() || "tu local"}?</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {verticals.map((v) => (
              <label key={v.id} className={cn("flex min-h-14 cursor-pointer flex-col justify-center rounded-lg border px-3 py-2 text-[14.5px] font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accion", category === v.id ? "border-accion bg-accion-suave font-bold shadow-[inset_0_0_0_1px_var(--color-accion)]" : "border-borde bg-superficie hover:border-borde-fuerte")}>
                <input type="radio" name="vertical" value={v.id} checked={category === v.id} onChange={() => setCategory(v.id)} className="sr-only" />
                {v.name}
                <span className="text-[12.5px] font-normal text-texto-2">{v.tagline}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {(() => {
          const delRubro = DEMOS.filter((d) => d.rubro === category);
          const lista = delRubro.length ? delRubro : DEMOS;
          return (
            <div className="text-[14.5px] text-texto-2">
              <p>{delRubro.length ? "Mirá cómo queda una tienda de tu rubro:" : "¿Querés ver cómo queda? Entrá a una tienda de muestra:"}</p>
              <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                {lista.map((d) => (
                  <li key={d.href}>
                    <a href={d.href} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center gap-1 font-semibold text-accion underline underline-offset-4">
                      {d.name} <ArrowUpRight className="h-4 w-4" aria-hidden /><span className="sr-only"> (se abre en otra pestaña)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          );
        })()}
        <div className="rounded-lg border border-borde bg-superficie px-4 py-3">
          <Toggle name="samples" checked={samples} onChange={setSamples} label="Cargar productos de ejemplo de tu rubro" hint="Así ves cómo queda tu tienda desde el primer minuto. Los borrás cuando quieras." />
        </div>
      </div>

      <div ref={(el) => { stepRefs.current[2] = el; }} tabIndex={-1} aria-label={STEPS[2]} className={cn("grid gap-6 outline-none sm:grid-cols-[1fr_220px]", step !== 2 && "hidden")}>
        <div className="flex flex-col gap-5">
          <fieldset>
            <legend className="mb-3 text-[15px] font-semibold">Color de tu marca</legend>
            <div className="flex flex-wrap gap-2">
              {COLORES_MARCA.map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)} aria-label={`Color ${c}`} aria-pressed={color === c} className={cn("h-11 w-11 rounded-lg border border-black/10", color === c && "ring-2 ring-texto ring-offset-2")} style={{ background: c }} />
              ))}
              <label className="flex h-11 items-center gap-2 rounded-lg border border-borde-fuerte bg-superficie pl-1.5 pr-3 text-[14px] font-semibold">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-8 cursor-pointer rounded-md border-0 bg-transparent p-0" />
                Otro
              </label>
            </div>
            <input type="hidden" name="primaryColor" value={color} />
            {initial.estilo && <input type="hidden" name="fontStyle" value={initial.estilo} />}
          </fieldset>
          <div>
            <p className="mb-1.5 text-[15px] font-semibold">Logo (opcional)</p>
            <label className="flex h-24 cursor-pointer items-center justify-center rounded-lg border-[1.5px] border-dashed border-borde-fuerte bg-fondo hover:border-accion">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" className="h-full w-full object-contain p-3" />
              ) : (
                <span className="flex items-center gap-2 text-[14px] font-semibold text-texto-2"><ImagePlus className="h-5 w-5" /> Subir logo</span>
              )}
              <input ref={logoInput} type="file" name="logo" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0] ?? null; logoFile.current = f; setLogo(f ? URL.createObjectURL(f) : null); }} />
            </label>
            <p className="mt-1.5 text-[13px] text-texto-2">PNG con fondo transparente queda mejor. Lo podés subir después.</p>
          </div>
        </div>
        <div aria-hidden>
          <p className="mb-2 text-[12px] text-texto-2">Así se ve</p>
          <div className="overflow-hidden rounded-xl border border-borde-fuerte bg-white text-t-ink">
            <div className="flex h-10 items-center border-b border-t-line px-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {logo ? <img src={logo} alt="" className="h-6 max-w-24 object-contain" /> : <span className="truncate text-[13px] font-bold">{name.trim() || "Tu tienda"}</span>}
            </div>
            <div className="px-3 py-5" style={{ background: color, color: fg }}>
              <p className="text-[16px] font-bold leading-tight">{name.trim() || "Tu tienda"}</p>
              <p className="mt-1 text-[11px] opacity-90">{verticals.find((v) => v.id === category)?.name ?? "Comprá online"}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 p-3">
              {[0, 1].map((i) => <div key={i} className="aspect-square rounded-lg bg-black/[0.045]" />)}
              <span className="col-span-2 flex h-8 items-center justify-center rounded-lg text-[12px] font-bold" style={{ background: color, color: fg }}>Agregar al carrito</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-borde pt-5">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft className="h-4 w-4" /> Atrás</Button>
        ) : <span />}
        {step < 2 ? (
          <Button type="button" disabled={!canNext} onClick={() => setStep(step + 1)}>Siguiente <ArrowRight className="h-4 w-4" /></Button>
        ) : (
          <SubmitButton size="lg" disabled={!armed} pendingText="Armando tu tienda…">Crear mi tienda</SubmitButton>
        )}
      </div>
      </div>
    </ActionForm>
  );
}
