"use client";
import { contrastText } from "@/lib/color";
import { Cruce } from "./movimiento";
import { useLocal } from "./rotulo";

function slug(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28) || "tu-local";
}

/** Una línea si entra; los nombres largos bajan a dos líneas más chicas. */
function tamNombre(n: number) {
  return n <= 14 ? Math.min(7.4, 62 / (Math.max(n, 5) * 0.72)) : Math.min(5.2, 124 / (n * 0.72));
}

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
export function Camioneta({ host }: { host: string }) {
  const { nombre, color } = useLocal();
  const shown = nombre.trim() || "Tu local";
  const tinta = contrastText(color);
  const largo = shown.length;
  return (
    <Cruce className="overflow-hidden py-6">
      <div data-auto className="relative mx-auto w-[min(92vw,880px)] [container-type:inline-size]" role="img" aria-label={`Camioneta de reparto rotulada con ${shown}, con pedidos por WhatsApp, Instagram y Google`}>
        <svg viewBox="0 0 640 250" className="block w-full" aria-hidden>
          <ellipse cx={320} cy={240} rx={300} ry={8} fill="rgb(17 19 24 / 0.28)" />
          {/* Caja de carga y cabina */}
          <rect x={16} y={16} width={444} height={190} rx={14} fill="#ffffff" stroke="#111318" strokeOpacity={0.18} strokeWidth={2} />
          <path d="M452 62 H548 Q566 62 576 78 L618 136 Q626 146 626 160 V206 H452 Z" fill="#ffffff" stroke="#111318" strokeOpacity={0.18} strokeWidth={2} />
          <path d="M470 80 H542 Q552 80 558 90 L590 134 H470 Z" fill="#1c2029" />
          <rect x={470} y={146} width={26} height={6} rx={3} fill="#c9ced8" />
          {/* Franja de ploteo: el color del local y un filete amarillo */}
          <path d="M16 150 L460 104 V138 L626 120 V206 H16 Z" fill={color} className="transition-[fill] duration-500" />
          <path d="M16 142 L460 96 V104 L16 150 Z" fill="var(--color-senal)" />
          <path d="M460 96 L626 78 V86 L460 104 Z" fill="var(--color-senal)" />
          <rect x={10} y={196} width={34} height={14} rx={4} fill="#2a2e37" />
          <rect x={600} y={196} width={30} height={14} rx={4} fill="#2a2e37" />
          <rect x={612} y={150} width={14} height={12} rx={3} fill="#ffd66b" />
          <line x1={452} y1={62} x2={452} y2={206} stroke="#d5d9e0" strokeWidth={2} />
          <Rueda cx={118} />
          <Rueda cx={526} />
        </svg>
        {/* Rotulado sobre la caja y la franja (en HTML para usar la letra de la marca) */}
        <div className="absolute left-[5%] top-[12%] w-[62%]">
          <p data-texto={shown} className="rotulo text-texto" style={{ ["--contorno" as string]: color, fontSize: `${tamNombre(largo).toFixed(2)}cqw` }}>{shown}</p>
        </div>
        <div className="absolute bottom-[19%] left-[25.5%] w-[44%] font-display italic leading-[1.2] transition-colors duration-500" style={{ color: tinta }}>
          <p className="text-[1.9cqw]">Pedidos por WhatsApp, Instagram y Google</p>
          <p className="truncate text-[2.3cqw] font-bold">{host}/{slug(nombre)}</p>
        </div>
      </div>
    </Cruce>
  );
}
