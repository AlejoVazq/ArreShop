# Rubro Growshop, secciones +18 y tienda de Roll Up! — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Secciones de categorías (con +18 por sección), tienda entera +18, rubro "Growshop" nuevo, rubro "Vivero y growshop" con secciones, demo pública `growshop-de-muestra` y tienda `rollup` en producción.

**Architecture:** El "+18 efectivo" de un producto se calcula en una sola función pura (`isAdultProduct`) sobre un `select` de Prisma compartido (`adultSelect`); todo lo que hoy mira `ageRestricted` de producto/categoría pasa a usarla. Las secciones son un modelo nuevo (`Section`) al que apuntan las categorías; los rubros las declaran y `addSampleProducts` las crea. La tienda +18 al entrar es un campo `Store.adultOnly` que el layout de la tienda usa para envolver todo en un aviso.

**Tech Stack:** Next.js 15 (App Router, server actions), Prisma + PostgreSQL, Vitest (unit + int), Tailwind.

**Spec:** `docs/superpowers/specs/2026-12-11-growshop-y-roll-up-design.md`

## Global Constraints

- Textos en español rioplatense con voseo; sin emojis en la UI de la tienda.
- Precios en centavos (`price: 2890000` = $28.900).
- Una tienda sin secciones y con `adultOnly = false` se ve exactamente igual que hoy.
- Sin semillas de cannabis en ningún catálogo de ejemplo.
- El logo de Roll Up! (`Inspo/`) nunca se commitea; `Inspo/` ya está en `.gitignore`.
- Fotos nuevas: Openverse, solo CC0/PDM, registradas en `docs/design/fotos.md`, JPG ~1200 px de ancho en `public/fotos/`.
- Tests: `npm run test` (unit), `npm run test:int` (necesita Postgres en `localhost:5433`: `docker start mitienda-db-1`). Tipos: `npx tsc --noEmit`.
- Al editar archivos existentes, conservar sus finales de línea (varios son CRLF): usar el editor, no `sed -i`.
- Commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Búsqueda (`?q=`) o "Todos los productos" que devuelve productos de una sección +18** → la tarjeta sale borrosa (`AdultBlur`) porque `productCardInclude` trae la sección. Test en Task 3.
2. **Link directo a la ficha de un producto de una sección +18** (compartido por WhatsApp) → la ficha pide la edad. Test en Task 3 (vía `isAdultProduct` sobre el include de la ficha).
3. **Borrar una sección** → sus categorías quedan sin sección (`sectionId = null`) y dejan de ser +18 por sección; nada se rompe. Test en Task 2.
4. **Combo armado en una categoría común que incluye un producto +18** → el checkout exige confirmar la edad. Test en Task 3.
5. **Carrito con producto de sección +18 en una tienda `adultOnly = false`** → "Te puede interesar" no sugiere productos +18 y el checkout pide confirmación. Test en Task 3.

---

### Task 1: `isAdultProduct` (dominio)

**Files:**
- Create: `src/lib/domain/adult.ts`
- Test: `tests/adult.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type AdultInfo = {
    ageRestricted: boolean;
    category?: { ageRestricted: boolean; section?: { ageRestricted: boolean } | null } | null;
    bundleItems?: { variant: { product: Omit<AdultInfo, "bundleItems"> } }[];
  };
  export function isAdultProduct(p: AdultInfo, storeAdultOnly?: boolean): boolean;
  ```

- [ ] **Step 1: Write the failing tests** in `tests/adult.test.ts`, `describe("isAdultProduct")`:
  - `isAdultProduct({ ageRestricted: false })` → `false`
  - `{ ageRestricted: true }` → `true`
  - `{ ageRestricted: false, category: { ageRestricted: true } }` → `true`
  - `{ ageRestricted: false, category: { ageRestricted: false, section: { ageRestricted: true } } }` → `true`
  - `{ ageRestricted: false, category: { ageRestricted: false, section: null } }` → `false`
  - combo: `{ ageRestricted: false, bundleItems: [{ variant: { product: { ageRestricted: false, category: { ageRestricted: false, section: { ageRestricted: true } } } } }] }` → `true`
  - `isAdultProduct({ ageRestricted: false }, true)` → `true`
- [ ] **Step 2:** `npx vitest run tests/adult.test.ts` → FAIL (módulo no existe).
- [ ] **Step 3:** Implementar en `src/lib/domain/adult.ts` (puro, sin Prisma).
- [ ] **Step 4:** `npx vitest run tests/adult.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat: cálculo único de producto +18 (producto, categoría, sección, combo)`.

### Task 2: Esquema: `Section`, `Category.sectionId`, `Store.adultOnly`

**Files:**
- Modify: `prisma/schema.prisma` (modelos `Store`, `Category`; nuevo `Section`)
- Create: `prisma/migrations/<timestamp>_sections_adult_only/migration.sql` (con `npx prisma migrate dev --name sections_adult_only`)
- Test: `tests/int/sections.int.test.ts`

**Interfaces:**
- Produces (Prisma):
  ```prisma
  model Section {
    id            String     @id @default(cuid())
    storeId       String
    store         Store      @relation(fields: [storeId], references: [id], onDelete: Cascade)
    name          String
    slug          String
    description   String?
    sortOrder     Int        @default(0)
    ageRestricted Boolean    @default(false)
    categories    Category[]
    @@unique([storeId, slug])
  }
  // Category: sectionId String? ; section Section? @relation(fields: [sectionId], references: [id], onDelete: SetNull)
  // Store: adultOnly Boolean @default(false) ; sections Section[]
  ```

- [ ] **Step 1: Write the failing test** `tests/int/sections.int.test.ts`: `"borrar una sección deja sus categorías sin sección"`: crear tienda (`makeStore`), sección `grow` +18, categoría con `sectionId`; `db.section.delete`; `expect((await db.category.findUniqueOrThrow(...)).sectionId).toBeNull()`.
- [ ] **Step 2:** `npx vitest run -c vitest.int.config.ts tests/int/sections.int.test.ts` → FAIL (no existe `db.section`).
- [ ] **Step 3:** Editar el esquema y generar la migración.
- [ ] **Step 4:** Correr el test → PASS; `npx tsc --noEmit` OK.
- [ ] **Step 5: Commit** `feat: secciones de categorías y tienda +18 al entrar (esquema)`.

### Task 3: Usar `isAdultProduct` en todo el circuito de compra y catálogo

**Files:**
- Modify: `src/lib/store-public.ts` (`productCardInclude`, nuevo `adultSelect`)
- Modify: `src/lib/checkout.ts:55,82` · `src/app/[store]/checkout-actions.ts:37` · `src/app/[store]/related-actions.ts` · `src/lib/related.ts` (include) · `src/components/store/product-card.tsx:21` · `src/app/[store]/productos/[slug]/page.tsx:56`
- Test: `tests/int/age-gate.int.test.ts` (agregar casos), `tests/int/related.int.test.ts` (agregar caso)

**Interfaces:**
- Consumes: `isAdultProduct`, `AdultInfo` (Task 1); `Section`, `Store.adultOnly` (Task 2).
- Produces: `export const adultSelect` en `src/lib/store-public.ts` — el `select` de Prisma que devuelve exactamente la forma `AdultInfo` (`ageRestricted`, `category { ageRestricted, section { ageRestricted } }`, `bundleItems { variant { product { ageRestricted, category {…section} } } }`). `productCardInclude.category` pasa a incluir `section: { select: { ageRestricted: true } }` y se agregan `bundleItems` con la misma forma.

- [ ] **Step 1: Write the failing tests** en `tests/int/age-gate.int.test.ts` (mismo helper `order`):
  - `"una sección +18 alcanza aunque producto y categoría no estén marcados"`: sección `ageRestricted: true`, categoría en esa sección, producto en esa categoría → `order(slug, variantId)` rechaza con `new CheckoutError("Tenés que confirmar que sos mayor de 18 para comprar estos productos")`; con `true` crea el pedido.
  - `"un combo con un producto +18 pide la edad"`: producto A +18, combo B (`kind: "BUNDLE"`, `bundleItems: [{ variantId: A.variants[0].id, qty: 1 }]`) sin marcar → `order(slug, B.variants[0].id)` rechaza.
  - `"en una tienda adultOnly todo pide la edad"`: `makeStore({ adultOnly: true })`, producto común → rechaza sin confirmación.
  - En `tests/int/related.int.test.ts`: `"no sugiere productos de una sección +18"`: dos productos de la misma categoría dentro de una sección +18 + uno común; `cartSuggestionsAction(slug, [comun.id])` no devuelve los de la sección.
- [ ] **Step 2:** Correr ambos archivos → los casos nuevos FALLAN.
- [ ] **Step 3:** Reemplazar cada chequeo `ageRestricted || category?.ageRestricted` por `isAdultProduct(p, store.adultOnly)`, trayendo `adultSelect` en las consultas correspondientes (checkout: la consulta de la línea 55 trae `adultSelect` del producto y `store.adultOnly`).
- [ ] **Step 4:** Correr ambos archivos → PASS; `npx tsc --noEmit` OK.
- [ ] **Step 5: Commit** `feat: el +18 de sección, combo y tienda vale en checkout, relacionados y catálogo`.

### Task 4: Rubros con secciones, `adultOnly` y combos de ejemplo

**Files:**
- Modify: `src/lib/verticals/types.ts`, `src/lib/store-setup.ts` (`createStoreFor`, `addSampleProducts`), `src/lib/demos.ts` (`resetDemoStore`)
- Test: `tests/verticals.test.ts`, `tests/int/store-setup.int.test.ts`, `tests/int/demos.int.test.ts`

**Interfaces:**
- Produces (en `types.ts`):
  ```ts
  categories: { name: string; ageRestricted?: boolean; section?: string }[]; // section = slug de Vertical.sections
  sections?: { name: string; slug: string; description: string; ageRestricted?: boolean }[];
  features: { ageGate: boolean; adultOnly?: boolean };
  sampleBundles?: { name: string; price: number; desc: string; cat: number; image?: string; items: { sample: number; qty: number }[] }[]; // sample = índice en samples
  ```
- `createStoreFor` guarda `adultOnly: vertical.features.adultOnly ?? false`. `addSampleProducts` crea las secciones (upsert por `storeId_slug`, en orden), asigna `sectionId` a cada categoría y crea los combos (`kind: "BUNDLE"`, `bundleItems` con la primera variante del sample indicado) después de los productos. `resetDemoStore` borra también `section` (después de categorías).

- [ ] **Step 1: Write the failing tests:**
  - `tests/verticals.test.ts`, dentro del loop por rubro: `"toda category.section existe en sections"`; `"todo sampleBundles[].items[].sample es un índice válido y cat también"`; `"si hay sections, ningún slug repetido"`.
  - `tests/int/store-setup.int.test.ts`: `"addSampleProducts crea secciones y asigna categorías"` con `vi.mock("@/lib/verticals", …)` devolviendo un rubro mínimo con 2 secciones, 2 categorías, 2 samples y 1 combo → `db.section.count` = 2, la categoría 1 tiene `sectionId` de la sección 1, existe 1 producto `kind: "BUNDLE"` con 1 `bundleItem`. Y `"un rubro adultOnly crea la tienda con adultOnly"`.
  - `tests/int/demos.int.test.ts`: `"resetear una demo con secciones las vuelve a crear sin duplicar"` → después de `resetDemoStore`, `db.section.count({ where: { storeId } })` igual que antes.
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm run test` y los tres archivos int → PASS.
- [ ] **Step 5: Commit** `feat: los rubros declaran secciones, tienda +18 y combos de ejemplo`.

### Task 5: Tienda pública: secciones y aviso +18 al entrar

**Files:**
- Create: `src/components/store/store-age-gate.tsx` (cliente)
- Modify: `src/lib/store-public.ts` (`getPublicStore` incluye `sections` ordenadas y `category.sectionId`), `src/app/[store]/layout.tsx`, `src/app/[store]/page.tsx`, `src/app/[store]/productos/page.tsx`, `src/components/store/header.tsx`
- Test: `tests/int/storefront-sections.int.test.ts`

**Interfaces:**
- Consumes: `useAdultConfirmed` de `src/components/store/age-gate.tsx` (misma clave `mt-adult-${slug}`).
- Produces:
  - `export function StoreAgeGate({ storeSlug, name, logoUrl, children }: { storeSlug: string; name: string; logoUrl: string | null; children: React.ReactNode })` — pantalla completa con logo/nombre, "Esta tienda es para mayores de 18", botones "Soy mayor de 18" / "Salir" (este último a `/`). Mientras `ok === null` no muestra nada (evita parpadeo).
  - `export function homeSections(store, categories)` en `src/lib/store-public.ts`: devuelve `{ id, name, slug, description, ageRestricted, image: string | null, count: number }[]` solo si hay ≥2 secciones con productos publicados; si no, `[]`.
  - Parámetro de catálogo `?seccion={slug}`.

- [ ] **Step 1: Write the failing test** `tests/int/storefront-sections.int.test.ts` para `homeSections`: tienda sin secciones → `[]`; con 1 sección → `[]`; con 2 secciones con productos → 2 elementos en `sortOrder`, `count` correcto, `ageRestricted` copiado; sección sin productos publicados → excluida.
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3: Implementar:**
  - `homeSections` y su uso en la portada: bloque "Secciones" arriba de "Categorías" con una tarjeta grande por sección (nombre, descripción, cantidad, foto; sello "+18" y foto dentro de `AdultBlur` si es +18), enlazando a `/{slug}/productos?seccion={slug}`. "Categorías" se agrupa por sección con un subtítulo.
  - Portada: "Destacados" y "Lo último que entró" excluyen en el servidor los productos para los que `isAdultProduct(p) === true` cuando la tienda **no** es `adultOnly` (en una `adultOnly` todo está detrás del aviso, así que no se filtra).
  - Catálogo: con `?seccion=`, filtrar por `category: { sectionId }`, título = nombre de la sección, chips = solo categorías de esa sección; si la sección es +18, la grilla va dentro de `AgeGate` (igual que hoy con `cat.ageRestricted`). Si la categoría elegida pertenece a una sección +18, también.
  - Header (menú móvil y desktop): categorías agrupadas bajo el nombre de su sección, con "+18" en la sección que lo sea. Tiendas sin secciones: igual que hoy.
  - Layout: si `s.adultOnly`, envolver `<main>` y el header en `StoreAgeGate` (el aviso de demo y el anuncio quedan visibles arriba).
- [ ] **Step 4:** Correr el test → PASS; `npx tsc --noEmit`; `npm run build` OK.
- [ ] **Step 5: Verificación manual** con `npm run dev` y la tienda de Task 6/7 si ya existen; si no, con una tienda de prueba con 2 secciones: portada con tarjetas, entrar a la sección +18 pide edad una sola vez, búsqueda muestra +18 borroso.
- [ ] **Step 6: Commit** `feat: secciones en la tienda y aviso +18 al entrar`.

### Task 6: Panel: secciones y "Pedir +18 al entrar"

**Files:**
- Modify: `src/app/admin/(panel)/categorias/page.tsx`, `src/app/admin/(panel)/categorias/actions.ts`, `src/app/admin/(panel)/diseno/page.tsx`, `src/app/admin/(panel)/diseno/design-fields.tsx` y su action de guardado
- Test: `tests/int/sections-admin.int.test.ts`

**Interfaces:**
- Produces (server actions en `categorias/actions.ts`, todas con `requireStore()` y filtrando por `storeId`):
  `createSectionAction(_: ActionResult, fd: FormData): Promise<ActionResult>` (campo `name`), `renameSectionAction(fd)` (`id`, `name`), `toggleAdultSectionAction(fd)` (`id`), `deleteSectionAction(fd)` (`id`), `setCategorySectionAction(fd)` (`id` de categoría, `sectionId` o vacío = sin sección). Todas hacen `revalidatePath("/admin/categorias")` y `revalidatePath(\`/${store.slug}\`, "layout")`.
- Diseño: checkbox `adultOnly` "Pedir +18 al entrar a la tienda" con ayuda "Antes de ver cualquier página, el cliente confirma que es mayor de edad."

- [ ] **Step 1: Write the failing test:** las actions no se pueden llamar sin sesión, así que el test cubre la lógica extraída: mover la validación a `src/lib/sections.ts` con `setCategorySection(storeId: string, categoryId: string, sectionId: string | null): Promise<void>` que **ignora** una `sectionId` de otra tienda. Test: `"no asigna una sección de otra tienda"` → la categoría queda con `sectionId` null.
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3:** Implementar `src/lib/sections.ts` y las actions/UI (lista de secciones arriba con renombrar/+18/borrar; un `<select>` "Sección" por categoría).
- [ ] **Step 4:** Test → PASS; `npx tsc --noEmit` OK.
- [ ] **Step 5: Commit** `feat: secciones y tienda +18 desde el panel`.

### Task 7: Rubro "Growshop"

**Files:**
- Create: `src/lib/verticals/growshop.ts`
- Modify: `src/lib/verticals/index.ts` (agregar `growshop` a `ALL` después de `viveroGrowshop`)
- Create: fotos en `public/fotos/` + filas en `docs/design/fotos.md`
- Test: `tests/verticals.test.ts` (ya cubre el rubro por el loop) + caso nuevo

**Interfaces:**
- Consumes: tipos de Task 4.
- Produces: `export const growshop: Vertical` con `id: "growshop"`, `name: "Growshop"`, `tagline: "Indoor, iluminación, fertilizantes y parafernalia"`, `features: { ageGate: true, adultOnly: true }`, `specsTitle: "Detalles"`, sin `sections`.

- [ ] **Step 1: Write the failing test** en `tests/verticals.test.ts`: `"growshop: tienda +18, ~30 productos, 2 combos y sin semillas"` → `getVertical("growshop").features.adultOnly === true`; `samples.length` entre 28 y 34; `sampleBundles.length === 2`; ningún `name`/`desc` matchea `/semilla/i`; la categoría "Parafernalia" tiene `ageRestricted: true`.
- [ ] **Step 2:** `npx vitest run tests/verticals.test.ts` → FAIL.
- [ ] **Step 3: Escribir el rubro** según la spec §2:
  - Categorías en este orden: Carpas e indoor · Iluminación · Extracción y clima · Fertilizantes · Sustratos y macetas · Medición y control · Esquejes · Cosecha y curado · Parafernalia (`ageRestricted: true`).
  - `attributeFields`: `marca` (text, "Marca"), `etapa` (select "Etapa": Crecimiento / Floración / Todo el ciclo, filterable), `cobertura` (select "Cobertura": 60×60 / 80×80 / 100×100 / 120×120, filterable), `potencia` (text), `contenido` (text).
  - ~30 `samples` con marcas del mercado argentino (Namaste, Top Crop, Growtech, Biobizz, Growmix, Atami, RAW, OCB, Lion Rolling Circus, Chikamasa) y precios de referencia de dic-2026 (relevados en elgrowshop, upgrowshop y astrogrow, p. ej. carpa 80×80 ≈ $120.000, panel LED Growtech ≈ $181.250, extractor 4" ≈ $31.818, Top Crop 250 ml ≈ $10.000, Growmix 80 L ≈ $31.010, medidor pH ≈ $13.939, tijera Chikamasa ≈ $84.200). Variantes de tamaño/contenido donde corresponda; 4–5 con `compare`.
  - `sampleBundles`: "Kit indoor 80×80 completo" (carpa 80×80 + LED + extractor + timer, precio ≈ 8 % menos que la suma) y "Kit nutrición Top Crop" (3 fertilizantes Top Crop).
  - `pages`: "Cómo armar tu primer indoor" (6–8 pasos cortos, voseo).
  - `bannerText`: "Todo para tu indoor, con asesoramiento de verdad. Retirá en el local o te lo mandamos."
  - Fotos: buscar en Openverse (CC0/PDM) carpa de cultivo, panel LED, extractor/ventilación, botellas de fertilizante, medidor de pH, sustrato, tijera de poda, picador, papel de armar, frasco; descargar a `public/fotos/grow-*.jpg` (~1200 px), registrar cada una en `docs/design/fotos.md`. Sin foto → sin `image` (usa el placeholder).
- [ ] **Step 4:** `npm run test` → PASS.
- [ ] **Step 5: Commit** `feat: rubro Growshop con catálogo, combos y fotos`.

### Task 8: Rubro "Vivero y growshop" con secciones

**Files:**
- Modify: `src/lib/verticals/vivero-growshop.ts`
- Test: `tests/verticals.test.ts` (caso nuevo)

**Interfaces:**
- Consumes: tipos de Task 4; puede importar muestras de `growshop.ts` (reusar objetos y reindexar `cat`).

- [ ] **Step 1: Write the failing test:** `"vivero-growshop: secciones Vivero y Grow (+18), esqueje de potus, 12+ productos de grow"` → `sections` slugs `["vivero", "grow"]`, `grow.ageRestricted === true`; todas las categorías tienen `section`; cuenta de samples en categorías de `grow` ≥ 12; existe un sample cuyo nombre matchea `/esqueje de potus/i`.
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3:** Reordenar según la spec §3: **Vivero** = Plantas de interior, Plantas de exterior, Suculentas y cactus, Esquejes, Macetas, Sustratos y tierras, Herramientas; **Grow** (+18) = Indoor e iluminación, Extracción y clima, Fertilizantes de cultivo, Medición, Parafernalia. Conservar las muestras de vivero (ajustar `cat`), mover LED/hidropónico/fertilizante de floración a Grow y sumar del rubro Growshop hasta ≥12. Descripciones de sección: Vivero "Plantas, esquejes, macetas y tierras"; Grow "Indoor, luces, fertilizantes y parafernalia".
- [ ] **Step 4:** `npm run test` y `tests/int/store-setup.int.test.ts` → PASS.
- [ ] **Step 5: Commit** `feat: Vivero y growshop separado en secciones Vivero y Grow +18`.

### Task 9: Demos: script, seed, landing y documentación

**Files:**
- Modify: `src/lib/demos.ts` (`DemoInput` + `createDemoStore`), `prisma/seed.ts`, `src/app/page.tsx:19`, `docs/DEMOS.md`
- Create: `scripts/demos-grow.ts`
- Test: `tests/int/demos.int.test.ts`

**Interfaces:**
- Produces: `DemoInput` gana `instagram?: string | null; pickupHours?: string | null`, guardados por `createDemoStore`.
- `scripts/demos-grow.ts` (se corre con `npx tsx scripts/demos-grow.ts [--rollup --logo <ruta>]`, con el `.env` cargado): idempotente; crea `growshop-de-muestra` si no existe con `{ name: "Raíz Grow", slug: "growshop-de-muestra", vertical: "growshop", primaryColor: "#1F3D2B", city: "Rosario", whatsapp: "5493415551234", note: "Demo pública de growshop" }`. Con `--rollup` crea `rollup` si no existe con `{ name: "Roll Up! Vivero & Grow", slug: "rollup", vertical: "vivero-growshop", primaryColor: <verde medido del logo>, whatsapp: "5492478462554", address: "Blas Parera 1071 y Av. Edison Hortal", city: "Arrecifes", instagram: "rollupgrowshop_vivero", pickupHours: "Lunes a sábado de 9 a 13 y de 16 a 21 h", note: "Reunión Roll Up!" }`; con `--logo` copia el archivo a `UPLOAD_DIR/logos/` con nombre aleatorio (como `src/lib/upload.ts`) y guarda `logoUrl`. Imprime los links.
- El color de Roll Up!: medirlo sobre `Inspo/711686494_…jpg` (píxel del texto "ROLL UP!") y escribirlo literal en el script.

- [ ] **Step 1: Write the failing test** en `tests/int/demos.int.test.ts`: `"createDemoStore guarda instagram y horario"` → `createDemoStore({ …, instagram: "x", pickupHours: "9 a 13" })` y la tienda los tiene.
- [ ] **Step 2:** Correr → FAIL.
- [ ] **Step 3:** Implementar `DemoInput`, el script, el seed (con `SEED_DEMO` distinto de `"0"` crea también `growshop-de-muestra` con los mismos datos que el script, llamando a una función exportada del script o a `createDemoStore` directo), y la landing: la tarjeta "Growshops" pasa a `demo: "growshop-de-muestra"`. `docs/DEMOS.md`: sección "Demos con secciones y +18" (cómo funcionan, qué decir en el guion: "Mirá: entrás a Grow y te pide la edad una sola vez") y cómo correr el script.
- [ ] **Step 4:** Test → PASS; correr el script contra la base local dos veces (la segunda no crea nada) y abrir `/growshop-de-muestra` y `/rollup` en `npm run dev`.
- [ ] **Step 5: Commit** `feat: demo pública de growshop, script de demos y link en la landing`.

### Task 10: Verificación completa y despliegue

- [ ] **Step 1:** `npx tsc --noEmit`, `npm run test`, `npm run test:int`, `npm run build` → todo OK.
- [ ] **Step 2:** Push a `v2/p3-ventas` y actualizar la descripción del PR #1 con lo nuevo.
- [ ] **Step 3:** En el servidor: `arreshop-actualizar` (aplica la migración).
- [ ] **Step 4:** Copiar el logo: `scp Inspo/711686494_….jpg vps:/tmp/rollup-logo.jpg`; en el servidor, con el `.env` cargado y como usuario `arreshop`: `npx tsx scripts/demos-grow.ts --rollup --logo /tmp/rollup-logo.jpg`; borrar `/tmp/rollup-logo.jpg`.
- [ ] **Step 5:** Resetear `vivero-de-muestra` una vez (desde `/superadmin/demos` o llamando a `resetDemoStore`) para que tome las secciones.
- [ ] **Step 6:** Verificar por HTTPS: `/growshop-de-muestra` muestra el aviso +18 al entrar; `/rollup` muestra logo, tarjetas Vivero y Grow, y Grow pide la edad; `/vivero-de-muestra` con secciones; la landing enlaza "Growshops" → `/growshop-de-muestra`; `/rollup` no aparece en la landing.
