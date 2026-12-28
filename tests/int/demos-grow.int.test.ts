import { describe, it, expect } from "vitest";
import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { db } from "@/lib/db";
import { ensureDemo } from "../../scripts/demos-grow";

describe("script de demos de grow", () => {
  it("correrlo dos veces con logo crea la tienda una vez y copia el logo una sola vez", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "arreshop-up-"));
    process.env.UPLOAD_DIR = dir;
    const logo = path.join(dir, "logo-origen.jpg");
    await writeFile(logo, "jpg");
    const slug = `grow-${Date.now()}`;
    const input = { name: "Grow de prueba", slug, vertical: "growshop" };
    expect(await ensureDemo(input, logo)).toBe(true);
    expect(await ensureDemo(input, logo)).toBe(false);
    const files = await readdir(path.join(dir, "logos"));
    expect(files).toHaveLength(1);
    const store = await db.store.findUniqueOrThrow({ where: { slug } });
    expect(store.logoUrl).toBe(`/uploads/logos/${files[0]}`);
  });
});
