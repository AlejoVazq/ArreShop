import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { BRAND } from "@/lib/brand";

const COLS: { t: string; l: [string, string][] }[] = [
  { t: "Producto", l: [["Cómo funciona", "/#producto"], ["Precios", "/#precios"], ["Mapa de locales", "/mapa"]] },
  { t: "Tiendas demo", l: [["SIESTA, ropa", "/ropa-de-muestra"], ["La Esquina", "/la-esquina"], ["Vivero de muestra", "/vivero-de-muestra"], ["Raíz Grow", "/growshop-de-muestra"]] },
  { t: "Tu cuenta", l: [["Crear mi tienda", "/registro"], ["Ingresar", "/login"], ["Preguntas", "/#preguntas"]] },
];

export function SiteFooter() {
  return (
    <footer className="bg-superficie">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-texto-2">Tiendas online para los comercios de Arrecifes. Abono fijo, 0% de comisión por venta.</p>
        </div>
        {COLS.map((c) => (
          <div key={c.t}>
            <h2 className="text-[15px] font-bold">{c.t}</h2>
            <ul className="mt-2 text-[15px] text-texto-2">
              {c.l.map(([label, href]) => <li key={href}><Link href={href} className="inline-flex min-h-10 items-center hover:text-texto hover:underline">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-borde">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 px-4 py-3 text-[14px] text-texto-2 sm:px-8">
          <p className="py-2">© {new Date().getFullYear()} {BRAND.name}. Hecho para los comercios de nuestra ciudad.</p>
          <p className="flex gap-6">
            <Link href="/terminos" className="inline-flex min-h-10 items-center hover:text-texto hover:underline">Términos</Link>
            <Link href="/privacidad" className="inline-flex min-h-10 items-center hover:text-texto hover:underline">Privacidad</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
