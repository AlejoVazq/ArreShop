/**
 * Pone fotos a los productos de una tienda que todavía no tienen, tomándolas de una carpeta donde cada
 * archivo se llama como el link del producto (p. ej. carpa-indoor-80-80-160-cm.jpg).
 *
 *   npx tsx scripts/attach-images.ts --store rollup --dir /tmp/fotos
 *   npx tsx scripts/attach-images.ts --store rollup --dir /tmp/fotos --replace   → también cambia las que ya tienen
 *
 * Las fotos se copian a la carpeta de imágenes subidas de la tienda (como si las subiera el comercio desde
 * el panel): nunca van al repositorio. Ojo: "Restablecer" una demo vuelve a las muestras y las borra.
 */
import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { db } from "../src/lib/db";

const EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export type AttachResult = { attached: string[]; skipped: string[]; unknown: string[] };

export async function attachImages(storeSlug: string, dir: string, opts: { replace?: boolean } = {}): Promise<AttachResult> {
  const store = await db.store.findUniqueOrThrow({ where: { slug: storeSlug }, select: { id: true } });
  const target = path.join(path.resolve(process.env.UPLOAD_DIR || "./uploads"), store.id);
  await mkdir(target, { recursive: true });
  const out: AttachResult = { attached: [], skipped: [], unknown: [] };
  for (const file of (await readdir(dir)).sort()) {
    const ext = path.extname(file).toLowerCase();
    if (!EXT.has(ext)) continue;
    const slug = path.basename(file, path.extname(file));
    const product = await db.product.findFirst({ where: { storeId: store.id, slug }, select: { id: true, _count: { select: { images: true } } } });
    if (!product) {
      out.unknown.push(slug);
      continue;
    }
    if (product._count.images > 0 && !opts.replace) {
      out.skipped.push(slug);
      continue;
    }
    const name = `${randomBytes(9).toString("base64url")}${ext === ".jpeg" ? ".jpg" : ext}`;
    await copyFile(path.join(dir, file), path.join(target, name));
    await db.$transaction([
      db.productImage.deleteMany({ where: { productId: product.id } }),
      db.productImage.create({ data: { productId: product.id, url: `/uploads/${store.id}/${name}`, sortOrder: 0 } }),
    ]);
    out.attached.push(slug);
  }
  out.unknown.sort();
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (k: string) => (args.indexOf(k) >= 0 ? args[args.indexOf(k) + 1] : undefined);
  const store = arg("--store"), dir = arg("--dir");
  if (!store || !dir) throw new Error("Uso: npx tsx scripts/attach-images.ts --store <link-de-la-tienda> --dir <carpeta>");
  const r = await attachImages(store, dir, { replace: args.includes("--replace") });
  console.log(`Con foto nueva (${r.attached.length}): ${r.attached.join(", ") || "-"}`);
  console.log(`Ya tenían foto, no se tocaron (${r.skipped.length}): ${r.skipped.join(", ") || "-"}`);
  if (r.unknown.length) console.log(`Sin producto con ese link (${r.unknown.length}): ${r.unknown.join(", ")}`);
}

if (process.argv[1] && path.basename(process.argv[1]).startsWith("attach-images")) {
  main()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
