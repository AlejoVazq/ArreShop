/**
 * Crea la demo pública de ropa (SIESTA) si no existe. Se puede correr las veces que haga falta.
 *
 *   npx tsx scripts/demos-ropa.ts
 *   npx tsx scripts/demos-ropa.ts --restablecer   (vuelve a cargar productos, promos, colecciones y guías de la demo)
 *
 * Necesita las variables del .env (DATABASE_URL).
 */
import path from "node:path";
import { db } from "../src/lib/db";
import { createDemoStore, resetDemoStore } from "../src/lib/demos";
import { ROPA_DEMO_BANNER, ROPA_DEMO_SLUG } from "../src/lib/demo-catalogs";

/** Devuelve true si la creó. */
export async function ensureRopaDemo(): Promise<boolean> {
  if (await db.store.findUnique({ where: { slug: ROPA_DEMO_SLUG }, select: { id: true } })) return false;
  const s = await createDemoStore({
    name: "SIESTA", slug: ROPA_DEMO_SLUG, vertical: "indumentaria", primaryColor: "#FF4B1F", logoUrl: "/marcas/siesta.svg",
    whatsapp: "5493415551234", address: "Local de muestra", city: "Rosario", pickupHours: "Martes a sábado de 17 a 21 h", note: "Demo pública de ropa",
  });
  await db.store.update({
    where: { id: s.id },
    data: {
      description: "Ropa para la hora en que todo cierra y la calle queda para los que no duermen.",
      bannerTitle: "Abrimos cuando baja el sol",
      ...ROPA_DEMO_BANNER,
      bannerText: "Drop 01: Hora de la siesta. Para la vereda, la plaza y lo que pinte.",
      announcement: "15% off con transferencia  •  Envío gratis desde $80.000  •  Cambios por talle hasta 30 días",
      transferDiscount: 15, freeShippingFrom: 8000000,
      carrierEnabled: true, carrierName: "Correo Argentino", carrierFlatRate: 790000, carrierDays: "3 a 6 días hábiles",
      pages: {
        update: {
          where: { storeId_slug: { storeId: s.id, slug: "cambios" } },
          data: { content: "¿No te quedó? Pasa.\n\nTenés 30 días para cambiar la prenda por otro talle, otro color u otro producto. Tiene que estar sin uso y con la etiqueta.\n\nEl cambio en el local no tiene costo. Si lo hacés por correo, coordinamos el envío por WhatsApp.\n\nSi compraste online y te arrepentiste, tenés 10 días desde que lo recibís para devolverlo y te reintegramos el dinero." },
        },
        create: [
          { title: "Quiénes somos", slug: "quienes-somos", content: "SIESTA nació en una vereda, un martes de enero a las tres de la tarde.\n\nHacemos ropa cómoda, de tela pesada y en tandas cortas. Nada de esto es urgente: si un talle se agota, dejanos tu mail y te avisamos cuando vuelve." },
        ],
      },
    },
  });
  return true;
}

/** Vuelve la demo al catálogo actual del código. Solo toca la demo: resetDemoStore rechaza cualquier otra tienda. */
export async function refreshRopaDemo() {
  const s = await db.store.findUniqueOrThrow({ where: { slug: ROPA_DEMO_SLUG }, select: { id: true } });
  await resetDemoStore(s.id);
  await db.store.update({ where: { id: s.id }, data: { installments: 3, ...ROPA_DEMO_BANNER } });
}

if (process.argv[1] && path.basename(process.argv[1]).startsWith("demos-ropa")) {
  const base = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const reset = process.argv.includes("--restablecer");
  ensureRopaDemo()
    .then(async (made) => {
      if (!made && reset) await refreshRopaDemo();
      console.log(`${made ? "Creada" : reset ? "Restablecida" : "Ya existía (no se tocó)"}: ${base}/${ROPA_DEMO_SLUG}`);
    })
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
