// @vitest-environment node
import { mkdirSync, writeFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

/** Dibuja el menú y el inicio del panel con datos inventados, sin base ni sesión. Con VISTA=carpeta guarda el HTML para mirarlo. */
const f = vi.hoisted(() => ({ path: "/admin", counts: [2, 1, 12] as number[], orders: [] as unknown[], color: "#ff4b1f" }));
const now = new Date();
const order = (id: string, contactName: string, status: string, total: number, imageUrl: string | null, quantity: number) => ({ id, number: 40 + total % 9, contactName, status, total, createdAt: now, items: [{ imageUrl, quantity }] });

vi.mock("next/navigation", () => ({ usePathname: () => f.path, redirect: () => null }));
vi.mock("next/link", () => ({ default: ({ href, children, ...p }: { href: string; children: React.ReactNode }) => h("a", { href, ...p }, children) }));
vi.mock("@/app/admin/(panel)/settings-actions", () => ({ dismissOnboardingAction: "#" }));
vi.mock("@/lib/auth", () => ({ requireStore: async () => ({ user: { name: "Dueño de muestra" }, store: { id: "s", name: "SIESTA", slug: "ropa-de-muestra", primaryColor: f.color, vertical: "indumentaria", subscription: null, onboardingDone: f.orders.length > 0 } }) }));
vi.mock("@/lib/db", () => ({
  db: {
    order: {
      findMany: async (q: { select?: unknown }) => (q.select ? [0, 1, 2, 3, 5].map((d) => ({ total: 1845000 + d * 400000, createdAt: new Date(now.getTime() - d * 86400_000) })).slice(0, f.orders.length) : f.orders),
      count: async (q: { where: { status: unknown } }) => (q.where.status === "PAID" ? f.counts[0] : q.where.status === "PENDING" ? f.counts[1] : f.counts[0] + f.counts[1]),
      findFirst: async () => (f.counts[0] ? { id: "o1", contactName: "Marta Gómez" } : null),
    },
    product: { count: async () => f.counts[2] },
    withdrawal: { count: async () => 0 },
    sizeChart: { count: async () => 1 },
    storeVisit: { aggregate: async () => ({ _sum: { count: 1240 } }) },
  },
}));

async function draw(name: string) {
  const Layout = (await import("@/app/admin/(panel)/layout")).default;
  const Home = (await import("@/app/admin/(panel)/page")).default;
  const html = renderToStaticMarkup(await Layout({ children: await Home({ searchParams: Promise.resolve({}) }) }));
  if (process.env.VISTA) {
    mkdirSync(process.env.VISTA, { recursive: true });
    writeFileSync(`${process.env.VISTA}/${name}.html`, html);
  }
  return html;
}

describe("inicio del panel", () => {
  it("con pedidos pagos, lo primero es prepararlos", async () => {
    f.orders = [
      order("o1", "Marta Gómez", "PAID", 4800000, "/fotos/ropa/remera-no-molestar-blanco.jpg", 2),
      order("o2", "Lucas Pereyra de la Fuente", "PENDING", 790000, "/fotos/ropa/hoodie-hora-muerta-negro.jpg", 1),
      order("o3", "Ana Ruiz", "SHIPPED", 12345600, null, 3),
    ];
    const html = await draw("con-pedidos");
    expect(html).toContain("Hay 2 pedidos para preparar");
    expect(html).toContain("Empezar por el de Marta");
    expect(html).toContain("Ventas por día");
  });
  it("una tienda nueva no muestra un gráfico vacío y propone cargar productos", async () => {
    f.orders = []; f.counts = [0, 0, 0]; f.color = "#f7e84a";
    const html = await draw("nueva");
    expect(html).toContain("Estás al día");
    expect(html).toContain("Agregar un producto");
    expect(html).toContain("Puesta en marcha");
    expect(html).not.toContain("Ventas por día");
  });
});
