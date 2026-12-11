import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { requireSuperadmin } from "@/lib/auth";

export const metadata = { title: "Superadmin" };

export default async function SuperLayout({ children }: { children: React.ReactNode }) {
  await requireSuperadmin();
  return (
    <div className="min-h-dvh bg-papel-2">
      <header className="border-b border-filete bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-8">
          <Logo />
          <span className="rounded-[4px] bg-tinta px-2 py-0.5 text-[12px] font-bold text-white">Superadmin</span>
          <nav className="flex gap-4 text-[14.5px] font-semibold">
            <Link href="/superadmin" className="hover:text-verde">Tiendas</Link>
            <Link href="/superadmin/planes" className="hover:text-verde">Planes</Link>
            <Link href="/superadmin/demos" className="hover:text-verde">Demos</Link>
          </nav>
          <form action="/salir" method="post" className="ml-auto">
            <button className="text-[14px] font-semibold text-tinta-2 hover:text-tinta">Salir</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
