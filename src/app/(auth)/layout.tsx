import Link from "next/link";
import { Logo } from "@/components/brand/logo";

/** Ingreso: el formulario de un lado y una vidriera del otro. En el celular queda solo el formulario. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-superficie text-texto lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Link href="/" aria-label="Inicio" className="self-start py-2"><Logo /></Link>
        <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">{children}</main>
      </div>
      <div className="hidden bg-[#1d7a45] p-7 lg:block" aria-hidden>
        <div className="vidrio h-full rounded-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/fotos/vivero-plantas-en-venta.jpg" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        </div>
      </div>
    </div>
  );
}
