# P3 · Ventas y fidelización — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> **Revalidar contra el código al empezar** (P1 y P2 cambian la tienda y el checkout).

**Goal:** Funciones nativas de venta y retención: carrito abandonado, puntos con referidos, productos relacionados, aviso de stock, reseñas y combos.

**Architecture:**
- La lógica de reglas es **pura** en `src/lib/domain/*.ts` y se testea en unitarios. La persistencia va en `src/lib/*.ts` y se testea en integración.
- Las tareas periódicas son funciones en `src/lib/jobs/`, disparadas por `POST /api/cron/run` (header `Authorization: Bearer $CRON_SECRET`).
- En producción hay un servicio `cron` en `docker-compose.prod.yml` (alpine + curl, cada 10 minutos).

**Tech Stack:** Prisma, Next route handlers y server actions, nodemailer (ya existe), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-10-mitienda-v2-roadmap.md` (§4.3, §4.4, §5)

## Global Constraints
- Montos en centavos, puntos en `Int`. Toda consulta filtra por `storeId`. UI en voseo.
- Cada función se activa o desactiva por tienda y arranca **desactivada**, salvo relacionados.
- Ningún email sale sin SMTP. Sin SMTP, el panel muestra la acción manual (WhatsApp o copiar link).
- `npm test`, `npm run test:int` y `npm run build` en verde por tarea.

## Review Focus
- **Canje de puntos y cancelación:** un pedido pagado con puntos y después cancelado devuelve los puntos canjeados y revierte los ganados. El saldo nunca queda negativo.
- **Doble canje concurrente:** dos checkouts en paralelo con el mismo saldo → solo uno descuenta.
- **Carrito recuperado con productos que ya no existen o sin stock:** el link restaura lo que se puede y avisa lo que no.
- **Cron disparado dos veces a la vez:** no manda recordatorios duplicados (marca atómica `remindersSent`).
- **Combo con un componente de stock ilimitado y otro con stock 2:** el stock del combo es 2, y vender 1 descuenta solo los componentes con stock.

---

### Task 1: Cron interno

**Files:** Create `src/app/api/cron/run/route.ts`, `src/lib/jobs/index.ts`, `tests/int/cron.int.test.ts`. Modify `docker-compose.prod.yml`, `.env.example` (`CRON_SECRET`), `docs/DEPLOY.md`.

**Interfaces:** `export const JOBS: { name: string; run: (now: Date) => Promise<{ processed: number }> }[]`. La ruta corre todos en serie y devuelve JSON `{ name, processed, error? }[]`.

- [ ] Tests:
  - sin secreto → 401
  - con secreto → 200 y la lista de jobs
  - un job que tira error no frena a los demás
- [ ] Implementar. Commit `feat: cron interno`.

### Task 2: Carritos persistidos

**Files:**
- Modify: `prisma/schema.prisma` (`Cart`, `enum CartStatus { ACTIVE, CONVERTED, RECOVERED, EXPIRED }`), `src/components/store/cart.tsx`, `checkout-view.tsx`, `src/lib/checkout.ts`
- Create: `src/lib/carts.ts`, `src/app/[store]/carrito/r/[token]/page.tsx`, `tests/int/carts.int.test.ts`

**Interfaces:**
- `Cart { id, storeId, token @unique, items Json /*{variantId, qty}[]*/, email?, phone?, name?, subtotal Int, status, lastActivityAt, remindersSent Int @default(0), recoveryCoupon String?, orderId String? @unique, createdAt }`
- `saveCartDraft(storeSlug: string, token: string, data: { items: {variantId:string; qty:number}[]; email?: string; phone?: string; name?: string }): Promise<void>`: se llama al completar el email en el checkout (blur, con debounce) y al cambiar ítems con el checkout abierto.
- `placeOrder` recibe `cartToken?` y marca `CONVERTED` + `orderId`.
- `restoreCart(storeSlug, token): Promise<{ lines: CartLine[]; missing: string[] }>`

- [ ] Tests:
  - guardar dos veces el mismo token actualiza y no duplica
  - `placeOrder` con token → CONVERTED
  - restore omite variantes borradas o sin stock y las lista en `missing`
  - el token de otra tienda → vacío
- [ ] Implementar:
  - el token se genera en el cliente y se guarda en `localStorage` (`mt_cart_token_<slug>`)
  - la página `/carrito/r/[token]` restaura y redirige a `/carrito` con un aviso
- [ ] Commit.

### Task 3: Recuperación de carritos

**Files:**
- Create: `src/lib/domain/cart-recovery.ts`, `tests/cart-recovery.test.ts`, `src/lib/jobs/abandoned-carts.ts`, `src/app/admin/(panel)/carritos/page.tsx`
- Modify: `Store` (`cartRecoveryEnabled Boolean @default(false)`, `cartRecoveryCouponPercent Int @default(0)`), sidebar

**Interfaces:**
```ts
export type RecoveryStep = { kind: "first" } | { kind: "second"; withCoupon: boolean } | { kind: "expire" } | null;
export function nextRecoveryStep(c: { status: string; email: string | null; lastActivityAt: Date; remindersSent: number }, cfg: { couponPercent: number }, now: Date): RecoveryStep;
// first: ≥1h inactivo y 0 enviados; second: ≥24h y 1 enviado; expire: ≥30 días; null si no hay email o no está ACTIVE
```

- [ ] Tests unitarios de `nextRecoveryStep`:
  - 59 min → null
  - 61 min → first
  - 24 h con 1 enviado → second
  - con cupón 10 → `withCoupon: true`
  - 31 días → expire
  - sin email → null
  - CONVERTED → null
- [ ] Job:
  - toma los carritos `ACTIVE` de tiendas con la función activada
  - marca atómicamente (`updateMany where remindersSent = n`) y recién después manda el email con el link de recuperación
  - en el segundo, si hay cupón, crea uno de un solo uso (`maxUses 1`, vence a los 7 días)

  Test de integración: dos ejecuciones en paralelo → un solo email (con `sendEmail` mockeado).
- [ ] Panel "Carritos abandonados":
  - lista con valor, contacto, hace cuánto y productos
  - botón **"Enviar por WhatsApp"** (`wa.me/<tel>?text=` con nombre, link y cupón si hay)
  - botón "Copiar link"
  - configuración: activar emails y % del cupón
  - métrica de recuperados del mes
- [ ] Commit `feat: recuperación de carritos abandonados`.

### Task 4: Puntos — dominio

**Files:** Create `src/lib/domain/loyalty.ts`, `tests/loyalty.test.ts`.

**Interfaces:**
```ts
export interface LoyaltyConfig { enabled: boolean; earnPer100: number /*puntos por cada $100*/; pointValueCents: number; minRedeem: number; maxRedeemPercent: number /*tope % del subtotal*/; expiryMonths: number | null; referralBonus: number; referredDiscountPercent: number }
export function pointsEarned(paidCents: number, cfg: LoyaltyConfig): number;            // floor(paid/10000)*earnPer100
export function redeemValueCents(points: number, cfg: LoyaltyConfig): number;
export function maxRedeemablePoints(balance: number, subtotalCents: number, cfg: LoyaltyConfig): number; // respeta minRedeem y el tope %
```
Valores por defecto: `earnPer100 = 1`, `pointValueCents = 100`, `minRedeem = 100`, `maxRedeemPercent = 30`, `expiryMonths = 12`, `referralBonus = 200`, `referredDiscountPercent = 10`.

- [ ] Tests con esos valores:
  - `pointsEarned(1999900) = 199`
  - `maxRedeemablePoints(50, …) = 0` (bajo el mínimo)
  - `maxRedeemablePoints(5000, 1000000) = 3000` (tope 30% de $10.000 = $3.000 = 3000 pts)
  - `redeemValueCents(150) = 15000`
- [ ] Implementar. Commit.

### Task 5: Puntos — persistencia, checkout y panel

**Files:**
- Modify: `prisma/schema.prisma`, `src/lib/checkout.ts`, `src/lib/orders.ts`, `checkout-view.tsx`
- Create: `src/lib/loyalty.ts`, `src/app/[store]/puntos/page.tsx`, `src/app/admin/(panel)/puntos/page.tsx`, `tests/int/loyalty.int.test.ts`

**Interfaces:**
- **Modelos:**
  - `Store.loyalty Json?` (LoyaltyConfig)
  - `LoyaltyAccount { id, storeId, customerId @unique, balance Int @default(0), referralCode @unique, referredById String? }`
  - `LoyaltyEntry { id, accountId, delta Int, type: EARN|REDEEM|EXPIRE|ADJUST|REFERRAL|REVERSAL, orderId?, posSaleId?, note?, expiresAt?, createdAt }`
  - `LoyaltyCode { id, storeId, email, codeHash, expiresAt, usedAt? }`
  - `Order.pointsRedeemed Int @default(0)`
  - `Order.pointsDiscount Int @default(0)`
  - `Order.referralCode String?`
- **Funciones:**
  - `requestLoyaltyCode(storeSlug, email)`: manda un código de 6 dígitos que vence en 15 minutos.
  - `verifyLoyaltyCode(storeSlug, email, code): Promise<{ balance: number; token: string }>`: el token de canje dura 30 minutos y queda firmado con `APP_SECRET`.
  - `earnForOrder(tx, orderId)` se llama al pasar a pagado.
  - `reverseForOrder(tx, orderId)` se llama al cancelar.
  - `redeemInTx(tx, accountId, points, orderId)` hace `updateMany where balance >= points`.
  - `expirePoints(now)` es un job.
- **Referidos:** la tienda acepta `?ref=CODE` (se guarda en `localStorage`), que entra al checkout como `referralCode`. En el **primer** pedido pagado de un cliente nuevo, el referidor recibe `referralBonus` y el referido tiene `referredDiscountPercent` de descuento en ese pedido.

- [ ] Tests de integración:
  - pagar → suma puntos
  - cancelar → `REVERSAL` de ganados y de canjeados
  - canje concurrente → uno solo
  - código vencido o usado → rechaza
  - referido: solo en el primer pedido, y nunca a sí mismo (mismo email)
  - el saldo nunca queda negativo
- [ ] Implementar:
  - **Checkout:** bloque "Usar mis puntos" → pedir código → mostrar el descuento máximo.
  - **Página `/puntos`:** consultar el saldo con email + código, y ver mi link de referido.
  - **Panel "Puntos":** configuración, clientes con saldo, ajuste manual con nota.
  - **Ficha de cliente:** historial de puntos.
- [ ] Commit `feat: programa de puntos con referidos`.

### Task 6: Productos relacionados

**Files:** Create `src/lib/related.ts`, `src/components/store/related-products.tsx`, `tests/int/related.int.test.ts`.

**Interfaces:** `relatedProducts(storeId: string, productId: string, limit = 8): Promise<ProductCardData[]>`. Orden:
1. misma categoría
2. comprados juntos (en los mismos pedidos de los últimos 180 días)
3. destacados

Sin duplicados, sin el propio producto, solo publicados y con stock.

- [ ] Tests de las reglas anteriores.
- [ ] Llenar la ranura `<RelatedProducts/>` de la ficha y el bloque "Te puede interesar" del cajón del carrito.
- [ ] Commit.

### Task 7: Avisame cuando haya stock

**Files:**
- Modify: `prisma/schema.prisma` (`StockAlert { id, storeId, variantId, email, createdAt, notifiedAt? }`, `@@unique([variantId, email])`), `src/lib/stock.ts`
- Create: `src/lib/jobs/stock-alerts.ts`, `src/components/store/stock-alert-form.tsx`, `tests/int/stock-alerts.int.test.ts`

- [ ] Tests:
  - suscribirse dos veces → una fila
  - el stock pasa de 0 a más de 0 → el job notifica una vez y marca `notifiedAt`
  - si sigue en 0, no notifica
- [ ] Implementar:
  - formulario en la ranura `<StockAlertForm/>`
  - en el panel, el producto muestra "N personas esperan stock"
- [ ] Commit.

### Task 8: Reseñas

**Files:**
- Modify: `prisma/schema.prisma` (`Review { id, storeId, productId, orderId, rating Int, text?, authorName, status: PENDING|PUBLISHED|HIDDEN, token @unique, createdAt }`, `@@unique([orderId, productId])`), `Store.reviewsEnabled Boolean @default(false)`, `Store.reviewsAutoPublish Boolean @default(false)`
- Create: `src/lib/jobs/review-requests.ts`, `src/app/[store]/opinar/[token]/page.tsx`, `src/app/admin/(panel)/resenas/page.tsx`, `src/components/store/reviews-summary.tsx`, `tests/int/reviews.int.test.ts`

- [ ] Tests:
  - pedido `DELIVERED` hace 3 días → crea las solicitudes y manda un solo email
  - el token solo sirve para productos de ese pedido
  - rating fuera de 1–5 → rechaza
  - el promedio solo cuenta las `PUBLISHED`
- [ ] Implementar:
  - página para opinar, con estrellas y texto
  - moderación en el panel
  - resumen y lista en la ficha
  - JSON-LD `AggregateRating` en la ficha
- [ ] Commit.

### Task 9: Combos

**Files:**
- Modify: `prisma/schema.prisma` (`enum ProductKind { SIMPLE, BUNDLE }`, `Product.kind`, `BundleItem { id, bundleId, variantId, qty }`), `src/lib/checkout.ts`, `src/lib/stock.ts`, `product-form.tsx`
- Create: `src/lib/domain/bundles.ts`, `tests/bundles.test.ts`, `tests/int/bundles.int.test.ts`

**Interfaces:** `bundleStock(items: { qty: number; stock: number | null }[]): number | null`. Es el mínimo de `floor(stock/qty)`, ignorando los null. Si todos son null, devuelve null.

- [ ] **Tests unitarios:** el caso del Review Focus (null + 2 → 2), `qty` 2 con stock 5 → 2, todos null → null.
- [ ] **Tests de integración:** vender un combo descuenta los componentes con `reason: "BUNDLE"` y `refId` del pedido; cancelar los repone.
- [ ] **Implementar:**
  - en el panel, un producto tipo "Combo" que elige componentes y muestra el ahorro respecto de comprarlos por separado
  - la tienda muestra "Incluye: …"
- [ ] Commit.

### Task 10: Cierre
- [ ] Actualizar `DEFAULT_PLANS.features`: puntos, carritos y reseñas en "Comercio" o superior. Validar el límite por plan en las actions con `planAllows(store, feature)`, con test.
- [ ] Landing: sección de funciones actualizada.
- [ ] Los tres comandos en verde y revisión de la rama.
