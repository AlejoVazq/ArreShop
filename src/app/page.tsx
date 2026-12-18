import Link from "next/link";
import { SavingsCalculator } from "@/components/landing/savings-calculator";
import { SiteHeader } from "@/components/landing/site-header";
import { Armador } from "@/components/landing/armador";
import { Camioneta } from "@/components/landing/camioneta";
import { Cierre } from "@/components/landing/cierre";
import { Cuentakilometros } from "@/components/landing/cuentakilometros";
import { LocalProvider } from "@/components/landing/rotulo";
import { SiteFooter } from "@/components/landing/site-footer";
import { Vidrieras } from "@/components/landing/vidrieras";
import { MapaCliente } from "@/components/mapa/mapa-cliente";
import { localesDelMapa, teselasOSM } from "@/lib/mapa";
import { preconnect } from "react-dom";
import { db } from "@/lib/db";
import { DEFAULT_PLANS } from "@/lib/plans";
import { Marquesina } from "@/components/landing/marquesina";
import { formatARS } from "@/lib/domain/money";
import { BRAND } from "@/lib/brand";
import { getUser } from "@/lib/auth";
import { appUrl, cn, waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

const h2 = "font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[0.98]";
const wrap = "mx-auto max-w-[1440px] px-5 sm:px-10";
const RUBROS = ["Ropa", "Almacén", "Vivero", "Ferretería", "Panadería", "Barbería", "Librería", "Growshop", "Kiosco", "Calzado", "Mascotas", "Regalería"];
/** Filete de cada plan: el del medio en lima, los otros en asfalto. */
const FILETES = ["var(--color-asfalto)", "var(--color-lima)", "var(--color-asfalto)"];

export default async function Landing() {
  preconnect("https://tiles.openfreemap.org", { crossOrigin: "anonymous" });
  const [dbPlans, user, locales, teselas] = await Promise.all([db.plan.findMany({ orderBy: { sortOrder: "asc" } }).catch(() => []), getUser(), localesDelMapa(), teselasOSM()]);
  const plans = dbPlans.length ? dbPlans : DEFAULT_PLANS;
  const cheapest = Math.min(...plans.map((p) => p.priceMonthly));
  const wa = waLink(BRAND.supportWhatsapp, `Hola! Quiero saber más de ${BRAND.name} para mi local.`);
  const host = new URL(appUrl()).host;

  return (
    <div className="bg-fondo text-texto">
      <SiteHeader logged={!!user} />
      <LocalProvider>
        <main>
          <Armador price={formatARS(cheapest)} />

          {/* LA CUADRA: tiendas de muestra */}
          <section id="producto" className="scroll-mt-16 py-20 sm:py-28">
            <div className={cn(wrap, "flex flex-wrap items-end justify-between gap-x-10 gap-y-4")}>
              <h2 className={cn(h2, "max-w-[15ch]")}>Entrá a estas como si fueras a comprar</h2>
              <p className="max-w-[40ch] text-[18px] leading-relaxed text-texto-2">Son tiendas de muestra de la misma cuadra: cargá el carrito, elegí un talle, probá el pago.</p>
            </div>
            <div className="mt-12"><Vidrieras /></div>
          </section>

          {/* RUBROS: carrusel infinito, como el costado de un colectivo que pasa */}
          <Marquesina label="Rubros que pueden vender con ArreShop" segundos={60} alReves className="bg-asfalto py-6 text-lima sm:py-8">
            {RUBROS.map((r) => (
              <li key={r} className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12">
                <span data-texto={r} className="rotulo whitespace-nowrap text-[clamp(2rem,4.4vw,3.6rem)] [--contorno:#2c313b]">{r}</span>
                <span aria-hidden className="h-3 w-3 rotate-45 bg-lima/60" />
              </li>
            ))}
          </Marquesina>

          {/* A LA CALLE: la camioneta con el nombre del armador */}
          <section className="overflow-hidden bg-lima py-20 sm:py-28">
            <div className={cn(wrap, "grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-end")}>
              <h2 className={cn(h2, "max-w-[13ch]")}>Tu tienda sale a la calle</h2>
              <p className="max-w-[46ch] text-[18px] leading-relaxed">Mandá el link por WhatsApp, ponelo en tu Instagram y subí tus productos a Google con el catálogo que se arma solo. Cada pedido te llega al panel.</p>
            </div>
            <div className="mt-10"><Camioneta host={host} /></div>
            <div className="mx-5 h-3 rounded-full bg-[linear-gradient(90deg,rgb(17_19_24/0.22)_0_60%,transparent_60%)] bg-[length:72px_100%] sm:mx-10" aria-hidden />
          </section>

          {/* MAPA: de noche, en el asfalto */}
          <section id="mapa" className="scroll-mt-16 px-2 py-2 sm:px-3 sm:py-3">
            <div className="grid overflow-hidden rounded-[22px] bg-asfalto text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
              <div className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:py-24">
                <h2 className={h2}>Tu local, en el mapa de Arrecifes</h2>
                <p className="mt-5 max-w-[44ch] text-[18px] leading-relaxed text-niebla">Cada comercio aparece en 3D en su esquina, con su color. Los vecinos lo encuentran por nombre o rubro y entran a comprar.</p>
                <Link href="/mapa" className="mt-8 inline-flex h-13 items-center self-start rounded-[10px] bg-lima px-6 font-display text-[18px] text-texto transition-transform duration-(--t-rapido) active:scale-[0.97]">Recorrer el mapa</Link>
                <p className="mt-4 text-[14px] text-niebla">Vista previa: incluye tiendas de muestra.</p>
              </div>
              <div className="p-2 pt-0 sm:p-3 sm:pt-0 lg:pl-0 lg:pt-3"><div className="relative h-[420px] overflow-hidden rounded-[14px] lg:h-full lg:min-h-[560px]"><MapaCliente locales={locales} modo="vitrina" teselas={teselas} /></div></div>
            </div>
          </section>

          {/* CERO COMISIÓN */}
          <section id="cuenta" className="scroll-mt-16 py-20 sm:py-28">
            <div className={wrap}>
              <h2 className="font-display text-[clamp(2.4rem,6vw,5.6rem)] leading-[0.95]">
                <span className="block">Vendés $&nbsp;48.000,</span>
                <span className="block"><span className="mt-[0.1em] inline-block bg-lima px-[0.12em] pb-[0.06em] pt-[0.02em] leading-none">cobrás <Cuentakilometros valor="$ 48.000" /></span></span>
              </h2>
              <p className="mt-6 max-w-[56ch] text-[18px] leading-relaxed text-texto-2">Tu abono es el mismo en un mes flojo y en diciembre. Poné lo que vendés y mirá cuánto te queda en el bolsillo.</p>
              <div className="mt-10"><SavingsCalculator ourMonthly={cheapest} /></div>
            </div>
          </section>

          {/* PRECIOS */}
          <section id="precios" className="scroll-mt-16 bg-superficie py-20 sm:py-28">
            <div className={wrap}>
              <h2 className={cn(h2, "max-w-[14ch]")}>Un precio fijo, vendas lo que vendas</h2>
              <p className="mt-5 max-w-[56ch] text-[18px] leading-relaxed text-texto-2">Probás 14 días sin cargo. Después elegís el plan y lo cambiás cuando quieras.</p>
              <div className="mt-12 grid gap-x-10 gap-y-14 lg:grid-cols-3">
                {plans.map((p, i) => (
                  <div key={p.code} className="flex flex-col">
                    <span aria-hidden className="h-3 rounded-full" style={{ background: FILETES[i % FILETES.length] }} />
                    <h3 className="mt-5 font-display text-[26px]">{p.name}</h3>
                    <p className="mt-2 flex items-baseline gap-2"><span className="font-display text-[clamp(2.8rem,4vw,3.6rem)] leading-none tabular-nums">{formatARS(p.priceMonthly)}</span> <span className="text-[16px] text-texto-2">por mes</span></p>
                    <ul className="mb-8 mt-6 flex flex-col gap-2.5 text-[16.5px] leading-snug">{p.features.map((f) => <li key={f} className="flex gap-2.5"><span aria-hidden className="mt-[0.45em] h-2 w-2 shrink-0 rounded-full bg-texto" />{f}</li>)}</ul>
                    <Link href="/registro" className={cn("mt-auto inline-flex h-12 items-center self-start rounded-[10px] px-5 font-display text-[17px] transition-[background-color,transform] duration-(--t-rapido) active:scale-[0.97]", i === 1 ? "bg-lima text-texto hover:bg-lima-fuerte" : "bg-texto text-white hover:bg-asfalto-2")}>Probar gratis<span className="sr-only"> con el plan {p.name}</span></Link>
                  </div>
                ))}
              </div>
              <p className="mt-12 text-[15px] text-texto-2">Precios finales en pesos argentinos. Si cambian, te avisamos 30 días antes.</p>
            </div>
          </section>

          {/* PREGUNTAS */}
          <section id="preguntas" className={cn(wrap, "grid scroll-mt-16 gap-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1fr)]")}>
            <h2 className={cn(h2, "max-w-[10ch]")}>Lo que nos preguntan</h2>
            <div className="divide-y divide-borde border-y border-borde">
            {[
              ["¿De verdad no cobran comisión por venta?", "No. Pagás solo el abono mensual de tu plan. Lo que vendés por transferencia o en efectivo llega entero a tu cuenta. Si activás Mercado Pago, ellos cobran su propia comisión, pero nosotros no sumamos nada."],
              ["¿A qué cuenta me transfieren los clientes?", "A la que vos elijas: tu banco, Mercado Pago, Ualá, Brubank o cualquier billetera. Cargás tu alias o CBU y listo."],
              ["¿Cómo sé qué transferencia corresponde a cada pedido?", "En cada pedido ves el monto y el nombre de quien compró, y el cliente te manda el comprobante por WhatsApp con un toque. Si no querés revisar nada, con el CVU por pedido el pago se confirma solo."],
              ["¿Necesito saber de computación?", "No. Si sabés usar WhatsApp, sabés usar tu tienda. Y te visitamos en el local para ayudarte a cargar los primeros productos."],
              ["¿Puedo tener mi propio dominio?", "Sí, con el plan Pro podés usar tu propia dirección, por ejemplo www.tulocal.com.ar. La configuramos nosotros: vos registrás el nombre y nos avisás."],
              ["¿Qué pasa si quiero dejar de usarla?", "Das de baja cuando quieras, sin permanencia ni multas."],
            ].map(([q, a]) => (
                <details key={q} className="acordeon group">
                  <summary className="flex min-h-16 items-center justify-between gap-4 py-4 text-[19px] font-bold">
                    {q}
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-relleno transition-colors group-open:bg-lima"><svg viewBox="0 0 16 16" className="signo h-3.5 w-3.5" aria-hidden><path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="2.2" /></svg></span>
                  </summary>
                  <p className="max-w-[64ch] pb-6 text-[17px] leading-relaxed text-texto-2">{a}</p>
                </details>
              ))}
            </div>
          </section>

          <Cierre wa={wa} />
        </main>
      </LocalProvider>
      <SiteFooter />
    </div>
  );
}
