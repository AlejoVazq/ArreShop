import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Deriva } from "./movimiento";

const SHOPS = [
  { name: "SIESTA", kind: "Ropa", href: "/ropa-de-muestra", photo: "/fotos/ropa/remera-tres-de-la-tarde-negro.jpg?v=2", bg: "#c6f432", ink: "#14161b", contorno: "#a3c71b" },
  { name: "La Esquina", kind: "Almacén", href: "/la-esquina", photo: "/fotos/almacen/frutos-secos.jpg", bg: "#ffffff", ink: "#14161b", contorno: "#d6d9df" },
  { name: "Vivero de muestra", kind: "Plantas", href: "/vivero-de-muestra", photo: "/fotos/lavanda-maceta-barro.jpg", bg: "#c6f432", ink: "#14161b", contorno: "#a3c71b" },
  { name: "Raíz Grow", kind: "Growshop", href: "/growshop-de-muestra", photo: "/fotos/hidroponia-plantines.jpg", bg: "#ffffff", ink: "#14161b", contorno: "#d6d9df" },
];

/** Una cuadra de locales: las tiendas de muestra, cada una con su frente rotulado, para entrar y probar. */
export function Vidrieras() {
  return (
    <Deriva className="snap-x snap-mandatory overflow-x-auto scroll-px-4 sin-barra sm:scroll-px-8 lg:snap-none lg:overflow-hidden">
      <ul className="flex w-max gap-3 px-4 pb-2 sm:gap-4 sm:px-8 lg:px-[max(2rem,calc((100vw-1440px)/2+2rem))]" aria-label="Tiendas de muestra">
        {SHOPS.map((s) => (
          <li key={s.href} className="w-[78vw] max-w-[440px] shrink-0 snap-start sm:w-[46vw] lg:w-[34vw] lg:max-w-[520px]">
            <Link href={s.href} className="group flex flex-col overflow-hidden rounded-[16px] bg-asfalto text-white outline-offset-4 focus-visible:outline-texto">
              <span className="flex h-[92px] items-center px-5 sm:h-[110px]" style={{ background: s.bg, color: s.ink }}>
                <span data-texto={s.name} className="rotulo text-[clamp(1.9rem,3.2vw,2.9rem)]" style={{ ["--contorno" as string]: s.contorno }}>{s.name}</span>
              </span>
              <span className="vidrio relative m-3 mb-0 block aspect-[4/5] overflow-hidden rounded-[8px] bg-asfalto-2 sm:aspect-[5/6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-(--ease-out-expo) group-hover:scale-[1.03]" />
              </span>
              <span className="flex min-h-16 items-center justify-between gap-3 px-5 py-3">
                <span className="text-[16px] text-niebla">{s.kind} · tienda de muestra</span>
                <span className="inline-flex items-center gap-1.5 font-display text-[16px] font-bold">Entrar <ArrowRight className="h-4 w-4 transition-transform duration-(--t-medio) ease-(--ease-out-expo) group-hover:translate-x-1" /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Deriva>
  );
}
