"use client";
import { Camera, Inbox, MessageCircle, Search, type LucideIcon } from "lucide-react";
import { contrastText } from "@/lib/color";
import { cn } from "@/lib/utils";
import { Ruta } from "./movimiento";
import { useLocal } from "./rotulo";

function slug(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "tu-local";
}

/** Una línea si entra; los nombres largos bajan a dos líneas más chicas. */
function tamNombre(n: number) {
  return n <= 14 ? Math.min(7.4, 62 / (Math.max(n, 5) * 0.72)) : Math.min(5.2, 124 / (n * 0.72));
}

/** Las paradas del reparto: a dónde llega el link de la tienda. */
const PARADAS: { icono: LucideIcon; titulo: string; texto: string }[] = [
  { icono: MessageCircle, titulo: "WhatsApp", texto: "Mandás el link a tus clientes" },
  { icono: Camera, titulo: "Instagram", texto: "Lo ponés en tu perfil" },
  { icono: Search, titulo: "Google", texto: "Tus productos, con el catálogo que se arma solo" },
  { icono: Inbox, titulo: "Tu panel", texto: "Cada pedido te llega ahí" },
];

function Rueda({ cx }: { cx: number }) {
  return (
    <g data-rueda>
      <circle cx={cx} cy={206} r={34} fill="#0b0c0f" />
      <circle cx={cx} cy={206} r={19} fill="#c9ced8" />
      <circle cx={cx} cy={206} r={6} fill="#0b0c0f" />
      {[0, 72, 144, 216, 288].map((a) => (
        <rect key={a} x={cx - 2} y={190} width={4} height={10} rx={2} fill="#0b0c0f" transform={`rotate(${a} ${cx} 206)`} />
      ))}
    </g>
  );
}

/** La camioneta de reparto del local, ploteada con el nombre y el color que se eligieron en el armador. */
function Camioneta({ host }: { host: string }) {
  const { nombre, color } = useLocal();
  const shown = nombre.trim() || "Tu local";
  const tinta = contrastText(color);
  return (
    <div className="relative [container-type:inline-size]" role="img" aria-label={`Camioneta de reparto rotulada con ${shown}`}>
      <svg viewBox="0 0 640 250" className="block w-full overflow-visible" aria-hidden>
        <ellipse cx={320} cy={240} rx={300} ry={8} fill="rgb(17 19 24 / 0.35)" />
        <g data-carroceria>
          {/* Caja de carga y cabina */}
          <rect x={16} y={16} width={444} height={190} rx={14} fill="#ffffff" stroke="#111318" strokeOpacity={0.18} strokeWidth={2} />
          <path d="M452 62 H548 Q566 62 576 78 L618 136 Q626 146 626 160 V206 H452 Z" fill="#ffffff" stroke="#111318" strokeOpacity={0.18} strokeWidth={2} />
          <path d="M470 80 H542 Q552 80 558 90 L590 134 H470 Z" fill="#1c2029" />
          <path d="M476 86 H520 L496 128 H476 Z" fill="#ffffff" fillOpacity={0.08} />
          {/* Espejo, manija, puertas traseras */}
          <rect x={584} y={92} width={14} height={22} rx={4} fill="#1c2029" />
          <rect x={470} y={146} width={26} height={6} rx={3} fill="#c9ced8" />
          <line x1={30} y1={24} x2={30} y2={200} stroke="#111318" strokeOpacity={0.12} strokeWidth={2} />
          {/* Franja de ploteo: el color del local y un filete lima */}
          <path d="M16 150 L460 104 V138 L626 120 V206 H16 Z" fill={color} className="transition-[fill] duration-500" />
          <path d="M16 142 L460 96 V104 L16 150 Z" fill="var(--color-lima)" />
          <path d="M460 96 L626 78 V86 L460 104 Z" fill="var(--color-lima)" />
          <rect x={10} y={196} width={34} height={14} rx={4} fill="#2a2e37" />
          <rect x={600} y={196} width={30} height={14} rx={4} fill="#2a2e37" />
          <rect x={612} y={150} width={14} height={12} rx={3} fill="#ffd66b" />
          <rect x={16} y={112} width={6} height={22} rx={2} fill="#ff9d3d" />
          <line x1={452} y1={62} x2={452} y2={206} stroke="#d5d9e0" strokeWidth={2} />
        </g>
        <Rueda cx={118} />
        <Rueda cx={526} />
      </svg>
      {/* Rotulado sobre la caja y la franja (en HTML para usar la letra de la marca) */}
      <div data-carroceria className="absolute left-[5%] top-[12%] w-[62%]">
        <p data-texto={shown} className="rotulo text-texto" style={{ ["--contorno" as string]: color, fontSize: `${tamNombre(shown.length).toFixed(2)}cqw` }}>{shown}</p>
      </div>
      <div data-carroceria className="absolute bottom-[19%] left-[25.5%] w-[44%] font-display italic leading-[1.2] transition-colors duration-500" style={{ color: tinta }}>
        <p className="text-[1.9cqw]">Pedidos por WhatsApp, Instagram y Google</p>
        <p className="truncate text-[2.3cqw] font-bold">{host}/{slug(nombre)}</p>
      </div>
    </div>
  );
}

/**
 * A la calle: la camioneta del local hace el reparto por una calle con cuatro paradas.
 * Cada parada se enciende cuando la camioneta la pasa (ver `Ruta`).
 */
export function SaleALaCalle({ host, h2, wrap }: { host: string; h2: string; wrap: string }) {
  return (
    <section id="producto" className="scroll-mt-16 overflow-hidden bg-lima pt-20 sm:pt-28">
      <div className={cn(wrap, "grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-end")}>
        <h2 className={cn(h2, "max-w-[13ch]")}>Tu tienda sale a la calle</h2>
        <p className="max-w-[46ch] text-[18px] leading-relaxed">Tu link va a donde ya están tus clientes. La camioneta lleva el nombre y el color que elegiste arriba.</p>
      </div>

      <Ruta className="relative mt-12 sm:mt-16">
        <ol className={cn(wrap, "grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-6")}>
          {PARADAS.map(({ icono: Icono, titulo, texto }) => (
            <li key={titulo} data-parada className="parada relative">
              <span className="parada-cartel relative z-[1] flex w-full flex-col gap-3 rounded-[14px] p-4 sm:p-5">
                <span className="parada-icono grid h-10 w-10 place-items-center rounded-full"><Icono aria-hidden className="h-5 w-5" strokeWidth={2} /></span>
                <span>
                  <span className="block font-display text-[21px] leading-tight">{titulo}</span>
                  <span className="mt-1 block text-[15.5px] leading-snug">{texto}</span>
                </span>
              </span>
              <span aria-hidden className="parada-poste absolute left-1/2 top-full hidden h-[206px] w-[3px] -translate-x-1/2 lg:block" />
            </li>
          ))}
        </ol>

        <div className="relative mt-8 pb-[18px] lg:mt-0">
          <div data-auto className="relative z-10 left-[calc(50%-min(41vw,290px))] w-[min(82vw,580px)]">
            <Camioneta host={host} />
          </div>
          {/* La calle: asfalto con la línea del medio en lima */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[44px] bg-asfalto">
            <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 bg-[linear-gradient(90deg,var(--color-lima)_0_55%,transparent_55%)] bg-[length:64px_100%]" />
          </div>
        </div>
      </Ruta>
    </section>
  );
}
