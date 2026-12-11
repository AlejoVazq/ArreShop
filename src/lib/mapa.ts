import "server-only";
import { db } from "@/lib/db";

/**
 * Mapa de locales de Arrecifes (vista previa).
 * Todavía no hay latitud/longitud en Store: las ubicaciones viven acá, por slug.
 * Cuando el mapa salga de vista previa, pasan a columnas de Store y se cargan desde "Datos del local".
 */
export const ARRECIFES = { lng: -60.1087, lat: -34.0675 }; // Plaza Mitre

export type LocalMapa = {
  id: string;
  name: string;
  rubro: string;
  address: string;
  lng: number;
  lat: number;
  /** real: tienda afiliada · demo: tienda de muestra (ubicada en Arrecifes solo para la vista previa) */
  kind: "real" | "demo";
  href: string;
  color: string;
};

/** Ubicaciones de tiendas reales y de muestra (slug → punto). Las demos se ubican en Arrecifes solo para la vista previa. */
const UBICACIONES: Record<string, { lng: number; lat: number; address?: string }> = {
  rollup: { lng: -60.0957, lat: -34.0727 }, // Blas Parera 1071 y Av. Edison Hortal
  "la-esquina": { lng: -60.1096, lat: -34.0662, address: "Cerca de Plaza Mitre (ubicación de muestra)" },
  "vivero-de-muestra": { lng: -60.1122, lat: -34.0688, address: "Ubicación de muestra" },
  "growshop-de-muestra": { lng: -60.1047, lat: -34.0641, address: "Ubicación de muestra" },
};

/** Locales afiliados con sitio propio fuera de ArreShop: el prisma lleva a su web. */
const EXTERNOS: LocalMapa[] = [
  {
    id: "ensushi",
    name: "Ensushi",
    rubro: "Sushi",
    address: "Puerto Rico 248, Arrecifes",
    lng: -60.0858, // punto aproximado sobre Puerto Rico (geocodificado por calle)
    lat: -34.0725,
    kind: "real",
    href: "https://ensushi.ar",
    color: "#CC1222",
  },
  {
    id: "krubarber",
    name: "KruBarber",
    rubro: "Barbería",
    address: "Gral. Hornos 842, Arrecifes",
    lng: -60.1002, // punto aproximado sobre Gral. Hornos (geocodificado por calle)
    lat: -34.0674,
    kind: "real",
    href: "https://agenda2.tech/n/krubarber", // turnos en Agenda2
    color: "#1E3A8A",
  },
];

export async function localesDelMapa(): Promise<LocalMapa[]> {
  const stores = await db.store
    .findMany({
      where: { status: "ACTIVE", slug: { in: Object.keys(UBICACIONES) } },
      select: { slug: true, name: true, category: true, address: true, city: true, primaryColor: true },
    })
    .catch(() => []);

  const reales: LocalMapa[] = stores.map((s) => {
    const u = UBICACIONES[s.slug];
    const demo = s.slug !== "rollup";
    return {
      id: s.slug,
      name: s.name,
      rubro: s.category ?? "Comercio",
      address: demo ? (u.address ?? "Ubicación de muestra") : [s.address, s.city].filter(Boolean).join(", "),
      lng: u.lng,
      lat: u.lat,
      kind: demo ? "demo" : "real",
      href: `/${s.slug}`,
      color: s.primaryColor,
    };
  });

  return [...reales, ...EXTERNOS].sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "real" ? -1 : 1));
}

/** URL de teselas de OpenFreeMap (cambia con cada versión del planeta); se cachea un día en el servidor. */
export async function teselasOSM(): Promise<{ tiles: string[]; maxzoom: number } | null> {
  try {
    const r = await fetch("https://tiles.openfreemap.org/planet", { next: { revalidate: 86400 }, signal: AbortSignal.timeout(2500) });
    if (!r.ok) return null;
    const j = (await r.json()) as { tiles?: string[]; maxzoom?: number };
    return j.tiles?.length ? { tiles: j.tiles, maxzoom: j.maxzoom ?? 14 } : null;
  } catch {
    return null;
  }
}
