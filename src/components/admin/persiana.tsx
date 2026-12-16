"use client";
import { useEffect } from "react";

/** Festejo del alta: la persiana se levanta y deja ver el título. Arranca con la página arriba de todo. */
export function Persiana() {
  useEffect(() => {
    const id = requestAnimationFrame(() => window.scrollTo(0, 0));
    return () => cancelAnimationFrame(id);
  }, []);
  return <span className="persiana" aria-hidden />;
}
