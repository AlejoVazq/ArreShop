import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export const metadata = { title: "No encontramos esta página" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-asfalto text-white">
      <div className="px-4 py-5 sm:px-8"><Link href="/" aria-label="ArreShop, inicio" className="inline-flex min-h-11 items-center"><Logo tone="light" /></Link></div>
      <main className="flex flex-1 flex-col justify-center px-4 pb-24 sm:px-8">
        <h1 data-texto="Acá no hay ningún local" className="rotulo plotea max-w-[11ch] text-[clamp(3rem,9vw,8rem)] text-lima [--contorno:#2c313b]">Acá no hay ningún local</h1>
        <p className="mt-5 max-w-[42ch] text-[18px] leading-relaxed text-niebla">Puede que el enlace tenga un error o que la tienda haya cambiado de dirección.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/mapa" className="inline-flex h-13 items-center rounded-[10px] bg-lima px-6 font-display text-[17px] text-texto transition-transform active:scale-[0.97]">Ver los locales en el mapa</Link>
          <Link href="/" className="inline-flex h-13 items-center px-3 text-[17px] font-bold underline underline-offset-4">Ir al inicio</Link>
        </div>
      </main>
    </div>
  );
}
