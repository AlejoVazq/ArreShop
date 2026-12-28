"use client";
import { useActionState } from "react";
import { Check } from "lucide-react";
import { brandBtn } from "@/components/store/styles";
import { withdrawalAction } from "./actions";

const input = "mt-1.5 h-12 w-full rounded-[6px] border border-t-line-strong bg-white px-3.5 text-[16px] outline-none focus:border-t-ink focus:ring-1 focus:ring-t-ink";

export function WithdrawalForm({ slug, order }: { slug: string; order: string }) {
  const [state, action, pending] = useActionState(withdrawalAction.bind(null, slug), null);
  if (state?.code)
    return (
      <div role="status" className="mt-8 border-t border-t-line pt-6">
        <p className="flex items-center gap-2 text-[19px] font-bold"><Check className="h-5 w-5" strokeWidth={3} /> Recibimos tu pedido</p>
        <p className="mt-3 text-[16px]">Tu código de trámite es:</p>
        <p className="mt-1 select-all text-[34px] font-bold leading-tight tracking-[-0.01em]">{state.code}</p>
        <p className="mt-3 text-[15.5px] text-t-ink-2">Guardalo o sacale una captura. El comercio te va a contactar para coordinar la devolución.</p>
      </div>
    );
  return (
    <form action={action} className="mt-8 flex flex-col gap-4 text-[15px] font-semibold">
      {state?.error ? <p role="alert" className="rounded-[6px] bg-bad-soft px-4 py-3 text-bad">{state.error}</p> : null}
      <label>Nombre y apellido<input name="name" autoComplete="name" required className={input} /></label>
      <label>Email<input name="email" type="email" autoComplete="email" required className={input} /></label>
      <label>Teléfono (opcional)<input name="phone" type="tel" autoComplete="tel" className={input} /></label>
      <label>Número de pedido (si lo tenés)<input name="orderNumber" inputMode="numeric" defaultValue={order} className={input} /></label>
      <label>Algo que quieras contarnos (opcional)<textarea name="reason" rows={3} maxLength={1000} className={`${input} h-auto py-3`} /></label>
      <button disabled={pending} className={`${brandBtn} mt-2`}>{pending ? "Enviando…" : "Quiero devolver mi compra"}</button>
    </form>
  );
}
