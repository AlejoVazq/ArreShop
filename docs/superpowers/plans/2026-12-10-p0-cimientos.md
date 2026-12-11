# P0 · Cimientos — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar la base lista para las partes siguientes:
- tests de integración contra Postgres
- todo cambio de stock pasa por un libro de movimientos
- secretos de terceros cifrados
- cancelar un pedido devuelve stock y uso de cupón, de forma atómica

**Architecture:**
- Un proyecto de Vitest aparte (`tests/int`) corre contra la base `mitienda_test`, que se resetea por migraciones al inicio.
- `applyStockChange` centraliza los cambios de stock dentro de una transacción y escribe `StockMovement`.
- `crypto.ts` usa AES-256-GCM con una clave derivada de `APP_SECRET`.

**Tech Stack:** Prisma 6, Postgres 16 (docker, puerto 5433), Vitest 3, node:crypto.

**Spec:** `docs/superpowers/specs/2026-12-10-mitienda-v2-roadmap.md`

## Global Constraints
- Montos en centavos (`Int`). Toda consulta filtra por `storeId`.
- `npm test`, `npm run test:int` y `npm run build` en verde al cerrar cada tarea.
- Textos visibles en español rioplatense con voseo.
- Migraciones con `prisma migrate dev --name <nombre>`. Nunca editar migraciones ya commiteadas.

## Review Focus
- Dos compras simultáneas por la última unidad: exactamente una pasa, y queda un solo `StockMovement` de −1.
- Cancelar dos veces el mismo pedido (doble clic o dos pestañas) repone el stock **una** sola vez.
- Cancelar un pedido con cupón de usos limitados libera un uso, pero `uses` no queda nunca negativo.
- `decryptSecret` con datos alterados o con otra `APP_SECRET` falla de forma explícita y no devuelve basura.
- Variante con `stock = null` (ilimitado): no se registra movimiento de stock ni falla.

---

### Task 1: Harness de tests de integración

**Files:**
- Create: `vitest.int.config.ts`, `tests/int/setup.ts`, `tests/int/factory.ts`, `tests/int/checkout.int.test.ts`, `tests/stubs/server-only.ts`
- Modify: `package.json` (script `test:int`), `vitest.config.ts` (alias `server-only` al stub), `.env.example` (`TEST_DATABASE_URL`)

**Interfaces:**
- Produces:
  - `makeStore(over?: Partial<Prisma.StoreCreateInput>): Promise<Store>`, que crea un usuario y una tienda activa con transferencia habilitada y alias.
  - `makeProduct(storeId: string, opts?: { price?: number; stock?: number | null; variants?: { title: string; stock: number | null }[] }): Promise<Product & { variants: Variant[] }>`
  - `resetDb(): Promise<void>`, que trunca todas las tablas salvo `_prisma_migrations`.

- [ ] **Step 1:** Crear la base `mitienda_test` en el contenedor existente:
  `docker compose exec db createdb -U mitienda mitienda_test`. Expected: sin error, o "already exists".
- [ ] **Step 2:** `vitest.int.config.ts`:
  - `include: ["tests/int/**/*.int.test.ts"]`, `fileParallelism: false`, `setupFiles: ["tests/int/setup.ts"]`
  - `env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgresql://mitienda:mitienda@localhost:5433/mitienda_test"`
  - mismos alias que `vitest.config.ts` más `server-only` → `tests/stubs/server-only.ts` (archivo vacío)

  En `globalSetup`, correr `npx prisma migrate reset --force --skip-seed` con ese `DATABASE_URL`.
- [ ] **Step 3:** Escribir el test que fija el comportamiento actual:
```ts
it("placeOrder descuenta stock y crea el pedido", async () => {
  const s = await makeStore();
  const p = await makeProduct(s.id, { price: 100000, stock: 3 });
  const r = await placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: p.variants[0].id, qty: 2 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup" });
  expect(r.redirectUrl).toMatch(new RegExp(`^/${s.slug}/pedido/`));
  expect((await db.variant.findUniqueOrThrow({ where: { id: p.variants[0].id } })).stock).toBe(1);
});
```
  `baseCheckout` usa nombre, email y teléfono válidos para `checkoutSchema`. El id de la opción de retiro se obtiene de `quoteShipping`; verificá el id real en `src/lib/domain/shipping.ts`.
- [ ] **Step 4:** `npm run test:int`. Expected: PASS (1 test). Si falla por `server-only` o por `next/headers` (email/utils), stubbear en el alias y anotarlo como Ruling.
- [ ] **Step 5:** Commit `test: harness de integración con Postgres`.

### Task 2: Libro de stock (`StockMovement` + `applyStockChange`)

**Files:**
- Modify: `prisma/schema.prisma`, `src/lib/checkout.ts`, `src/lib/orders.ts`, `src/app/admin/(panel)/productos/actions.ts` (edición manual de stock)
- Create: `src/lib/stock.ts`, `tests/int/stock.int.test.ts`

**Interfaces:**
- Produces:
```ts
type StockChange = { storeId: string; variantId: string; delta: number; reason: StockReason; refId?: string; allowNegative?: boolean };
type StockResult = { ok: true; stockAfter: number | null } | { ok: false; available: number };
export async function applyStockChange(tx: Prisma.TransactionClient, c: StockChange): Promise<StockResult>;
export async function setStockManually(storeId: string, variantId: string, newStock: number | null, userNote?: string): Promise<void>; // registra delta MANUAL
```
  Regla: si la variante tiene `stock = null`, devuelve `{ ok: true, stockAfter: null }` sin escribir movimiento. Si `delta < 0` y `!allowNegative`, usa `updateMany` con `stock >= -delta`; si no actualiza nada, devuelve `{ ok:false, available }`.

- [ ] **Step 1:** Agregar `StockMovement` y `enum StockReason` según la §5 del spec, con índices `[storeId, createdAt]` y `[variantId]`. Ejecutar `npx prisma migrate dev --name stock_ledger`.
- [ ] **Step 2:** Tests (fallan primero):
  - `descuenta y registra movimiento` (delta −2, stock 5 → 3, `StockMovement.delta = -2`, `stockAfter = 3`)
  - `no permite negativo` (stock 1, delta −2 → `{ok:false, available:1}`, sin movimiento)
  - `allowNegative deja stock -1` (para la Caja sin conexión)
  - `stock null no registra`
  - `concurrencia`: 2 `placeOrder` en paralelo por la última unidad → una resuelve y la otra rechaza con `CheckoutError`; hay exactamente 1 movimiento.
- [ ] **Step 3:** Implementar `stock.ts`. En `placeOrder`, reemplazar el `updateMany` manual por `applyStockChange(tx, {reason:"ONLINE_ORDER", refId: <orderId>})`. El pedido se crea después, así que hay que generar el id con `cuid()` antes, o hacer `update` del `refId` al final de la transacción; anotar Ruling.
- [ ] **Step 4:** `npm run test:int`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: libro de movimientos de stock`.

### Task 3: Cancelación atómica (stock + cupón)

**Files:**
- Modify: `src/lib/orders.ts` (`restock` → dentro de la transacción de `setOrderStatus`)
- Test: `tests/int/cancel.int.test.ts`

**Interfaces:** `setOrderStatus` conserva su firma.

- [ ] **Step 1:** Tests:
  - `cancelar repone stock una vez`: dos `setOrderStatus(..., "CANCELED")` en paralelo dejan el stock original, con un solo movimiento `ORDER_CANCELED`.
  - `cancelar devuelve uso del cupón`: `uses` 1 → 0.
  - `uses nunca negativo`: un cupón con `uses` 0 queda en 0.
- [ ] **Step 2:** Implementar:
  - Hacer la transición con `updateMany({ where: { id, storeId, status: { not: "CANCELED" } } })` dentro de `db.$transaction`.
  - Solo si `count === 1`, reponer cada ítem con `applyStockChange(... reason "ORDER_CANCELED", refId: orderId)`.
  - Si hay `couponCode`: `coupon.updateMany({ where: { storeId, code, uses: { gt: 0 } }, data: { uses: { decrement: 1 } } })`.
  - El email se manda fuera de la transacción.
- [ ] **Step 3:** `npm run test:int` → PASS. Commit `fix: cancelar repone stock y cupón de forma atómica`.

### Task 4: Cifrado de secretos

**Files:**
- Create: `src/lib/crypto.ts`, `tests/crypto.test.ts`
- Modify: `.env.example` (`APP_SECRET=` con instrucción de generar 32+ bytes), `docker-compose.prod.yml` (pasar `APP_SECRET`, obligatoria), `src/lib/domain/guards.ts` (exigir `APP_SECRET` de 32+ caracteres en producción, mismo patrón que `superadminPasswordProblem`)

**Interfaces:**
- Produces: `encryptSecret(plain: string): string` (formato `v1:<iv b64>:<tag b64>:<data b64>`), `decryptSecret(enc: string): string` (tira `Error("secreto inválido")` si falla), `appSecretProblem(o:{nodeEnv, secret}): string | null`.

- [ ] **Step 1:** Tests:
  - ida y vuelta
  - dos cifrados del mismo texto son distintos (IV aleatorio)
  - dato alterado tira `"secreto inválido"`
  - otra `APP_SECRET` tira error
  - `appSecretProblem` exige 32+ caracteres en producción
- [ ] **Step 2:** Implementar con `scryptSync(APP_SECRET, "mitienda", 32)` y `aes-256-gcm`.
- [ ] **Step 3:** Migrar `Store.mpAccessToken` a cifrado:
  - al guardar desde `settings-actions`
  - lectura tolerante: si no empieza con `v1:`, se usa tal cual (dato viejo)

  Test unitario del helper `readMaybeEncrypted`.
- [ ] **Step 4:** `npm test` + `npm run test:int` + `npm run build` → todo verde. Commit `feat: cifrado de credenciales de terceros`.
