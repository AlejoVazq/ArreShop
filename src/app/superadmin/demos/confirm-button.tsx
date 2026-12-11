"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass } from "@/components/ui";

/** Botón con confirmación en línea (sin diálogos del navegador): primero pregunta, después ejecuta. */
export function ConfirmButton({ label, confirmLabel, question, danger }: { label: string; confirmLabel: string; question: string; danger?: boolean }) {
  const [asking, setAsking] = useState(false);
  const { pending } = useFormStatus();
  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} className={buttonClass(danger ? "ghost" : "secondary", "sm", danger ? "text-bad" : undefined)}>
        {label}
      </button>
    );
  return (
    <span className="flex flex-wrap items-center gap-2 text-[13.5px]" role="group" aria-label={question}>
      <span className="font-semibold">{question}</span>
      <button type="submit" disabled={pending} className={buttonClass(danger ? "danger" : "primary", "sm")}>{pending ? "…" : confirmLabel}</button>
      <button type="button" onClick={() => setAsking(false)} className={buttonClass("ghost", "sm")}>No</button>
    </span>
  );
}
