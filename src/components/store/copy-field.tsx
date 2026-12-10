"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyField({ label, value, display, big }: { label: string; value: string; display?: string; big?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-black/10">
      <div className="min-w-0">
        <p className="text-[12.5px] font-semibold uppercase tracking-wide text-black/50">{label}</p>
        <p className={big ? "tabular text-[24px] font-bold" : "tabular break-all text-[16px] font-semibold"}>{display ?? value}</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setOk(true);
          setTimeout(() => setOk(false), 1600);
        }}
        className="flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[14px] font-bold"
        style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}
      >
        {ok ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {ok ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}
