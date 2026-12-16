import Link from "next/link";

const SHOPS = [
  { name: "SIESTA", kind: "Ropa", href: "/ropa-de-muestra", photo: "/fotos/ropa/remera-tres-de-la-tarde-negro.jpg", bg: "#ff4b1f", ink: "#151515" },
  { name: "Vivero de muestra", kind: "Plantas", href: "/vivero-de-muestra", photo: "/fotos/lavanda-maceta-barro.jpg", bg: "#1d7a45", ink: "#ffffff" },
  { name: "Raíz Grow", kind: "Growshop", href: "/growshop-de-muestra", photo: "/fotos/hidroponia-plantines.jpg", bg: "#5b2bd9", ink: "#ffffff" },
];

/** Una cuadra de vidrieras: las tiendas de muestra, para entrar y probar. */
export function Vidrieras() {
  return (
    <ul className="grid sm:grid-cols-3" aria-label="Tiendas de muestra">
      {SHOPS.map((s) => (
        <li key={s.href} className="flex" style={{ background: s.bg, color: s.ink }}>
          <Link href={s.href} className="flex min-w-0 flex-1 flex-col p-3 pb-0 outline-offset-[-6px] focus-visible:outline-current sm:p-4 sm:pb-0">
            <span className="vidrio block aspect-[5/4] rounded-md bg-white sm:aspect-[4/5] lg:aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.photo} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            </span>
            <span className="flex min-h-16 flex-wrap items-center justify-between gap-x-3 py-2.5">
              <span className="text-[19px] font-bold leading-tight sm:text-[21px]">{s.name}</span>
              <span className="text-[15px]">{s.kind}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
