"use client";
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { COLORES_MARCA } from "@/lib/color";
import { cn } from "@/lib/utils";

/** Lo que se escribe en el armador viaja al resto de la portada: la camioneta y el cierre se rotulan con eso. */
type Local = { nombre: string; color: string; setNombre: (v: string) => void; setColor: (v: string) => void };
const Ctx = createContext<Local>({ nombre: "", color: COLORES_MARCA[0], setNombre: () => {}, setColor: () => {} });

export function LocalProvider({ children }: { children: ReactNode }) {
  const [nombre, setNombre] = useState("");
  const [color, setColor] = useState(COLORES_MARCA[0]);
  return <Ctx.Provider value={{ nombre, color, setNombre, setColor }}>{children}</Ctx.Provider>;
}
export const useLocal = () => useContext(Ctx);

/** El nombre del local o "Tu local" si todavía no escribió nada. */
export function NombreLocal({ vacio = "Tu local" }: { vacio?: string }) {
  const { nombre } = useLocal();
  return <>{nombre.trim() || vacio}</>;
}

/**
 * Texto rotulado en vinilo: una capa de color y otra desplazada detrás (--contorno).
 * La pasada de espátula se repite cuando el texto deja de cambiar, y con `alVer` recién cuando entra en pantalla.
 */
export function Rotulo({ texto, contorno, className, style, alVer = false, as: Tag = "span" }: {
  texto: string; contorno?: string; className?: string; style?: CSSProperties; alVer?: boolean; as?: "span" | "p" | "h2";
}) {
  const ref = useRef<HTMLElement>(null);
  const [pasada, setPasada] = useState(0);
  const [visto, setVisto] = useState(!alVer);
  const [listo, setListo] = useState(false); // sin JavaScript el texto se ve: recién montado se esconde para la pasada
  const primera = useRef(true);

  useEffect(() => {
    setListo(true);
    if (!alVer || !ref.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.3 });
    // Se observa al contenedor: Chrome tiene en cuenta el clip-path del propio rótulo, que arranca en cero.
    io.observe(ref.current.parentElement ?? ref.current);
    return () => io.disconnect();
  }, [alVer]);

  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    const t = setTimeout(() => setPasada((n) => n + 1), 450);
    return () => clearTimeout(t);
  }, [texto]);

  return (
    <Tag
      ref={ref as never}
      key={pasada}
      data-texto={texto}
      style={{ ...style, ["--contorno" as string]: contorno }}
      className={cn("rotulo block", alVer && listo && "plotea-espera", visto && "plotea", className)}
    >
      {texto}
    </Tag>
  );
}
