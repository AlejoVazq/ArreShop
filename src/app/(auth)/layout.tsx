import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const CALCOS = ["Abierto las 24 hs", "0% de comisión", "Cobrás directo en tu cuenta"];

/** Ingreso: el formulario de un lado y una vidriera de noche del otro, rotulada. En el celular queda solo el formulario. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-fondo text-texto lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Link href="/" aria-label="Inicio" className="self-start py-2"><Logo /></Link>
        <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">{children}</main>
      </div>
      <div className="hidden p-3 lg:block" aria-hidden>
        <div className="vidriera-vidrio relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] bg-asfalto text-white [container-type:inline-size]">
          <div className="luz pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_60%_70%,rgb(255_236_200/0.14),transparent_70%)]" />
          <div className="relative p-10">
            <span data-texto="Tu local" className="rotulo plotea block text-[min(10rem,19cqw)] text-lima [--contorno:#2c313b] [animation-delay:200ms]">Tu local</span>
            <span data-texto="abre hoy" className="rotulo plotea mt-2 block text-[min(10rem,19cqw)] text-lima [--contorno:#2c313b] [animation-delay:450ms]">abre hoy</span>
          </div>
          <ul className="calco relative flex flex-wrap gap-x-8 gap-y-1 bg-lima px-10 py-4 text-texto [animation-delay:700ms]">
            {CALCOS.map((c) => <li key={c} className="font-display text-[16px] font-bold uppercase tracking-[0.02em]">{c}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
