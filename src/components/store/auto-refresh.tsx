"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Refresca la página cada tantos segundos (para ver confirmaciones automáticas de pago). */
export function AutoRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds]);
  return null;
}
