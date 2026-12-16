import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { requireSuperadmin } from "@/lib/auth";

export const metadata = { title: "Superadmin" };

export default async function SuperLayout({ children }: { children: React.ReactNode }) {
  await requireSuperadmin();
  return (
    <div className="panel min-h-dvh bg-fondo">
      <header className="border-b border-borde bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-8">
          <Logo />
          <span className="rounded-lg bg-texto px-2 py-0.5 text-[12px] font-bold text-white">Superadmin</span>
          <nav className="flex gap-4 text-[14.5px] font-semibold">
            <Link href="/superadmin" className="hover:text-accion">Tiendas</Link>
            <Link href="/superadmin/planes" className="hover:text-accion">Planes</Link>
            <Link href="/superadmin/demos" className="hover:text-accion">Demos</Link>
          </nav>
          <form action="/salir" method="post" className="ml-auto">
            <button className="text-[14px] font-semibold text-texto-2 hover:text-texto">Salir</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
