import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ADMIN_NAV, currentNav } from "@/lib/admin-nav";

describe("menú del panel", () => {
  it("toda página del panel tiene su lugar en el menú", () => {
    const pages = readdirSync("src/app/admin/(panel)", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => `/admin/${d.name}`).sort();
    const menu = ADMIN_NAV.flatMap((s) => s.items.map((i) => i.href)).sort();
    expect(menu).toEqual(pages);
  });
  it("ubica la sección desde una página de adentro", () => {
    expect(currentNav("/admin/cupones").section?.key).toBe("productos");
    expect(currentNav("/admin/pedidos/abc")).toMatchObject({ section: { key: "pedidos" }, href: "/admin/pedidos" });
  });
  it("Inicio no queda marcado en las demás", () => {
    expect(currentNav("/admin").section?.key).toBe("inicio");
    expect(currentNav("/admin/plan").section?.key).toBe("tienda");
    expect(currentNav("/admin/otra-cosa").section).toBeNull();
  });
});
