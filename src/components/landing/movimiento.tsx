"use client";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SIN_MOVIMIENTO = "(prefers-reduced-motion: reduce)";

/**
 * Fila más ancha que la pantalla que se corre de costado mientras se baja (solo en compu).
 * En el celular la fila se desliza con el dedo; con movimiento reducido queda quieta y se desliza igual.
 */
export function Deriva({ children, className }: { children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`(min-width: 1024px) and (not ${SIN_MOVIMIENTO})`, () => {
      const fila = caja.current!.firstElementChild as HTMLElement;
      gsap.fromTo(fila, { x: 0 }, {
        x: () => -(fila.scrollWidth - caja.current!.clientWidth),
        ease: "none",
        scrollTrigger: { trigger: caja.current, start: "top 85%", end: "bottom 15%", scrub: 0.6, invalidateOnRefresh: true },
      });
    });
  }, { scope: caja });
  return <div ref={caja} className={className}>{children}</div>;
}

/**
 * Camioneta que cruza la sección atada al scroll: entra por la izquierda, sale por la derecha y las ruedas giran.
 * Sin JavaScript o con movimiento reducido, queda estacionada en el medio.
 */
export function Cruce({ children, className }: { children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`not ${SIN_MOVIMIENTO}`, () => {
      const auto = caja.current!.querySelector<HTMLElement>("[data-auto]")!;
      const ruedas = caja.current!.querySelectorAll<SVGGElement>("[data-rueda]");
      const tl = gsap.timeline({ scrollTrigger: { trigger: caja.current, start: "top bottom", end: "bottom top", scrub: 0.8 } });
      tl.fromTo(auto, { xPercent: -95 }, { xPercent: 95, ease: "none" }, 0)
        .fromTo(ruedas, { rotate: 0 }, { rotate: 900, ease: "none", transformOrigin: "50% 50%" }, 0);
    });
  }, { scope: caja });
  return <div ref={caja} className={className}>{children}</div>;
}
