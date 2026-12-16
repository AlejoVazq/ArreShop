import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SavingsCalculator } from "@/components/landing/savings-calculator";
import { SiteHeader } from "@/components/landing/site-header";
import { Vidrieras } from "@/components/landing/vidrieras";
import { MapaCliente } from "@/components/mapa/mapa-cliente";
import { localesDelMapa, teselasOSM } from "@/lib/mapa";
import { preconnect } from "react-dom";
import { db } from "@/lib/db";
import { DEFAULT_PLANS } from "@/lib/plans";
import { formatARS } from "@/lib/domain/money";
import { BRAND } from "@/lib/brand";
import { getUser } from "@/lib/auth";
import { cn, waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

const h2 = "font-display text-[clamp(2.4rem,5vw,4.25rem)] leading-[0.96]";
const wrap = "mx-auto max-w-[1440px] px-4 sm:px-8";

const MORE: [string, string][] = [
  ["Envíos por zona", "Marcás hasta dónde llegás y cuánto cobrás. También retiro en el local."],
  ["Promos", "2x1, packs y cupones. Al cliente siempre le toca la que más le conviene."],
  ["Talles y colores", "Cada variante con su foto, su precio y su stock."],
  ["Carritos abandonados", "Al que dejó la compra por la mitad le llega un recordatorio."],
  ["Puntos", "Suman con cada compra y los usan en la próxima."],
  ["Avisos de stock", "Si algo se agotó, avisamos solos cuando volvés a cargarlo."],
];

export default async function Landing() {
  preconnect("https://tiles.openfreemap.org", { crossOrigin: "anonymous" });
  const [dbPlans, user, locales, teselas] = await Promise.all([db.plan.findMany({ orderBy: { sortOrder: "asc" } }).catch(() => []), getUser(), localesDelMapa(), teselasOSM()]);
  const plans = dbPlans.length ? dbPlans : DEFAULT_PLANS;
  const cheapest = Math.min(...plans.map((p) => p.priceMonthly));
  const wa = waLink(BRAND.supportWhatsapp, `Hola! Quiero saber más de ${BRAND.name} para mi local.`);

  return (
    <div className="bg-superficie text-texto">
      <SiteHeader logged={!!user} />
      <main>
        <Vidrieras price={formatARS(cheapest)} />

        {/* UNA COMPRA, DE PUNTA A PUNTA */}
        <section id="producto" className="scroll-mt-16 pt-20 sm:pt-28">
          <div className={wrap}>
            <h2 className={cn(h2, "max-w-[17ch]")}>Alguien compra y vos te enterás al toque</h2>
            <p className="mt-5 max-w-[54ch] text-[18px] leading-relaxed text-texto-2">Así se vende una remera un martes a la noche, con el local cerrado.</p>
          </div>
          <ol className="mt-12 grid lg:grid-cols-[1.15fr_1fr_1fr]">
            <li className="grid bg-[#f0f0f0] sm:grid-cols-2 lg:grid-cols-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/fotos/ropa/remera-tres-de-la-tarde-crudo.jpg" alt="Remera Tres de la tarde, color crudo" loading="lazy" className="aspect-[5/4] h-full w-full object-cover" />
              <div className="p-6 sm:p-8">
                <p className="text-[20px] font-bold">Remera Tres de la tarde</p>
                <p className="tabular mt-1 text-[20px]">$ 48.000</p>
                <p className="mt-4 flex gap-2 text-[16px] font-bold" aria-label="Talle elegido: M">
                  {["S", "M", "L", "XL"].map((t) => <span key={t} aria-hidden className={cn("grid h-11 w-11 place-items-center", t === "M" ? "bg-texto text-white" : "bg-white")}>{t}</span>)}
                </p>
                <h3 className="mt-8 text-[24px] font-extrabold leading-tight">Elige desde el celular</h3>
                <p className="mt-2 max-w-[42ch] text-[17px] leading-relaxed text-texto-2">Ve el talle, el color y lo que queda. Compra sin crear una cuenta.</p>
              </div>
            </li>
            <li className="flex flex-col justify-between gap-12 bg-[#ff4b1f] p-6 sm:p-8">
              <div>
                <p className="text-[17px]">Transferí $ 48.000 a tu.local.mp y poné este código en el concepto:</p>
                <p className="tabular mt-3 font-display text-[clamp(2.4rem,4vw,3.6rem)] leading-none">K7QM-4XPA</p>
              </div>
              <div>
                <h3 className="text-[24px] font-extrabold leading-tight">Te paga directo a vos</h3>
                <p className="mt-2 max-w-[42ch] text-[17px] leading-relaxed">La plata va a tu banco o billetera y no pasa por nosotros. Con el código sabés quién te pagó. También podés cobrar con Mercado Pago o en efectivo.</p>
              </div>
            </li>
            <li className="flex flex-col justify-between gap-12 bg-texto p-6 text-white sm:p-8">
              <div>
                <p className="font-display text-[clamp(2.4rem,4vw,3.6rem)] leading-none">Hay 1 pedido para preparar</p>
                <p className="mt-6 flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/fotos/ropa/remera-tres-de-la-tarde-crudo.jpg" alt="" loading="lazy" className="h-16 w-16 rounded-lg object-cover" />
                  <span className="flex-1 text-[17px]"><b className="block">Marta G.</b>Talle M, retira mañana</span>
                  <b className="tabular text-[17px]">$ 48.000</b>
                </p>
              </div>
              <div>
                <h3 className="text-[24px] font-extrabold leading-tight">A la mañana lo tenés listo para armar</h3>
                <p className="mt-2 max-w-[42ch] text-[17px] leading-relaxed text-white/80">Te llega al panel y al mail. Cada vez que cambiás el estado, le avisamos a tu cliente. El stock se descuenta solo.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className={cn(wrap, "py-20 sm:py-28")}>
          <dl className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {MORE.map(([t, d]) => (
              <div key={t}>
                <dt className="text-[22px] font-extrabold leading-tight">{t}</dt>
                <dd className="mt-2 max-w-[40ch] text-[17px] leading-relaxed text-texto-2">{d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-14 max-w-[70ch] text-[17px] leading-relaxed"><b>Próximamente, caja para el mostrador:</b> un programa para la compu del local, con lector de código de barras y ticket, que descuenta del mismo stock.</p>
        </section>

        {/* MAPA */}
        <section id="mapa" className="grid scroll-mt-16 bg-[#1d7a45] text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div className="flex flex-col justify-center px-4 py-14 sm:px-8 lg:py-24">
            <h2 className={h2}>Tu local, en el mapa de Arrecifes</h2>
            <p className="mt-5 max-w-[44ch] text-[18px] leading-relaxed">Cada comercio aparece en 3D en su esquina, con su color. Los vecinos lo encuentran por nombre o rubro y entran a comprar.</p>
            <Link href="/mapa" className="mt-8 inline-flex h-13 items-center self-start rounded-[10px] bg-white px-6 text-[17px] font-bold text-texto transition-transform active:scale-[0.97]">Recorrer el mapa</Link>
            <p className="mt-4 text-[14px]">Vista previa: incluye tiendas de muestra.</p>
          </div>
          <div className="p-3 pt-0 sm:p-4 sm:pt-0 lg:pl-0 lg:pt-4"><div className="relative h-[420px] overflow-hidden rounded-md lg:h-full lg:min-h-[560px]"><MapaCliente locales={locales} modo="vitrina" teselas={teselas} /></div></div>
        </section>

        {/* PRECIOS Y LA CUENTA */}
        <section id="precios" className={cn(wrap, "scroll-mt-16 py-20 sm:py-28")}>
          <h2 className={cn(h2, "max-w-[14ch]")}>Un precio fijo, vendas lo que vendas</h2>
          <p className="mt-5 max-w-[56ch] text-[18px] leading-relaxed text-texto-2">Probás 14 días sin cargo. Después elegís el plan y lo cambiás cuando quieras.</p>
          <div className="mt-12 grid gap-x-10 gap-y-12 lg:grid-cols-3">
            {plans.map((p) => (
              <div key={p.code} className="flex flex-col border-t-4 border-texto pt-5">
                <h3 className="text-[24px] font-extrabold">{p.name}</h3>
                <p className="mt-3"><span className="tabular font-display text-[52px] leading-none">{formatARS(p.priceMonthly)}</span> <span className="text-[16px] text-texto-2">por mes</span></p>
                <ul className="mb-7 mt-6 flex flex-col gap-2.5 text-[16.5px] leading-snug">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                <Link href="/registro" className="mt-auto inline-flex h-12 items-center self-start rounded-[10px] bg-texto px-5 text-[16px] font-bold text-white transition-[background-color,transform] hover:bg-[#383838] active:scale-[0.97]">Probar gratis<span className="sr-only"> con la idea del plan {p.name}</span></Link>
              </div>
            ))}
          </div>
          <p className="mt-10 text-[15px] text-texto-2">Precios finales en pesos argentinos. Si cambian, te avisamos 30 días antes.</p>
        </section>

        <section id="cuenta" className="scroll-mt-16 bg-[#f0f0f0] py-20 sm:py-28">
          <div className={wrap}>
            <h2 className={h2}>Hacé la cuenta</h2>
            <p className="mt-5 max-w-[56ch] text-[18px] leading-relaxed text-texto-2">Otras plataformas se quedan con un porcentaje de cada venta. Poné tus números y compará.</p>
            <div className="mt-10"><SavingsCalculator ourMonthly={cheapest} /></div>
          </div>
        </section>

        {/* PREGUNTAS */}
        <section id="preguntas" className={cn(wrap, "grid scroll-mt-16 gap-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]")}>
          <h2 className={cn(h2, "max-w-[10ch]")}>Lo que nos preguntan</h2>
          <div className="divide-y divide-borde">
          {[
            ["¿De verdad no cobran comisión por venta?", "No. Pagás solo el abono mensual de tu plan. Lo que vendés por transferencia o en efectivo llega entero a tu cuenta. Si activás Mercado Pago, ellos cobran su propia comisión, pero nosotros no sumamos nada."],
            ["¿A qué cuenta me transfieren los clientes?", "A la que vos elijas: tu banco, Mercado Pago, Ualá, Brubank o cualquier billetera. Cargás tu alias o CBU y listo."],
            ["¿Cómo sé qué transferencia corresponde a cada pedido?", "Cada pedido tiene un código, por ejemplo K7QM-4XPA, que el cliente pone en el concepto de la transferencia. Lo ves en el pedido y en tu cuenta, y listo. Con la opción de CVU por pedido, el pago se confirma automáticamente."],
            ["¿Necesito saber de computación?", "No. Si sabés usar WhatsApp, sabés usar tu tienda. Y si querés, te ayudamos a cargar los primeros productos."],
            ["¿Puedo tener mi propio dominio?", "Sí, con el plan Pro podés usar tu propia dirección, por ejemplo www.tulocal.com.ar. La configuramos nosotros: vos registrás el nombre y nos avisás."],
            ["¿Qué pasa si quiero dejar de usarla?", "Das de baja cuando quieras, sin permanencia ni multas."],
          ].map(([q, a]) => (
              <details key={q} className="acordeon">
                <summary className="flex min-h-16 items-center justify-between gap-4 py-4 text-[19px] font-bold">
                  {q}
                  <svg viewBox="0 0 16 16" className="signo h-4 w-4 shrink-0" aria-hidden><path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="2.2" /></svg>
                </summary>
                <p className="max-w-[64ch] pb-6 text-[17px] leading-relaxed text-texto-2">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-accion text-white">
          <div className={cn(wrap, "py-16 sm:py-24")}>
            <h2 className={cn(h2, "max-w-[15ch]")}>Abrí la tienda de tu local hoy</h2>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/registro" className="inline-flex h-14 items-center rounded-[10px] bg-white px-7 text-[18px] font-bold text-texto transition-transform active:scale-[0.97]">Abrir mi tienda gratis</Link>
              {wa ? <a href={wa} target="_blank" rel="noreferrer" className="inline-flex h-14 items-center gap-2 px-4 text-[18px] font-bold underline underline-offset-4"><MessageCircle className="h-5 w-5" /> Hablemos por WhatsApp</a> : null}
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-superficie">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-[34ch] text-[14.5px] leading-relaxed text-texto-2">Tiendas online para los comercios de Arrecifes. Abono fijo, 0% de comisión por venta.</p>
          </div>
          {[
            { t: "Producto", l: [["Cómo funciona", "/#producto"], ["Precios", "/#precios"], ["Mapa de locales", "/mapa"]] },
            { t: "Tiendas demo", l: [["SIESTA, ropa", "/ropa-de-muestra"], ["La Esquina", "/la-esquina"], ["Vivero de muestra", "/vivero-de-muestra"], ["Raíz Grow", "/growshop-de-muestra"]] },
            { t: "Tu cuenta", l: [["Crear mi tienda", "/registro"], ["Ingresar", "/login"], ["Preguntas", "/#preguntas"]] },
          ].map((c) => (
            <div key={c.t}>
              <h2 className="text-[14px] font-bold">{c.t}</h2>
              <ul className="mt-3 grid gap-2 text-[14.5px] text-texto-2">
                {c.l.map(([label, href]) => (
                  <li key={href}><Link href={href} className="hover:text-texto hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-borde">
          <p className="mx-auto max-w-[1440px] px-4 py-5 text-[13.5px] text-texto-2 sm:px-8">© {new Date().getFullYear()} {BRAND.name}. Hecho para los comercios de nuestra ciudad.</p>
        </div>
      </footer>
    </div>
  );
}
