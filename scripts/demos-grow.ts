/**
 * Crea las demos de grow si no existen (se puede correr las veces que haga falta).
 *
 *   npx tsx scripts/demos-grow.ts                                  → demo pública /growshop-de-muestra
 *   npx tsx scripts/demos-grow.ts --rollup --logo /ruta/logo.jpg   → además, la tienda de Roll Up! (/rollup)
 *
 * Necesita las variables del .env (DATABASE_URL y, para el logo, UPLOAD_DIR). El logo se copia a la
 * carpeta de imágenes subidas: nunca va al repositorio.
 */
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { db } from "../src/lib/db";
import { createDemoStore, type DemoInput } from "../src/lib/demos";

export const GROWSHOP_DEMO: DemoInput = {
  name: "Raíz Grow", slug: "growshop-de-muestra", vertical: "growshop", primaryColor: "#1F3D2B",
  city: "Rosario", whatsapp: "5493415551234", note: "Demo pública de growshop",
};

export const ROLLUP_DEMO: DemoInput = {
  name: "Roll Up! Vivero & Grow", slug: "rollup", vertical: "vivero-growshop", primaryColor: "#007A0A",
  whatsapp: "5492478462554", address: "Blas Parera 1071 y Av. Edison Hortal", city: "Arrecifes",
  instagram: "rollupgrowshop_vivero", pickupHours: "Lunes a sábado de 9 a 13 y de 16 a 21 h", note: "Reunión Roll Up!",
};

/** Copia el logo a UPLOAD_DIR/logos con un nombre aleatorio y devuelve su URL pública. */
async function storeLogo(file: string): Promise<string> {
  const ext = path.extname(file).toLowerCase().replace(".jpeg", ".jpg");
  if (![".jpg", ".png", ".webp"].includes(ext)) throw new Error("El logo tiene que ser JPG, PNG o WEBP");
  const dir = path.join(path.resolve(process.env.UPLOAD_DIR || "./uploads"), "logos");
  await mkdir(dir, { recursive: true });
  const name = `${randomBytes(9).toString("base64url")}${ext}`;
  await copyFile(file, path.join(dir, name));
  return `/uploads/logos/${name}`;
}

/** Crea la demo si no existe (el logo se copia solo en ese caso, así no quedan copias sueltas). Devuelve true si la creó. */
export async function ensureDemo(input: DemoInput, logoFile?: string): Promise<boolean> {
  if (await db.store.findUnique({ where: { slug: input.slug }, select: { id: true } })) return false;
  await createDemoStore({ ...input, logoUrl: logoFile ? await storeLogo(logoFile) : input.logoUrl });
  return true;
}

async function main() {
  const args = process.argv.slice(2);
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  console.log(`${(await ensureDemo(GROWSHOP_DEMO)) ? "Creada" : "Ya existía"}: ${base}/${GROWSHOP_DEMO.slug}`);
  if (args.includes("--rollup")) {
    const i = args.indexOf("--logo");
    const logo = i >= 0 ? args[i + 1] : undefined;
    const created = await ensureDemo(ROLLUP_DEMO, logo);
    console.log(`${created ? "Creada" : "Ya existía (no se tocó)"}: ${base}/${ROLLUP_DEMO.slug}`);
  }
}

// Solo corre al ejecutarlo directo (el seed importa las constantes). Usa la misma conexión que el resto de la app.
if (process.argv[1] && path.basename(process.argv[1]).startsWith("demos-grow")) {
  main()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
