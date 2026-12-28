"use client";
import { useEffect } from "react";

export const refKey = (slug: string) => `mt_ref_${slug}`;

/** Guarda el código del link de referido (?ref=CODE) para usarlo en el checkout. */
export function RefCapture({ slug }: { slug: string }) {
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref && /^[A-Za-z0-9]{4,20}$/.test(ref)) try { localStorage.setItem(refKey(slug), ref.toUpperCase()); } catch {}
  }, [slug]);
  return null;
}
