import Link from "next/link";
import { Logo } from "@/components/brand/logo";

/** Auth en el plano: las manzanas de fondo y el formulario en el recuadro de referencias. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="plano-surface relative flex min-h-dvh flex-col overflow-hidden px-4 py-6 sm:px-8">
      <div className="pointer-events-none absolute left-[78%] top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block" aria-hidden>
        <div className="zona grid h-[460px] w-[460px] place-items-center rounded-full">
          <span className="h-10 w-10 bg-verde" />
        </div>
      </div>
      <Link href="/" aria-label="Inicio" className="relative self-start rounded-[4px] bg-papel/90 px-3 py-2">
        <Logo />
      </Link>
      <main className="relative flex flex-1 items-center py-8 lg:pl-[6vw]">
        <div className="recuadro w-full max-w-[440px] px-6 py-8 sm:px-9 sm:py-10">{children}</div>
      </main>
      <p className="relative rounded-[2px] self-start bg-papel/90 px-2 py-1 text-[12.5px] text-tinta-2">Tienda online con 0% de comisión por venta. Mapa ilustrativo.</p>
    </div>
  );
}
