"use client";
import { useRef, useState, useTransition } from "react";
import { FileSpreadsheet, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, buttonClass } from "@/components/ui";
import type { ImportRow } from "@/lib/product-import";
import { cn } from "@/lib/utils";
import { importAction } from "./actions";

const n = (k: number, one: string, many: string) => (k === 1 ? `1 ${one}` : `${k} ${many}`);

export function ImportForm() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [stock, setStock] = useState(false);
  const [result, setResult] = useState<{ applied: boolean; rows: ImportRow[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const send = (f: File, apply: boolean) => start(async () => {
    setError(null);
    const fd = new FormData();
    fd.set("file", f);
    if (apply) fd.set("apply", "1");
    if (stock) fd.set("stock", "on");
    const r = await importAction(fd).catch(() => ({ error: "No pudimos leer el archivo. Probá de nuevo." }));
    if ("error" in r) { setResult(null); return setError(r.error); }
    setResult(r);
    if (apply) toast.success("Planilla cargada");
  });
  const count = (a: ImportRow["action"]) => result?.rows.filter((r) => r.action === a).length ?? 0;
  const news = count("new"), updates = count("update"), bad = count("error");

  return (
    <Card>
      <CardHeader title="Cargar una planilla" description="Primero la revisamos y te mostramos qué va a pasar. Recién después se guarda." />
      <div className="flex flex-col gap-5 p-5">
        {error ? <p role="alert" className="rounded-lg bg-bad-soft px-3.5 py-3 text-[15px] font-medium text-bad">{error}</p> : null}
        <input
          ref={input} type="file" accept=".csv,text/csv,.txt,.tsv" className="hidden" aria-label="Archivo de la planilla"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) { setFile(f); setResult(null); send(f, false); } }}
        />
        <button type="button" disabled={pending} onClick={() => input.current?.click()} className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-borde-fuerte px-4 py-5 font-semibold transition-colors hover:border-accion">
          {pending ? <Loader2 className="h-7 w-7 animate-spin" /> : <FileSpreadsheet className="h-7 w-7" strokeWidth={1.6} />}
          {pending ? (result ? "Guardando productos…" : "Revisando la planilla…") : file ? `${file.name}. Tocá para elegir otra` : "Elegir el archivo CSV"}
        </button>

        {result ? (
          <div>
            <p className="text-[18px] font-bold">
              {result.applied
                ? [news ? `${n(news, "producto creado", "productos creados")}` : "", updates ? n(updates, "actualizado", "actualizados") : ""].filter(Boolean).join(" y ") || "No se guardó ningún producto"
                : [news ? `Se ${news === 1 ? "crea" : "crean"} ${n(news, "producto", "productos")}` : "", updates ? `se ${updates === 1 ? "actualiza" : "actualizan"} ${updates}` : ""].filter(Boolean).join(" y ") || "No hay nada para guardar"}
              {bad ? <span className="text-bad"> · {n(bad, "con un problema", "con problemas")}</span> : null}
            </p>
            {bad && !result.applied ? <p className="mt-1 text-texto-2">Los que tienen problemas no se guardan. Podés corregir la planilla y elegirla de nuevo, o seguir con el resto.</p> : null}
            <ul className="mt-3 max-h-[400px] divide-y divide-borde overflow-y-auto rounded-lg border border-borde">
              {[...result.rows].sort((a, b) => Number(b.action === "error") - Number(a.action === "error")).slice(0, 300).map((r) => (
                <li key={r.line} className="flex flex-wrap justify-between gap-x-4 px-4 py-2.5">
                  <span className="min-w-0 truncate font-medium">{r.name}</span>
                  <span className={cn("text-[14.5px]", r.action === "error" ? "font-medium text-bad" : "text-texto-2")}>{r.message}</span>
                </li>
              ))}
            </ul>
            {!result.applied && updates ? (
              <label className="mt-4 flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={stock} onChange={(e) => setStock(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[var(--color-accion)]" />
                <span><b className="block font-semibold">Cambiar también el stock de los que ya existen</b><span className="text-[14px] text-texto-2">Dejalo sin marcar si vendiste algo después de bajar la planilla: se pisarían esas ventas.</span></span>
              </label>
            ) : null}
            {!result.applied && news + updates > 0 ? (
              <button type="button" disabled={pending} onClick={() => send(file!, true)} className={buttonClass("primary", "lg", "mt-5 max-sm:w-full")}>
                {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : null} Guardar {n(news + updates, "producto", "productos")}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
