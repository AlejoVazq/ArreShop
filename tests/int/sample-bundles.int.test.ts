import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { addMissingSampleBundles, addSampleProducts } from "@/lib/store-setup";
import { getVertical } from "@/lib/verticals";
import { makeStore } from "./factory";

describe("combos de muestra en una tienda que ya existe", () => {
  it("agrega los que faltan, armados con sus productos, y no duplica al correrlo de nuevo", async () => {
    const v = getVertical("vivero-growshop");
    const s = await makeStore({ vertical: "vivero-growshop" });
    await addSampleProducts(s.id, "vivero-growshop");
    const kit = await db.product.findFirstOrThrow({ where: { storeId: s.id, name: "Kit indoor inicial" } });
    await db.product.delete({ where: { id: kit.id } });

    expect(await addMissingSampleBundles(s.id, "vivero-growshop")).toEqual(["Kit indoor inicial"]);
    expect(await addMissingSampleBundles(s.id, "vivero-growshop")).toEqual([]);

    const again = await db.product.findFirstOrThrow({ where: { storeId: s.id, name: "Kit indoor inicial" }, include: { bundleItems: { include: { variant: { include: { product: true } } } }, images: true, category: true } });
    expect(again.kind).toBe("BUNDLE");
    expect(again.bundleItems.map((b) => b.variant.product.name).sort()).toEqual(["Carpa indoor 80×80×160 cm", "Extractor de aire 4\" (100 mm)", "Panel LED de cultivo 100 W", "Timer analógico"]);
    expect(again.category?.name).toBe("Indoor e iluminación");
    expect(again.images.length).toBe(1);
    expect(await db.product.count({ where: { storeId: s.id, kind: "BUNDLE" } })).toBe(v.sampleBundles!.length);
  });
});
