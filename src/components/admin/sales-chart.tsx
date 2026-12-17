"use client";
import { useState } from "react";

function ars(c: number) {
  const p = Math.round(c / 100);
  return "$ " + p.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function short(c: number) {
  const p = c / 100;
  if (p >= 1_000_000) return `$${(p / 1_000_000).toFixed(1).replace(".", ",")} M`;
  if (p >= 1000) return `$${Math.round(p / 1000)} mil`;
  return `$${Math.round(p)}`;
}

/** Ventas por día: una sola serie, barras finas, tooltip por barra, tabla accesible. */
export function SalesChart({ data, width = 720 }: { data: { day: string; label: string; total: number; orders: number }[]; /** Ancho del dibujo: cerca del real, para que la letra no se achique. */ width?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = width, H = 200, padL = 52, padB = 26, padT = 10;
  const max = Math.max(1, ...data.map((d) => d.total));
  const nice = (() => {
    const raw = max / 3;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = Math.ceil(raw / mag) * mag;
    return [0, step, step * 2, step * 3];
  })();
  const top = nice[3];
  const plotW = W - padL, plotH = H - padB - padT;
  const slot = plotW / data.length;
  const barW = slot > 12 ? slot - 4 : slot * 0.7;
  const every = Math.max(1, Math.round(data.length / (W < 500 ? 4 : 6)));
  const y = (v: number) => padT + plotH - (v / top) * plotH;
  const h = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Ventas por día de los últimos ${data.length} días`} onMouseLeave={() => setHover(null)}>
        {nice.map((v) => (
          <g key={v}>
            <line x1={padL} x2={W} y1={y(v)} y2={y(v)} stroke="#e4e4e4" strokeWidth={1} />
            <text x={padL - 8} y={y(v)} dy="0.32em" textAnchor="end" fontSize="11" fill="#5a5a5a" className="tabular">
              {short(v)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = padL + i * slot + (slot - barW) / 2;
          const bh = Math.max(d.total > 0 ? 2 : 0, padT + plotH - y(d.total));
          const r = Math.min(4, barW / 2, bh);
          const by = padT + plotH - bh;
          return (
            <g key={d.day}>
              {bh > 0 ? (
                <path
                  d={`M${x},${by + bh} V${by + r} Q${x},${by} ${x + r},${by} H${x + barW - r} Q${x + barW},${by} ${x + barW},${by + r} V${by + bh} Z`}
                  fill={hover === null || hover === i ? "#151515" : "#bdbdbd"}
                />
              ) : null}
              {(i % every === 0 && i < data.length - every * 0.6) || i === data.length - 1 ? (
                <text x={i === data.length - 1 ? x + barW : x + barW / 2} y={H - 8} textAnchor={i === data.length - 1 ? "end" : "middle"} fontSize="11" fill="#5a5a5a">
                  {d.label}
                </text>
              ) : null}
              <rect x={padL + i * slot} y={padT} width={slot} height={plotH} fill="transparent" onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={-1} />
            </g>
          );
        })}
      </svg>
      {h && hover !== null ? (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg bg-texto px-3 py-2 text-[13px] text-white shadow-[var(--shadow-lift)]"
          style={{ left: `${((padL + hover * slot + slot / 2) / W) * 100}%` }}
        >
          <p className="font-semibold">{h.label}</p>
          <p className="tabular">{ars(h.total)} · {h.orders} {h.orders === 1 ? "pedido" : "pedidos"}</p>
        </div>
      ) : null}
      <table className="sr-only">
        <caption>Ventas por día</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <th>{d.label}</th>
              <td>{ars(d.total)}</td>
              <td>{d.orders} pedidos</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
