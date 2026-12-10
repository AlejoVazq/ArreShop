import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <aside className="kraft-surface relative hidden overflow-hidden p-12 text-kraft-ink lg:flex lg:flex-col lg:justify-between">
        <Link href="/" aria-label="Inicio">
          <Logo />
        </Link>
        <div className="max-w-md">
          <p className="font-wide text-[44px] font-extrabold leading-[1.02] tracking-[-0.03em] text-char">
            Lo que vendés,
            <br />
            es tuyo.
          </p>
          <p className="mt-4 text-lg text-kraft-ink/90">Tienda online propia, cobros directo a tu cuenta y cero comisión por venta.</p>
        </div>
        <span className="stamp stamp-land absolute right-14 top-40 text-[22px] text-ink" style={{ ["--stamp-rot" as string]: "-9deg" }}>
          0% comisión
          <span className="text-[11px] font-bold tracking-[0.12em]">por venta</span>
        </span>
        <p className="text-sm text-kraft-ink/80">Hecho para comercios de barrio.</p>
      </aside>
      <main className="flex flex-col bg-paper px-6 py-8 sm:px-12">
        <Link href="/" className="lg:hidden" aria-label="Inicio">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</div>
      </main>
    </div>
  );
}
