import { PrismaClient, type OrderStatus, type PaymentMethod } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { DEFAULT_PLANS } from "../src/lib/plans";
import { slugify } from "../src/lib/domain/slug";
import { createDemoStore } from "../src/lib/demos";
import { ensureDemo, GROWSHOP_DEMO } from "../scripts/demos-grow";
import { ensureRopaDemo } from "../scripts/demos-ropa";
import { db as appDb } from "../src/lib/db";
import { appSecretProblem, superadminPasswordProblem } from "../src/lib/domain/guards";

const db = new PrismaClient();
const tok = () => randomBytes(18).toString("base64url");

async function main() {
  const problem = superadminPasswordProblem({ nodeEnv: process.env.NODE_ENV, password: process.env.SUPERADMIN_PASSWORD });
  if (problem) throw new Error(problem);
  const secretProblem = appSecretProblem({ nodeEnv: process.env.NODE_ENV, secret: process.env.APP_SECRET });
  if (secretProblem) throw new Error(secretProblem);
  for (const p of DEFAULT_PLANS) await db.plan.upsert({ where: { code: p.code }, update: {}, create: p });
  const plan = await db.plan.findUniqueOrThrow({ where: { code: "comercio" } });

  const adminEmail = process.env.SUPERADMIN_EMAIL || "admin@mitienda.local";
  await db.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { name: "Administrador", email: adminEmail, role: "SUPERADMIN", passwordHash: await bcrypt.hash(process.env.SUPERADMIN_PASSWORD || "admin1234", 10) },
  });

  if (process.env.SEED_DEMO === "0") {
    console.log("Planes y superadmin listos (sin datos de demo).");
    return;
  }
  // Demo gestionada del rubro vivero (se resetea desde /superadmin/demos)
  if (!(await db.store.findUnique({ where: { slug: "vivero-de-muestra" } }))) {
    await createDemoStore({ name: "Vivero de muestra", slug: "vivero-de-muestra", vertical: "vivero-growshop", primaryColor: "#2F5D3A", whatsapp: "5493415551234", city: "Rosario", note: "Demo de rubro vivero y growshop" });
    console.log("Demo /vivero-de-muestra creada.");
  }
  // Demo pública de growshop (la misma que crea scripts/demos-grow.ts en producción)
  if (await ensureDemo(GROWSHOP_DEMO)) console.log("Demo /growshop-de-muestra creada.");
  if (await ensureRopaDemo()) console.log("Demo /ropa-de-muestra creada.");
  if (await db.store.findUnique({ where: { slug: "la-esquina" } })) {
    console.log("Datos de demo ya cargados.");
    return;
  }

  const demo = await db.user.upsert({
    where: { email: "demo@mitienda.local" },
    update: {},
    create: { name: "Marta Gómez", email: "demo@mitienda.local", passwordHash: await bcrypt.hash("demo1234", 10) },
  });

  const store = await db.store.create({
    data: {
      ownerId: demo.id, slug: "la-esquina", name: "La Esquina", category: "Almacén y dietética", vertical: "almacen",
      description: "Almacén de barrio con productos frescos, dietética y panadería artesanal.",
      whatsapp: "5493415551234", phone: "341 555-1234", email: "hola@laesquina.com.ar", instagram: "laesquina.almacen",
      address: "Mitre 1450", city: "Rosario", primaryColor: "#1F6F5C", fontStyle: "moderna",
      bannerTitle: "Lo del barrio, ahora online", bannerText: "Pedí hoy y retiralo en el local o te lo llevamos en el día.",
      announcement: "Envío gratis en compras desde $ 30.000",
      transferEnabled: true, transferAlias: "laesquina.almacen", transferHolder: "Marta Gómez", transferBank: "Mercado Pago", transferDiscount: 10,
      cashEnabled: true, cvuEnabled: true,
      pickupEnabled: true, pickupAddress: "Mitre 1450, Rosario", pickupHours: "Lun a Sáb de 8 a 21 h", freeShippingFrom: 3000000,
      carrierEnabled: true, carrierName: "Correo Argentino", carrierFlatRate: 790000, carrierDays: "3 a 6 días hábiles",
      onboardingDone: true,
      subscription: { create: { planId: plan.id, status: "ACTIVE", currentPeriodEnd: new Date(Date.now() + 20 * 86400_000) } },
      shippingZones: { create: [
        { name: "Centro", price: 150000, eta: "En el día", sortOrder: 0 },
        { name: "Echesortu y Alberdi", price: 220000, eta: "En el día", sortOrder: 1 },
        { name: "Fisherton", price: 300000, eta: "24 h", sortOrder: 2 },
      ] },
      coupons: { create: [{ code: "BIENVENIDA10", type: "PERCENT", value: 10 }] },
      pages: { create: [
        { title: "Cómo comprar", slug: "como-comprar", content: "1. Elegí tus productos y agregalos al carrito.\n2. Elegí si lo retirás o te lo llevamos.\n3. Pagá por transferencia o en efectivo.\n4. Te avisamos por WhatsApp cuando esté listo." },
        { title: "Quiénes somos", slug: "quienes-somos", content: "Somos un almacén familiar abierto desde 1987 en la esquina de Mitre y Pasco." },
      ] },
    },
  });

  const cats = ["Almacén", "Dietética", "Panadería", "Bebidas"];
  const catIds: string[] = [];
  for (const [i, name] of cats.entries()) catIds.push((await db.category.create({ data: { storeId: store.id, name, slug: slugify(name), sortOrder: i } })).id);

  const products: [string, number, number | null, number, string, number | null, boolean][] = [
    ["Yerba mate barbacuá x 500 g", 520000, null, 0, "Secada a leña, sabor intenso y duradero.", 40, true],
    ["Aceite de oliva extra virgen 500 ml", 890000, 990000, 0, "Primera prensada en frío, de Mendoza.", 18, true],
    ["Dulce de leche colonial 450 g", 410000, null, 0, "Receta tradicional, ideal repostería.", 25, false],
    ["Mix de frutos secos x 500 g", 690000, null, 1, "Nueces, almendras, castañas de cajú y pasas.", 30, true],
    ["Harina integral orgánica x 1 kg", 250000, null, 1, "Molienda a piedra.", 3, false],
    ["Granola casera x 400 g", 480000, 560000, 1, "Avena, miel, coco y semillas. Sin conservantes.", 12, true],
    ["Pan de masa madre", 450000, null, 2, "Fermentación lenta de 24 h. Sale martes, jueves y sábado.", null, true],
    ["Docena de medialunas de manteca", 720000, null, 2, "Recién horneadas cada mañana.", null, false],
    ["Budín de limón y amapola", 380000, null, 2, "Húmedo, con glasé de limón.", 8, false],
    ["Agua saborizada 1,5 L", 180000, null, 3, "Pomelo, naranja o manzana.", null, false],
    ["Vino Malbec reserva 750 ml", 1250000, null, 3, "Valle de Uco. Ideal carnes.", 0, false],
  ];
  const variantIds: { id: string; price: number; name: string; title: string }[] = [];
  for (const [name, price, compare, cat, desc, stock, featured] of products) {
    const isWater = name.startsWith("Agua");
    const p = await db.product.create({
      data: {
        storeId: store.id, name, slug: slugify(name), price, comparePrice: compare, categoryId: catIds[cat], description: desc, featured,
        options: isWater ? { create: [{ name: "Sabor", values: ["Pomelo", "Naranja", "Manzana"] }] } : undefined,
        variants: { create: isWater ? ["Pomelo", "Naranja", "Manzana"].map((v) => ({ title: v, optionValues: [v], stock: 20 })) : [{ title: "", optionValues: [], stock }] },
      },
      include: { variants: true },
    });
    for (const v of p.variants) variantIds.push({ id: v.id, price, name, title: v.title });
  }

  // Pedidos de los últimos 30 días para que el panel tenga vida
  const names = ["Lucía Fernández", "Juan Pérez", "Sofía Romero", "Martín Díaz", "Carla Benítez", "Diego Sosa", "Valentina Ruiz", "Pablo Acosta", "Julieta Molina", "Tomás Herrera"];
  let number = 1000;
  for (let d = 29; d >= 0; d--) {
    const perDay = Math.floor(Math.random() * 3) + (d % 7 === 5 || d % 7 === 6 ? 2 : 0);
    await db.storeVisit.create({ data: { storeId: store.id, day: new Date(new Date().setUTCHours(0, 0, 0, 0) - d * 86400_000), count: 25 + Math.floor(Math.random() * 60) } });
    for (let k = 0; k < perDay; k++) {
      number++;
      const name = names[Math.floor(Math.random() * names.length)];
      const email = `${slugify(name).replace(/-/g, ".")}@ejemplo.com`;
      const customer = await db.customer.upsert({
        where: { storeId_email: { storeId: store.id, email } },
        update: {},
        create: { storeId: store.id, name, email, phone: `341 15${Math.floor(1000000 + Math.random() * 8999999)}` },
      });
      const picks = [...variantIds].sort(() => Math.random() - 0.5).slice(0, 1 + Math.floor(Math.random() * 3));
      const items = picks.map((v) => ({ ...v, qty: 1 + Math.floor(Math.random() * 2) }));
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const pickup = Math.random() < 0.5;
      const shippingCost = pickup || subtotal >= 3000000 ? 0 : 150000;
      const recent = d <= 1;
      const status: OrderStatus = recent ? (["PENDING", "PAID", "PAID", "PACKED"] as const)[k % 4] : d <= 4 ? "SHIPPED" : Math.random() < 0.06 ? "CANCELED" : "DELIVERED";
      const method: PaymentMethod = (["TRANSFER", "CVU", "CASH", "TRANSFER"] as const)[Math.floor(Math.random() * 4)];
      const created = new Date(Date.now() - d * 86400_000 - Math.floor(Math.random() * 8) * 3600_000);
      const paid = status !== "PENDING" && status !== "CANCELED";
      await db.order.create({
        data: {
          storeId: store.id, number, publicToken: tok(), customerId: customer.id, status,
          contactName: name, contactEmail: email, contactPhone: customer.phone,
          shippingType: pickup ? "PICKUP" : "ZONE", shippingLabel: pickup ? "Retiro en el local" : "Envío a Centro",
          shippingAddress: pickup ? "Mitre 1450, Rosario" : "Córdoba 2200, 3° B", shippingCity: pickup ? null : "Rosario",
          subtotal, discount: 0, shippingCost, total: subtotal + shippingCost, paymentMethod: method,
          paymentStatus: paid ? "APPROVED" : "PENDING", paidAt: paid ? created : null, amountReceived: paid ? subtotal + shippingCost : 0,
          paymentRef: method === "TRANSFER" ? `P${number}` : null,
          cvu: method === "CVU" ? `00000031${Math.floor(1e13 + Math.random() * 9e13)}` : null,
          cvuAlias: method === "CVU" ? `pago.${tok().slice(0, 6).toLowerCase()}.demo` : null,
          createdAt: created,
          items: { create: items.map((i) => ({ variantId: i.id, name: i.name, variantTitle: i.title || null, unitPrice: i.price, quantity: i.qty })) },
          events: { create: [{ type: "created", message: "Pedido recibido", createdAt: created }, ...(paid ? [{ type: "paid", message: "Pago confirmado", createdAt: created }] : [])] },
        },
      });
    }
  }
  await db.store.update({ where: { id: store.id }, data: { orderCounter: number } });
  console.log(`Demo lista: tienda /la-esquina · demo@mitienda.local / demo1234 · superadmin ${adminEmail}`);
}

// Las demos usan la conexión de la app: se cierran las dos.
main().finally(() => Promise.all([db.$disconnect(), appDb.$disconnect()]));
