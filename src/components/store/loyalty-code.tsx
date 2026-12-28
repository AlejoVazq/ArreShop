"use client";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { requestLoyaltyCodeAction, verifyLoyaltyCodeAction } from "@/app/[store]/checkout-actions";
import { outlineBtn } from "./styles";
import { cn } from "@/lib/utils";

export type LoyaltySession = { balance: number; token: string; referralCode: string };

/** Pide el código por email y lo verifica. `email` fijo (checkout) o editable (página de puntos). */
export function LoyaltyCode({ storeSlug, email: fixedEmail, onVerified }: { storeSlug: string; email?: string; onVerified: (s: LoyaltySession, email: string) => void }) {
  const [email, setEmail] = useState(fixedEmail ?? "");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const mail = fixedEmail ?? email;
  const field = "h-11 w-full rounded-[6px] border border-t-line bg-white px-3 text-[16px] outline-none focus:border-t-ink";

  return (
    <div className="flex flex-col gap-3">
      {fixedEmail === undefined ? (
        <label className="flex flex-col gap-1.5 text-[14px] font-semibold">
          Tu email
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </label>
      ) : null}
      {sent ? (
        <>
          <p className="text-[14px] text-t-ink-2">Si <b className="text-t-ink">{mail}</b> compró en la tienda, le mandamos un código de 6 números. Vence en 15 minutos.</p>
          <div className="flex gap-2">
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" aria-label="Código de 6 números" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={cn(field, "tabular max-w-[9rem] tracking-[0.2em]")} />
            <button
              type="button"
              disabled={pending || code.length !== 6}
              onClick={() => start(async () => {
                setError(null);
                const r = await verifyLoyaltyCodeAction(storeSlug, mail, code);
                if ("error" in r) setError(r.error);
                else onVerified(r, mail.trim().toLowerCase());
              })}
              className={cn(outlineBtn, "h-11")}
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Confirmar
            </button>
          </div>
          <button type="button" onClick={() => { setSent(false); setCode(""); }} className="self-start text-[13.5px] font-semibold underline underline-offset-4">Mandar otro código</button>
        </>
      ) : (
        <button
          type="button"
          disabled={pending || !/^\S+@\S+\.\S+$/.test(mail.trim())}
          onClick={() => start(async () => {
            setError(null);
            const r = await requestLoyaltyCodeAction(storeSlug, mail);
            if ("error" in r) setError(r.error);
            else setSent(true);
          })}
          className={cn(outlineBtn, "h-11 self-start")}
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Mandarme el código
        </button>
      )}
      {error ? <p role="alert" className="text-[14px] font-medium text-bad">{error}</p> : null}
    </div>
  );
}
