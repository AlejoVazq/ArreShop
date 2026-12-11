# P2 · Rubros y demos — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:**
- Que cada tienda pertenezca a un **rubro** con sus categorías, campos de ficha, productos de ejemplo y funciones propias.
- Primer rubro: **vivero/growshop**, con ficha de cuidados y +18 para parafernalia.
- Que el superadmin pueda crear, entrar, resetear y borrar **demos** para llevar a reuniones.

**Architecture:**
- Los rubros son módulos TS en `src/lib/verticals/`. Reemplazan a `src/lib/samples.ts`.
- `Product.attributes` (JSON) guarda la ficha, validada con un esquema zod que se arma desde el rubro.
- Las demos son tiendas con `isDemo = true`, cada una con un usuario dueño oculto. El superadmin puede abrir su panel con una sesión de impersonación restringida a demos.

**Tech Stack:** Prisma, zod v4, Next server actions, Vitest (unit + int).

**Spec:** `docs/superpowers/specs/2026-12-10-mitienda-v2-roadmap.md` (§4.5, §5, §7.2–7.3)

## Global Constraints
- Montos en centavos. Toda consulta filtra por `storeId`. UI en voseo.
- Los datos de clientes reales (nombre "Roll Up", logo, dirección) **no** se commitean. Se cargan desde el superadmin.
- Fotos de ejemplo solo con el permiso del punto de control 2. Si no hay permiso, se usa el placeholder de `ProductThumb`.
- `npm test`, `npm run test:int` y `npm run build` en verde por tarea.

## Review Focus
- Tienda creada antes de P2 (`vertical = null`, `attributes = {}`): todo sigue funcionando y usa el rubro "general".
- Un comercio cambia de rubro con productos cargados: los atributos que ya no aplican **no se borran**, solo se ocultan.
- Comprador que no confirma +18 y manda el checkout igual (petición fabricada): el servidor rechaza el pedido.
- Impersonación: el superadmin intenta "entrar como" una tienda **no** demo, o un comerciante llama a la action → rechazado.
- Resetear una demo mientras alguien navega su tienda: no deja pedidos huérfanos ni errores 500 visibles.

---

### Task 1: Esquema

**Files:** Modify `prisma/schema.prisma`. Migración `verticals_demos`.

- [ ] **Step 1:** Agregar:
  - `Store.vertical String?`
  - `Store.isDemo Boolean @default(false)`
  - `Store.demoNote String?` (para qué reunión es)
  - `Product.attributes Json @default("{}")`
  - `Product.ageRestricted Boolean @default(false)`
  - `Category.ageRestricted Boolean @default(false)`
  - `Variant.barcode String?`
  - `@@index([barcode])` en `Variant`
- [ ] **Step 2:** Correr `npx prisma migrate dev --name verticals_demos` y `npm run build`. Expected: OK. Commit.

### Task 2: Registro de rubros

**Files:**
- Create: `src/lib/verticals/types.ts`, `src/lib/verticals/index.ts`, `src/lib/verticals/general.ts`, `indumentaria.ts`, `almacen.ts`, `panaderia.ts`, `tests/verticals.test.ts`
- Delete: `src/lib/samples.ts` (su contenido se mueve a los rubros)
- Modify: `src/lib/store-setup.ts`

**Interfaces:**
- Produces:
```ts
export type AttributeField =
  | { key: string; label: string; type: "select"; options: string[]; filterable?: boolean; icon?: string }
  | { key: string; label: string; type: "boolean"; filterable?: boolean; icon?: string }
  | { key: string; label: string; type: "text"; icon?: string };
export interface SampleProduct { name: string; price: number; compare?: number; desc: string; cat: number; attributes?: Record<string, string | boolean>; options?: { name: string; values: string[] }[]; image?: string; barcode?: string }
export interface Vertical {
  id: string; name: string; tagline: string;
  categories: { name: string; ageRestricted?: boolean }[];
  attributeFields: AttributeField[];
  specsTitle: string;            // "Ficha de cuidados" | "Detalles"
  features: { ageGate: boolean };
  samples: SampleProduct[];
  bannerText: string;
  pages?: { title: string; slug: string; content: string }[];
}
export function getVertical(id: string | null | undefined): Vertical; // desconocido → general
export function listVerticals(): Vertical[];
export function attributesSchema(v: Vertical): z.ZodType<Record<string, string | boolean>>;
```
- `addSampleProducts(storeId, verticalId)` reemplaza a `addSampleProducts(storeId, category)`.
- `createStoreFor({..., vertical})` reemplaza a `category`. Se conserva `Store.category` como etiqueta legible.

- [ ] **Step 1:** Tests:
  - todo `sample.cat` es un índice válido
  - toda clave de `sample.attributes` existe en `attributeFields`
  - los valores de un `select` están en `options`
  - `getVertical("nope").id === "general"`
  - `attributesSchema` rechaza una clave desconocida y un valor fuera de opciones, y acepta `{}`
- [ ] **Step 2:** Implementar y migrar las muestras existentes. Actualizar `crear-tienda` para elegir el rubro de `listVerticals()`.
- [ ] **Step 3:** `npm test` → PASS. Commit `feat: registro de rubros`.

### Task 3: Rubro vivero/growshop

**Files:** Create `src/lib/verticals/vivero-growshop.ts`; extender `tests/verticals.test.ts`.

**Contenido fijado:**
- `id: "vivero-growshop"`, `name: "Vivero y growshop"`.
- Categorías:
  - Plantas de interior
  - Plantas de exterior
  - Suculentas y cactus
  - Esquejes
  - Macetas
  - Sustratos
  - Fertilizantes
  - Cultivo e iluminación
  - Parafernalia (`ageRestricted: true`)
- `attributeFields`:
  - `luz` (select: "Sol pleno", "Media sombra", "Sombra"; filterable)
  - `riego` (select: "Poco", "Moderado", "Frecuente"; filterable)
  - `ubicacion` (select: "Interior", "Exterior", "Interior y exterior"; filterable)
  - `mascotas` (boolean "Apta mascotas"; filterable)
  - `tamano` (text "Tamaño aprox.")
  - `maceta` (text "Maceta")
  - `contenido` (text "Contenido", para sustratos y fertilizantes: "50 L", "1 L")
- `specsTitle: "Ficha de cuidados"`, `features.ageGate: true`.
- 24 productos de ejemplo:
  - al menos 2 por categoría
  - precios realistas de Argentina a dic-2026, en centavos
  - uno con variantes (maceta N°12 / N°16 / N°20)
  - todos con `barcode` interno `2000000000XXX` para probar el lector en P5
- Página "Cuidados al recibir tu planta".

- [ ] **Step 1:** Test: `vivero-growshop` tiene 24 muestras, al menos 2 por categoría, y los `barcode` son únicos y de 13 dígitos.
- [ ] **Step 2:** Implementar. `npm test` → PASS. Commit `feat: rubro vivero y growshop`.

### Task 4: Ficha en el panel

**Files:** Modify `src/components/admin/product-form.tsx`, `src/app/admin/(panel)/productos/actions.ts`, `src/app/admin/(panel)/categorias/*`; Test `tests/int/product-attributes.int.test.ts`

- [ ] **Step 1:** Tests de integración de la action de guardado:
  - guarda atributos válidos
  - rechaza un valor fuera de opciones con un mensaje en voseo
  - conserva atributos de claves que el rubro ya no tiene (Review Focus)
  - guarda `barcode` por variante
  - rechaza un `barcode` repetido **dentro de la misma tienda** ("Ese código ya lo usa <producto>")
- [ ] **Step 2:** Implementar:
  - sección "Ficha de cuidados" (título del rubro) en el formulario, generada desde `attributeFields`
  - switch "Solo mayores de 18"
  - campo "Código de barras" por variante, con botón "Generar código interno"
  - switch +18 por categoría en Categorías
- [ ] **Step 3:** `npm run test:int` → PASS. Commit.

### Task 5: Tienda — ficha, filtros y +18

**Files:**
- Create: `src/components/store/product-specs.tsx`, `src/components/store/age-gate.tsx`
- Modify: la ficha de producto, el catálogo, `src/lib/checkout.ts` (`checkoutSchema` + `placeOrder`), `checkout-view.tsx`
- Test: `tests/int/age-gate.int.test.ts`

**Interfaces:**
- `checkoutSchema` suma `adultConfirmed: z.boolean().optional()`.
- `placeOrder` tira `CheckoutError("Tenés que confirmar que sos mayor de 18 para comprar estos productos")` si algún producto o su categoría es `ageRestricted` y `adultConfirmed !== true`.

- [ ] **Step 1:** Tests: pedido con producto +18 sin confirmación → rechaza; con confirmación → crea; categoría +18 con producto sin marca → rechaza.
- [ ] **Step 2:** Implementar:
  - `<ProductSpecs/>` en la ranura de P1: íconos para luz, riego y mascotas, y lista para el resto
  - filtros del catálogo por los campos `filterable`, como chips con query params validados con `pickKey`/zod
  - `<AgeGate/>`: al abrir un producto o categoría +18 muestra un aviso en línea, no un diálogo del navegador; la confirmación se recuerda en `localStorage` por tienda
  - el checkout muestra una casilla obligatoria si hay productos +18
  - en el catálogo, las imágenes +18 se ven con blur hasta confirmar
- [ ] **Step 3:** Capturas (390/1440) de la ficha con cuidados y del aviso +18. `npm run test:int` → PASS. Commit.

### Task 6: Demos en el superadmin

**Files:**
- Create: `src/lib/demos.ts`, `src/app/superadmin/demos/page.tsx`, `src/app/superadmin/demos/actions.ts`, `tests/int/demos.int.test.ts`
- Modify: `src/lib/payments/cvu.ts` (`simulationAllowed` acepta `isDemo`), `src/lib/domain/guards.ts`, `src/app/[store]/layout.tsx` (banner demo), `src/lib/auth.ts`, `prisma/seed.ts`

**Interfaces:**
```ts
export async function createDemoStore(input: { name: string; slug: string; vertical: string; primaryColor?: string; logoUrl?: string | null; whatsapp?: string | null; address?: string | null; city?: string | null; note?: string | null }): Promise<Store>; // crea un usuario dueño oculto (demo+<slug>@mitienda.local, contraseña aleatoria no mostrada) + tienda isDemo + muestras del rubro + 3 pedidos de ejemplo en distintos estados
export async function resetDemoStore(storeId: string): Promise<void>; // solo isDemo: borra pedidos, clientes, carritos, movimientos; recrea muestras y pedidos de ejemplo
export async function deleteDemoStore(storeId: string): Promise<void>; // solo isDemo
export async function impersonateDemo(superadminId: string, storeId: string): Promise<void>; // solo isDemo; crea sesión del dueño demo; registra quién entró
```
- `canSimulateCvu` agrega `isDemo: boolean`. `DEMO_STORE_SLUGS` sigue como respaldo por compatibilidad.

- [ ] **Step 1:** Tests de integración:
  - `createDemoStore` crea la tienda `isDemo` con muestras del rubro y 3 pedidos
  - `resetDemoStore` vuelve al mismo conteo de productos y pedidos
  - `resetDemoStore` sobre una tienda no demo tira error
  - `impersonateDemo` sobre una no demo tira error
  - `canSimulateCvu` con `isDemo` en producción → true
- [ ] **Step 2:** Implementar.
  - **Página "Demos":** lista con link a la tienda, "Entrar al panel", "Resetear" (confirmación en línea) y "Borrar".
  - **Formulario "Nueva demo":** nombre, dirección, rubro, color, logo (upload), WhatsApp, dirección del local y nota.
  - **Banner en la tienda:** "Tienda de demostración · los pedidos no son reales", discreto.
  - **Seed:** reemplazar "la-esquina" por `createDemoStore` con un "Vivero de muestra" (vivero-growshop) y conservar `la-esquina` (general). Los slugs de demos quedan reservados vía `isDemo`.
- [ ] **Step 3:** `npm run test:int` → PASS. Commit `feat: demos gestionadas desde el superadmin`.

### Task 7: Guía de demo para reuniones

**Files:** Create `docs/DEMOS.md`.

- [ ] Paso a paso para preparar la demo de un cliente:
  1. crear la demo
  2. cargar el logo
  3. ajustar productos
  4. resetear después de la reunión
- [ ] Guion de 10 minutos para la reunión:
  - comprar desde el celular
  - ver el pedido en el panel
  - marcar pagado
  - mostrar la ficha de cuidados
  - el "0% de comisión" con la calculadora de la landing
- [ ] Commit. Cierre de la parte: los tres comandos de test/build en verde y revisión de la rama.
