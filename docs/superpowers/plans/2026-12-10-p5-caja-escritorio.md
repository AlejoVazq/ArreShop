# P5 · MiTienda Caja (app de escritorio) — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> **Revalidar contra el código al empezar** (consume P2 barcode, P3 puntos, P4 tickets y permisos).

**Goal:** Una app para Windows que se instala en la PC del local y hace esto:
- vende con lector de códigos o con búsqueda
- trabaja **sin internet**
- sincroniza ventas y stock con la tienda online
- lleva la caja diaria
- imprime tickets en la térmica sin diálogos
- recibe los pedidos online y los imprime

**Architecture:**
- **Servidor:** una API versionada `/api/pos/v1/*` con token de dispositivo (Bearer), emparejado con un código de 8 caracteres que se genera en el panel.
- **App:** Electron + electron-vite + React + Tailwind, en `caja/`.
  - *Proceso main:* dueño de la base local SQLite (`better-sqlite3`), del motor de sincronización y de la impresión.
  - *Renderer:* solo UI. Habla con el main por IPC tipado, vía preload con `contextIsolation`.
- **Sincronización:**
  - El catálogo se baja como **pull incremental** por cursor (`updatedAt` + lápidas).
  - Las ventas van por **outbox** con id generado en el cliente (UUID) e idempotencia en el servidor.
  - El servidor acepta stock negativo para ventas hechas sin conexión (la venta física ya ocurrió) y lo marca como conflicto en el panel.

**Tech Stack:** Electron (última estable), electron-vite, React 19, Tailwind v4, better-sqlite3, electron-builder (NSIS x64), electron-updater (proveedor genérico servido por el VPS), @zxing/browser (cámara), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-10-mitienda-v2-roadmap.md` (§4.1, §4.2, §5, §7.5)

## Global Constraints
- Montos en centavos. UI en voseo y con la identidad de P1.
- Pensada para teclado y lector: todo se puede hacer sin mouse (F-keys documentadas en pantalla).
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` en el renderer. CSP estricta. El token del dispositivo se guarda con `safeStorage`.
- El código compartido se **importa** de `src/lib/domain`, `src/lib/tickets` y `src/lib/pos/contract.ts`, nunca copiado.
- `npm test` + `npm run test:int` (raíz) y `cd caja && npm test && npm run build` en verde por tarea.

## Review Focus
- **Corte de internet a mitad de una venta, o cierre de la app con ventas en el outbox:** al volver, se suben una sola vez (idempotencia por `clientId`) y en orden.
- **Misma variante vendida online y en la Caja sin conexión por la última unidad:** las dos ventas quedan registradas, el stock queda en −1, el panel muestra el conflicto y la Caja ve el stock real en el siguiente pull.
- **Lector que "tipea" un código mientras el foco está en otro campo** (por ejemplo, el monto recibido): no se mezcla. La detección es por velocidad de teclas más Enter.
- **Dispositivo revocado desde el panel:** la próxima llamada da 401, la app lo muestra claro, conserva las ventas pendientes y ofrece re-emparejar sin perderlas.
- **Reloj de la PC mal configurado:** el cursor de sincronización lo da el servidor, nunca la hora local.

---

### Task 1: Servidor — dispositivos y emparejamiento

**Files:**
- Modify: `prisma/schema.prisma` (`PosDevice { id, storeId, name, tokenHash @unique, createdAt, lastSeenAt?, revokedAt?, appVersion? }`, `PosPairingCode { id, storeId, code @unique, expiresAt, usedAt? }`, `Store.posEnabled Boolean @default(false)`)
- Create: `src/lib/pos/auth.ts`, `src/lib/pos/contract.ts`, `src/app/api/pos/v1/pair/route.ts`, `src/app/admin/(panel)/caja/page.tsx`, `tests/int/pos-pair.int.test.ts`

**Interfaces:**
```ts
// contract.ts (zod, compartido)
export const PairRequest = z.object({ code: z.string().length(8), deviceName: z.string().min(1).max(60), appVersion: z.string() });
export const PairResponse = z.object({ token: z.string(), store: z.object({ id: z.string(), name: z.string(), slug: z.string(), logoUrl: z.string().nullable(), ticketWidth: z.union([z.literal(58), z.literal(80)]) }) });
// auth.ts
export async function requirePosDevice(req: Request): Promise<{ device: PosDevice; store: Store }>; // 401 si falta, es inválido o está revocado; actualiza lastSeenAt
```
- El código vence a los 10 minutos y es de un solo uso. El alfabeto es sin ambiguos (sin 0/O/1/I).
- Para generar códigos hace falta el permiso `pos` (P4).

- [ ] **Tests:**
  - código válido → token
  - reusado → 400
  - vencido → 400
  - token revocado → 401
  - token de la tienda A no ve datos de la B
- [ ] **Implementar:**
  - página "Caja" del panel: activar, generar código, lista de dispositivos con última conexión y versión, revocar, link de descarga del instalador
- [ ] **Commit** `feat(pos): emparejamiento de dispositivos`.

### Task 2: Servidor — API de sincronización

**Files:**
- Modify: `prisma/schema.prisma`:
  - `updatedAt` en `Variant` y `Category`
  - `CatalogTombstone { id, storeId, entity, entityId, deletedAt }`
  - `PosSale { id, storeId, deviceId, clientId @unique, number Int, cashSessionId?, customerId?, subtotal, discount, total, payments Json, pointsRedeemed Int @default(0), soldAt, syncedAt, voidedAt?, voidReason? }`
  - `PosSaleItem { id, saleId, variantId?, name, variantTitle?, unitPrice, quantity, discount Int @default(0) }`
  - `CashSession { id, storeId, deviceId, clientId @unique, openedAt, openingCash, closedAt?, countedCash?, expectedCash?, notes? }`
  - `CashMovement { id, sessionId, clientId @unique, type: IN|OUT, amount, reason, at }`
  - `Store.posCounter Int @default(0)`
- Modify: actions de borrado de producto y categoría (escriben lápida)
- Create: `src/app/api/pos/v1/{catalog,sales,cash,orders,customers}/route.ts`, `src/lib/pos/sync.ts`, `tests/int/pos-sync.int.test.ts`

**Interfaces (contract.ts):**
- `GET /catalog?cursor=` → `{ cursor: string, full: boolean, categories: [], products: [{ id, name, categoryId, ageRestricted, imageUrl, variants: [{ id, title, price, stock, sku, barcode }] }], deleted: { entity, id }[] }`. Sin cursor, o con uno de más de 30 días → `full: true`. El cursor es un timestamp del **servidor** codificado.
- `POST /sales` body `{ sales: PosSaleInput[] }` (hasta 50) → `{ results: { clientId, status: "created" | "duplicate", saleId, number, stock: { variantId, stock }[] }[] }`. Usa `applyStockChange(..., { reason: "POS_SALE", allowNegative: true })`. Si se usaron puntos, hace `redeemInTx` (P3). Si hay cliente, hace `earnForPosSale(tx, saleId)`: es una función nueva en `src/lib/loyalty.ts`, con la misma regla que `earnForOrder` y su test de integración en esta tarea.
- `POST /sales/:clientId/void` → anula y repone stock con `reason: "POS_VOID"`.
- `POST /cash` body `{ sessions: CashSessionInput[], movements: CashMovementInput[] }`, idempotente por `clientId`.
- `GET /orders?cursor=` → pedidos online nuevos o cambiados, con `OrderForTicket`.
- `POST /orders/:id/status` → `PACKED` o `DELIVERED` (retiro en el local).
- `GET /customers?q=` → búsqueda por nombre, email o teléfono, con saldo de puntos.

- [ ] **Tests de integración:**
  - pull completo y luego incremental, que solo trae lo cambiado
  - borrar un producto → aparece en `deleted`
  - el mismo `clientId` dos veces → `duplicate`, sin doble descuento
  - venta con stock insuficiente → crea igual y deja stock negativo
  - anular repone
  - lote de 50 en una transacción por venta (una venta mala no tumba las demás: devuelve `status: "error"` con su mensaje)
  - **concurrencia:** venta online + POST de la Caja por la última unidad (Review Focus)
- [ ] **Implementar** y hacer commit.

### Task 3: Panel — ventas del local y conflictos
**Files:** `src/app/admin/(panel)/caja/ventas/page.tsx`, dashboard, `src/app/admin/(panel)/productos/*`.
- [ ] **Ventas del local:** lista por día y dispositivo, detalle y anulación desde el panel con motivo. Las cajas diarias se muestran con su diferencia.
- [ ] **Dashboard:** "Ventas totales = online + local", con desglose.
- [ ] **Productos:** badge "Stock negativo: revisar" con el historial de movimientos de la variante (`StockMovement`).
- [ ] **Test de integración** del agregado de ventas del dashboard. Commit.

### Task 4: Scaffold de la app
**Files:** Create `caja/` (package.json, electron.vite.config.ts, tsconfig con alias `@shared/*` → `../src/lib/*`, `src/main/index.ts`, `src/preload/index.ts`, `src/renderer/*`, `vitest.config.ts`, `electron-builder.yml`).
- [ ] `npm create @quick-start/electron` (plantilla react-ts) **o** armado a mano. Antes de instalar dependencias nuevas, anotarlas en el ledger.
  - Tailwind con los tokens de P1, ventana de 1280×800 mínimo y un solo proceso de renderer.
- [ ] IPC tipado: `caja/src/shared/ipc.ts` con un mapa `{ canal: (args) => resultado }`. El preload expone `window.caja.invoke`.
- [ ] Test smoke: `vitest` de una función pura del main. `npm run build` genera `out/`. Commit `chore(caja): scaffold Electron`.

### Task 5: Base local y motor de sincronización
**Files:** `caja/src/main/db.ts` (esquema SQLite + migraciones por versión), `caja/src/main/api.ts` (cliente HTTP con token y timeout), `caja/src/main/sync.ts`, `caja/tests/sync.test.ts`.

**Interfaces:**
```ts
export class SyncEngine {
  constructor(deps: { db: LocalDb; api: PosApi; now: () => Date; onStatus: (s: SyncStatus) => void });
  pullCatalog(): Promise<void>;       // aplica upserts + deleted, guarda cursor del servidor
  pushOutbox(): Promise<void>;        // en orden de creación; backoff 5s→5min; 401 → status "revoked" y no borra outbox
  pullOrders(): Promise<OrderForTicket[]>; // nuevos desde cursor → para imprimir/avisar
  start(): void; stop(): void;        // pull catálogo c/60s, outbox inmediato + c/15s, pedidos c/15s
}
export type SyncStatus = { online: boolean; pending: number; lastSyncAt: string | null; revoked: boolean; error?: string };
```
- [ ] **Tests** con base en memoria y `PosApi` falsa:
  - pull completo y luego incremental
  - `deleted` borra el registro local
  - outbox: falla de red → reintenta y conserva el orden
  - `duplicate` cuenta como éxito
  - 401 → `revoked`, el outbox queda intacto
  - el cursor que se guarda es el del servidor
- [ ] **Implementar** y hacer commit.

### Task 6: Pantalla de venta
**Files:** `caja/src/renderer/screens/Sale.tsx`, `caja/src/renderer/lib/scanner.ts`, `caja/src/main/sales.ts`, tests.

**Interfaces:** `detectScan(events: { key: string; t: number }[]): string | null`. Es un escaneo si hay ≥6 caracteres con <35 ms entre teclas, terminados en Enter.

- [ ] **Tests:**
  - `detectScan` (tipeo humano → null; ráfaga + Enter → código)
  - `createLocalSale` calcula totales con `computeTotals` compartido y guarda venta + ítems + outbox en una transacción SQLite
  - el stock local baja enseguida
- [ ] **UI:**
  - **Búsqueda:** campo siempre con foco y resultados con stock. El código escaneado agrega directo, y si hay varias variantes se elige con las flechas.
  - **Carrito:** con cantidades y descuento por ítem o total.
  - **Cobro:** efectivo con vuelto, transferencia, tarjeta/posnet, mixto, cliente opcional (busca online y, sin conexión, sobre los clientes cacheados) y canje de puntos solo con conexión.
  - **Final:** imprime el ticket, vuelve a la venta vacía y muestra el indicador de conexión y ventas pendientes en la barra.
  - **Atajos:** F2 buscar, F4 cobrar, F8 anular último ítem, Esc cancelar.
- [ ] Cámara opcional con @zxing/browser para cuando no hay lector. Commit.

### Task 7: Caja diaria
**Files:** `caja/src/renderer/screens/Cash.tsx`, `caja/src/main/cash.ts`, tests.

**Interfaces:** `expectedCash(session, sales, movements): number` = apertura + efectivo de las ventas (las partes en efectivo de los pagos mixtos, sin el vuelto) + ingresos − egresos.

- [ ] **Tests** de `expectedCash`: venta mixta, vuelto y anulada (no cuenta).
- [ ] **UI:**
  - abrir caja con el monto inicial (obligatorio antes de vender, configurable)
  - ingresos y egresos con motivo
  - cerrar caja con el conteo, que muestra la diferencia e imprime un resumen "Cierre Z" con el modelo de ticket (`buildCashCloseTicket` nuevo en `src/lib/tickets/`, con test)
  - las sesiones se sincronizan por `/cash`
- [ ] Commit.

### Task 8: Impresión silenciosa
**Files:** `caja/src/main/print.ts`, `caja/src/renderer/screens/Settings.tsx`.
- [ ] `listPrinters()` vía `webContents.getPrintersAsync()`. `printTicket(doc: TicketDoc)` renderiza `renderTicketHtml(doc)` en un `BrowserWindow` oculto y hace `print({ silent: true, deviceName, margins: { marginType: "none" } })`.
- [ ] **Configuración:** impresora, ancho 58/80, copias, abrir cajón (si la impresora lo soporta vía driver: opción "comando de apertura" documentada como experimental) e "Imprimir prueba".
- [ ] Test unitario del armado de opciones de impresión. **Verificación manual** con la impresora PDF de Windows como impresora de prueba: anotarlo en el ledger. Commit.

### Task 9: Pedidos online en la Caja
**Files:** `caja/src/renderer/screens/Orders.tsx`, `caja/src/main/orders.ts`.
- [ ] Notificación de Windows y sonido al entrar un pedido.
  - Auto-imprimir es opcional, y el ticket de cada pedido sale una sola vez (marca local + `printedAt`).
  - Lista de pedidos de hoy con estado. Botones "Listo para retirar" y "Entregado" (retiro).
- [ ] Test: el mismo pedido traído dos veces se auto-imprime una sola vez. Commit.

### Task 10: Instalador, actualizaciones y descarga
**Files:**
- `caja/electron-builder.yml`: NSIS x64, nombre "MiTienda Caja", ícono de P1, `publish: { provider: generic, url: ${APP_URL}/descargas/caja }`
- `docker-compose.prod.yml` y `Caddyfile`: servir `/descargas/caja/*` desde un volumen
- `docs/CAJA.md`: compilar, publicar una versión, instalar y emparejar
- `caja/src/main/updater.ts`
- [ ] `npm run dist` genera `MiTienda-Caja-Setup-x.y.z.exe` + `latest.yml`.
  - Al iniciar, la app busca actualización y la instala al cerrar.
  - El panel enlaza el instalador más reciente.
- [ ] **PUNTO DE CONTROL 5:** informar que sin certificado de firma Windows muestra "editor desconocido". Ofrecer opciones y costo aproximado y seguir sin firmar si el dueño no decide.
- [ ] **Verificación de punta a punta:** instalar en esta PC y emparejar contra `localhost`. Después:
  - vender con conexión
  - cortar la red (dev server apagado), vender 3 veces y prender
  - verificar en el panel 3 ventas, stock correcto y ninguna duplicada
  - pedido online → aparece en la Caja e "imprime" a PDF

  Registrar en el ledger con capturas.
- [ ] Commit `feat(caja): instalador y auto-actualización`. Cierre: todos los tests y builds en verde y revisión de la rama.
