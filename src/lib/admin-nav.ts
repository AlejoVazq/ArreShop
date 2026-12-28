/** Menú del panel: 5 secciones; lo demás vive adentro de la suya. Las direcciones no cambian. */
export type NavItem = { href: string; label: string; /** Solo en rubros con talles (o si la tienda ya tiene guías). */ sizes?: boolean };
export type NavSection = { key: "inicio" | "pedidos" | "productos" | "clientes" | "tienda"; label: string; href: string; items: NavItem[] };

export const ADMIN_NAV: NavSection[] = [
  { key: "inicio", label: "Inicio", href: "/admin", items: [
    { href: "/admin/reportes", label: "Reportes" },
  ] },
  { key: "pedidos", label: "Pedidos", href: "/admin/pedidos", items: [
    { href: "/admin/pedidos", label: "Todos los pedidos" },
    { href: "/admin/vender", label: "Cargar una venta" },
    { href: "/admin/carritos", label: "Carritos abandonados" },
    { href: "/admin/arrepentimientos", label: "Arrepentimientos" },
  ] },
  { key: "productos", label: "Productos", href: "/admin/productos", items: [
    { href: "/admin/productos", label: "Todos los productos" },
    { href: "/admin/categorias", label: "Categorías" },
    { href: "/admin/colecciones", label: "Colecciones" },
    { href: "/admin/talles", label: "Guías de talles", sizes: true },
    { href: "/admin/precios", label: "Cambiar precios" },
    { href: "/admin/promociones", label: "Promociones" },
    { href: "/admin/cupones", label: "Cupones" },
    { href: "/admin/planilla", label: "Planilla de Excel" },
  ] },
  { key: "clientes", label: "Clientes", href: "/admin/clientes", items: [
    { href: "/admin/clientes", label: "Todos los clientes" },
    { href: "/admin/puntos", label: "Puntos" },
    { href: "/admin/resenas", label: "Reseñas" },
  ] },
  { key: "tienda", label: "Tu tienda", href: "/admin/diseno", items: [
    { href: "/admin/diseno", label: "Diseño" },
    { href: "/admin/pagos", label: "Medios de pago" },
    { href: "/admin/envios", label: "Envíos" },
    { href: "/admin/difusion", label: "Google y redes" },
    { href: "/admin/paginas", label: "Páginas" },
    { href: "/admin/configuracion", label: "Datos del local" },
    { href: "/admin/plan", label: "Mi plan" },
  ] },
];

const under = (path: string, href: string) => path === href || path.startsWith(href + "/");

/** Sección y página del menú donde está parado. /admin es solo Inicio. */
export function currentNav(path: string): { section: NavSection | null; href: string | null } {
  if (path === "/admin") return { section: ADMIN_NAV[0], href: "/admin" };
  for (const section of ADMIN_NAV)
    for (const it of section.items) if (under(path, it.href)) return { section, href: it.href };
  return { section: null, href: null };
}
