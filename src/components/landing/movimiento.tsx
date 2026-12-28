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
 * Ruta de reparto atada al scroll: la camioneta ([data-auto]) cruza de punta a punta, las ruedas giran,
 * la carrocería se hamaca y cada parada ([data-parada]) se enciende cuando la trompa la pasa.
 * Sin JavaScript o con movimiento reducido, la camioneta queda estacionada y todas las paradas encendidas.
 */
export function Ruta({ children, className }: { children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`not ${SIN_MOVIMIENTO}`, () => {
      const c = caja.current!;
      const auto = c.querySelector<HTMLElement>("[data-auto]")!;
      const carroceria = c.querySelectorAll<Element>("[data-carroceria]");
      const ruedas = c.querySelectorAll<SVGGElement>("[data-rueda]");
      const paradas = Array.from(c.querySelectorAll<HTMLElement>("[data-parada]"));
      let centros: number[] = [];
      const medir = () => {
        const r = c.getBoundingClientRect();
        centros = paradas.map((p) => { const b = p.getBoundingClientRect(); return b.left + b.width / 2 - r.left; });
      };
      c.dataset.ruta = "viva";
      // La camioneta arranca afuera a la izquierda (left: 0 menos su ancho) y termina afuera a la derecha.
      const desde = () => -auto.offsetWidth - auto.offsetLeft;
      const hasta = () => c.clientWidth - auto.offsetLeft;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: c, start: "top 90%", end: "bottom 10%", scrub: 0.8, invalidateOnRefresh: true, onRefresh: medir,
        },
        // En el tween y no en el scroll: con scrub la camioneta llega un poco después que la rueda del mouse.
        onUpdate: () => {
          const trompa = auto.offsetLeft + Number(gsap.getProperty(auto, "x")) + auto.offsetWidth * 0.92;
          paradas.forEach((p, i) => p.toggleAttribute("data-pasada", trompa >= centros[i]));
        },
      });
      tl.fromTo(auto, { x: desde }, { x: hasta, ease: "none", duration: 1 }, 0)
        .fromTo(ruedas, { rotate: 0 }, { rotate: 1440, ease: "none", duration: 1, transformOrigin: "50% 50%" }, 0);
      if (carroceria.length) tl.fromTo(carroceria, { y: 0 }, { y: -2.5, ease: "sine.inOut", repeat: 13, yoyo: true, duration: 1 / 14 }, 0);
      medir();
      return () => { delete c.dataset.ruta; paradas.forEach((p) => p.removeAttribute("data-pasada")); };
    });
  }, { scope: caja });
  return <div ref={caja} className={className}>{children}</div>;
}
