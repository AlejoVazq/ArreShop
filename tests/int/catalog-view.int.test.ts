import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { filterFieldsFor } from "@/lib/catalog-view";
import { getVertical } from "@/lib/verticals";
import { makeProduct, makeStore } from "./factory";

const fields = getVertical("vivero-growshop").attributeFields.filter((f) => f.type !== "text" && f.filterable);

describe("filtros del catálogo", () => {
  it("aparece un filtro que solo usa un producto que todavía no se cargó (más allá de la primera página)", async () => {
    const s = await makeStore();
    for (let i = 0; i < 30; i++) await makeProduct(s.id);
    const last = await makeProduct(s.id);
    await db.product.update({ where: { id: last.id }, data: { attributes: { luz: "Sombra" } } });
    const keys = (await filterFieldsFor(fields, { storeId: s.id, published: true }, [])).map((f) => f.key);
    expect(keys).toEqual(["luz"]);
  });
  it("no cuenta productos de otras tiendas", async () => {
    const s = await makeStore();
    const other = await makeStore();
    await makeProduct(s.id);
    const p = await makeProduct(other.id);
    await db.product.update({ where: { id: p.id }, data: { attributes: { riego: "Poco" } } });
    expect(await filterFieldsFor(fields, { storeId: s.id, published: true }, [])).toEqual([]);
  });
});
