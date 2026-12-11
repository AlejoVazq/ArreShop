import { describe, it, expect } from "vitest";
import { mkdir, mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { db } from "@/lib/db";
import { attachImages } from "../../scripts/attach-images";
import { makeProduct, makeStore } from "./factory";

describe("asignar fotos a productos por nombre de archivo", () => {
  it("pone la foto a los productos sin foto, no toca los que ya tienen y avisa los archivos sin producto", async () => {
    const up = await mkdtemp(path.join(tmpdir(), "arreshop-up-"));
    process.env.UPLOAD_DIR = up;
    const src = path.join(up, "origen");
    await mkdir(src);
    const s = await makeStore();
    const other = await makeStore();
    const sin = await makeProduct(s.id);
    const con = await makeProduct(s.id);
    await db.product.update({ where: { id: con.id }, data: { images: { create: [{ url: "/fotos/ya.jpg" }] } } });
    const ajeno = await makeProduct(other.id);
    for (const p of [sin, con, ajeno]) await writeFile(path.join(src, `${p.slug}.jpg`), "jpg");
    await writeFile(path.join(src, "no-existe.jpg"), "jpg");

    const r = await attachImages(s.slug, src);

    expect(r).toEqual({ attached: [sin.slug], skipped: [con.slug], unknown: [ajeno.slug, "no-existe"].sort() });
    const files = await readdir(path.join(up, s.id));
    expect(files).toHaveLength(1);
    expect((await db.productImage.findMany({ where: { productId: sin.id } })).map((i) => i.url)).toEqual([`/uploads/${s.id}/${files[0]}`]);
    expect((await db.productImage.findMany({ where: { productId: con.id } })).map((i) => i.url)).toEqual(["/fotos/ya.jpg"]);
    expect(await db.productImage.count({ where: { productId: ajeno.id } })).toBe(0);
  });

  it("con replace cambia la foto de los productos que ya tenían", async () => {
    const up = await mkdtemp(path.join(tmpdir(), "arreshop-up-"));
    process.env.UPLOAD_DIR = up;
    const src = path.join(up, "origen");
    await mkdir(src);
    const s = await makeStore();
    const con = await makeProduct(s.id);
    await db.product.update({ where: { id: con.id }, data: { images: { create: [{ url: "/fotos/chala.jpg" }, { url: "/fotos/otra.jpg", sortOrder: 1 }] } } });
    await writeFile(path.join(src, `${con.slug}.jpg`), "jpg");

    const r = await attachImages(s.slug, src, { replace: true });

    expect(r.attached).toEqual([con.slug]);
    const urls = (await db.productImage.findMany({ where: { productId: con.id } })).map((i) => i.url);
    expect(urls).toHaveLength(1);
    expect(urls[0]).toMatch(new RegExp(`^/uploads/${s.id}/`));
  });
});
