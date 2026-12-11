"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { LoyaltyCode, type LoyaltySession } from "@/components/store/loyalty-code";

export function PointsLookup({ storeSlug }: { storeSlug: string }) {
  const [s, setS] = useState<LoyaltySession | null>(null);
  const [copied, setCopied] = useState(false);
  if (!s) return <LoyaltyCode storeSlug={storeSlug} onVerified={(r) => setS(r)} />;
  const link = `${window.location.origin}/${storeSlug}?ref=${s.referralCode}`;
  return (
    <div>
      <p className="text-[14px] text-t-ink-2">Tu saldo</p>
      <p className="tabular text-[40px] font-bold leading-tight">{s.balance} <span className="text-[18px] font-semibold">puntos</span></p>
      <p className="mt-6 font-semibold">Tu link para invitar</p>
      <div className="mt-2 flex gap-2">
        <input readOnly value={link} aria-label="Link para invitar" className="h-11 min-w-0 flex-1 rounded-[6px] border border-t-line bg-t-soft px-3 text-[15px]" onFocus={(e) => e.currentTarget.select()} />
        <button
          type="button"
          onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {} }}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[6px] border-[1.5px] border-t-ink px-4 text-[14px] font-bold hover:bg-t-soft"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
    </div>
  );
}
