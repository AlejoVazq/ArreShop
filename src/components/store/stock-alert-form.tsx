"use client";
import { useEffect, useState, useTransition } from "react";
import { BellRing, Check, Loader2 } from "lucide-react";
import { subscribeStockAlertAction } from "@/app/[store]/stock-alert-actions";
import { outlineBtn } from "./styles";
import { cn } from "@/lib/utils";

/** "Avisame cuando haya stock" para las variantes agotadas del producto. */
export function StockAlertFormView({ storeSlug, variants }: { storeSlug: string; variants: { id: string; title: string }[] }) {
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [email, setEmail] = useState("");
  useEffect(() => {
    try { setEmail((e) => e || ((JSON.parse(localStorage.getItem("mt_buyer") ?? "{}") as { email?: string }).email ?? "")); } catch {}
  }, []);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!variants.length) return null;
  const field = "h-11 min-w-0 rounded-[6px] border border-t-line bg-white px-3 text-[16px] outline-none focus:border-t-ink";

  return (
    <div className="mt-6 rounded-[6px] border border-t-line p-4">
      {done ? (
        <p className="flex items-center gap-2 font-semibold"><Check className="h-5 w-5 text-ok" /> Listo, te avisamos por email cuando vuelva.</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              setError(null);
              const r = await subscribeStockAlertAction(storeSlug, variantId, email);
              if ("error" in r) setError(r.error);
              else setDone(true);
            });
          }}
          className="flex flex-col gap-3"
        >
          <p className="flex items-center gap-2 font-semibold"><BellRing className="h-5 w-5" strokeWidth={1.75} /> ¿Se agotó? Te avisamos cuando vuelva</p>
          {variants.length > 1 ? (
            <select aria-label="Variante" value={variantId} onChange={(e) => setVariantId(e.target.value)} className={field}>
              {variants.map((v) => <option key={v.id} value={v.id}>{v.title}</option>)}
            </select>
          ) : null}
          <div className="flex gap-2">
            <input type="email" required autoComplete="email" placeholder="Tu email" aria-label="Tu email" value={email} onChange={(e) => setEmail(e.target.value)} className={cn(field, "flex-1")} />
            <button disabled={pending} className={cn(outlineBtn, "h-11 shrink-0")}>{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Avisame</button>
          </div>
          {error ? <p role="alert" className="text-[14px] font-medium text-bad">{error}</p> : null}
        </form>
      )}
    </div>
  );
}
