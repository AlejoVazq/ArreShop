"use client";
import { useState, type ReactNode } from "react";
import { buttonClass } from "@/components/ui";

/** Confirmación en dos toques, sin diálogos del navegador. */
export function ConfirmButton({ children, message, variant = "danger" }: { children: ReactNode; message: string; variant?: "danger" | "secondary" }) {
  const [armed, setArmed] = useState(false);
  if (!armed)
    return (
      <button type="button" className={buttonClass(variant)} onClick={() => setArmed(true)}>
        {children}
      </button>
    );
  return (
    <span className="flex flex-wrap items-center gap-2 rounded-[4px] bg-bad-soft px-3 py-1.5 text-[14px] text-bad">
      <span className="font-medium">{message}</span>
      <button type="submit" className="rounded-md bg-bad px-2.5 py-1 font-semibold text-white">
        Sí, confirmar
      </button>
      <button type="button" className="font-semibold underline" onClick={() => setArmed(false)}>
        No
      </button>
    </span>
  );
}
