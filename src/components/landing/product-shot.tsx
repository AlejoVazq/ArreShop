import { Home, Package, ShoppingBag, Users } from "lucide-react";
import { Logo } from "@/components/brand/logo";

/** Vista del panel dibujada en HTML para el hero. Valores ilustrativos, rotulados como tales. */
const BARRAS = [38, 52, 44, 70, 58, 86, 64];
const DIAS = ["L", "M", "M", "J", "V", "S", "D"];
const PEDIDOS = [
  { n: 1043, c: "Marta G.", t: "$ 18.450", s: "Pagado", tone: "bg-ok-soft text-ok" },
  { n: 1042, c: "Lucas P.", t: "$ 7.900", s: "Para retirar", tone: "bg-zona text-verde-osc" },
  { n: 1041, c: "Ana R.", t: "$ 32.100", s: "En camino", tone: "bg-warn-soft text-warn" },
];

export function ProductShot() {
  return (
    <div className="relative" aria-label="Vista del panel de ArreShop con datos de ejemplo" role="img">
      <div className="overflow-hidden rounded-[8px] border border-tinta/15 bg-papel shadow-[0_40px_80px_-30px_rgb(29_42_36/0.45),0_4px_14px_rgb(29_42_36/0.08)]">
        {/* Barra de ventana */}
        <div className="flex h-9 items-center gap-2 border-b border-filete bg-papel-2 px-3">
          <span className="h-2.5 w-2.5 rounded-full bg-filete" />
          <span className="h-2.5 w-2.5 rounded-full bg-filete" />
          <span className="h-2.5 w-2.5 rounded-full bg-filete" />
          <span className="mx-auto rounded-[3px] bg-papel px-3 py-0.5 text-[11px] text-tinta-2">vaztech.com.ar/admin</span>
        </div>
        <div className="grid grid-cols-[132px_1fr] max-sm:grid-cols-1">
          <aside className="border-r border-filete bg-papel p-3 max-sm:hidden">
            <Logo className="scale-[0.8] origin-left" />
            <ul className="mt-4 grid gap-0.5 text-[12px] font-medium">
              {[
                { i: Home, l: "Inicio", a: true },
                { i: ShoppingBag, l: "Pedidos" },
                { i: Package, l: "Productos" },
                { i: Users, l: "Clientes" },
              ].map(({ i: I, l, a }) => (
                <li key={l} className={a ? "flex items-center gap-2 rounded-[3px] bg-verde px-2 py-1.5 text-white" : "flex items-center gap-2 px-2 py-1.5 text-tinta-2"}>
                  <I className="h-3.5 w-3.5" /> {l}
                </li>
              ))}
            </ul>
          </aside>
          <div className="bg-papel-2 p-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold text-tinta-2">Ventas de la semana</p>
                <p className="tabular font-display text-[28px] leading-none">$ 412.380</p>
              </div>
              <span className="rounded-[2px] bg-ok-soft px-1.5 py-0.5 text-[11px] font-bold text-ok">+18% vs. semana pasada</span>
            </div>
            <div className="mt-3 rounded-[6px] border border-filete bg-papel p-3">
              <div className="flex h-24 items-end gap-2">
                {BARRAS.map((h, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                    <div className={i === 5 ? "w-full rounded-t-[2px] bg-verde" : "w-full rounded-t-[2px] bg-manzana"} style={{ height: `${h}%` }} />
                    <span className="text-[10px] text-tinta-2">{DIAS[i]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 rounded-[6px] border border-filete bg-papel">
              <p className="border-b border-filete px-3 py-2 text-[11px] font-semibold text-tinta-2">Últimos pedidos</p>
              <ul className="divide-y divide-filete text-[12px]">
                {PEDIDOS.map((p) => (
                  <li key={p.n} className="flex items-center gap-3 px-3 py-2">
                    <span className="tabular font-semibold">#{p.n}</span>
                    <span className="flex-1 truncate text-tinta-2">{p.c}</span>
                    <span className="tabular font-semibold">{p.t}</span>
                    <span className={`rounded-[2px] px-1.5 py-0.5 text-[10.5px] font-bold ${p.tone}`}>{p.s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-2 text-right text-[12px] text-tinta-2">Datos de ejemplo</p>
    </div>
  );
}
