# P4 · Operación de pedidos — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> **Revalidar contra el código al empezar.**

**Goal:** Que el comercio despache sin fricción:
- tickets para impresora térmica
- envíos con transportista (Correo Argentino por API, Andreani preparado, seguimiento manual)
- empleados con permisos
- avisos push de pedidos nuevos

**Architecture:**
- **Ticket:** es un modelo de datos puro (`TicketLine[]`) que después se dibuja como HTML de 58/80 mm. La web y la Caja (P5) usan el mismo constructor.
- **Envíos:** pasan por la interfaz `CarrierAdapter`, con un adaptador por transportista. Las credenciales se cifran con `crypto.ts` (P0).
- **Acceso por tienda:** pasa de `Store.ownerId` a `StoreMember`.

**Tech Stack:** Next route handlers, Prisma, `web-push` (npm, VAPID propio, sin servicio pago), Vitest con fixtures HTTP (`fetch` mockeado).

**Spec:** `docs/superpowers/specs/2026-12-10-mitienda-v2-roadmap.md` (§4.6, §5, §7.4)

## Global Constraints
- Montos en centavos. Toda consulta filtra por `storeId`. UI en voseo.
- Las credenciales de transportistas **nunca** vuelven al navegador: el formulario muestra "guardada ✓" y un botón "Reemplazar".
- Llamadas a APIs externas con timeout de 15 s, y el error del transportista se muestra traducido al comerciante.
- `npm test`, `npm run test:int` y `npm run build` en verde por tarea.

## Review Focus
- Empleado (STAFF) que entra por URL directa a `/admin/pagos` o `/admin/plan`, o que llama a esas actions → rechazado.
- Dueño que se quita a sí mismo, o el último OWNER que se degrada → no se permite.
- La API de Correo devuelve 500 o tarda: el pedido no queda en un estado intermedio y se puede reintentar sin crear dos envíos (`Shipment.orderId` único + idempotencia).
- Ticket con nombres de producto de 80 caracteres, 40 ítems y montos de 8 dígitos: no se corta ni desborda en 58 mm.
- Suscripción push vencida (410 Gone): se borra sola y no rompe el envío a las demás.

---

### Task 1: Empleados (`StoreMember`)

**Files:**
- Modify: `prisma/schema.prisma` (`StoreMember { id, storeId, userId, role: OWNER|STAFF, createdAt, @@unique([storeId, userId]) }`, `StoreInvite { id, storeId, tokenHash, role, expiresAt, usedAt? }`), `src/lib/auth.ts`, todas las actions del panel, la sidebar
- Create: `src/lib/permissions.ts`, `src/app/admin/(panel)/equipo/page.tsx`, `src/app/invitacion/[token]/page.tsx`, `tests/permissions.test.ts`, `tests/int/members.int.test.ts`
- Migración: por cada `Store`, crear un `StoreMember OWNER` para `ownerId`.

**Interfaces:**
```ts
export type Permission = "orders" | "products" | "customers" | "marketing" | "settings" | "payments" | "plan" | "team" | "pos";
export function can(role: "OWNER" | "STAFF", p: Permission): boolean; // STAFF: orders, products, customers, pos
export async function requireStore(p?: Permission): Promise<{ user; store; role }>; // reemplaza la firma actual; sin permiso → redirect("/admin?sin-permiso")
```
- La regla "una tienda por usuario" pasa a ser "un usuario es OWNER de una sola tienda". Un STAFF puede pertenecer a una tienda.

- [ ] **Tests:**
  - tabla de `can`
  - integración: STAFF llamando a la action de pagos → error
  - la invitación vencida o ya usada se rechaza
  - el último OWNER no se puede degradar ni quitar
- [ ] **Implementar:**
  - página "Equipo": invitar por link (válido 7 días, se comparte por WhatsApp), lista de miembros, quitar
  - la sidebar oculta lo que el rol no puede ver
- [ ] **Commit** `feat: empleados con permisos`.

### Task 2: Modelo de ticket

**Files:** Create `src/lib/tickets/model.ts`, `src/lib/tickets/order-ticket.ts`, `src/lib/tickets/render-html.ts`, `tests/tickets.test.ts`.

**Interfaces:**
```ts
export type TicketLine =
  | { t: "title"; text: string } | { t: "text"; text: string; align?: "left" | "center" | "right"; bold?: boolean }
  | { t: "row"; left: string; right: string; bold?: boolean } | { t: "item"; qty: number; name: string; detail?: string; amount: string }
  | { t: "sep" } | { t: "qr"; data: string } | { t: "barcode"; data: string } | { t: "feed"; lines: number };
export interface TicketDoc { width: 58 | 80; lines: TicketLine[] }
export function buildOrderTicket(o: OrderForTicket, store: StoreForTicket, width: 58 | 80): TicketDoc; // encabezado del local, #pedido, fecha, cliente, entrega/dirección, ítems, totales, medio de pago + estado, nota del cliente, QR al pedido
export function buildPackingSlip(o: OrderForTicket, store: StoreForTicket): TicketDoc; // sin precios, para armar
export function renderTicketHtml(doc: TicketDoc): string; // HTML autónomo, @page { size: 58mm auto } / 80mm, fuente monoespaciada, sin dependencias externas
export function wrapText(s: string, cols: number): string[]; // 58mm=32 cols, 80mm=48 cols
```
`OrderForTicket` y `StoreForTicket` son tipos planos, no de Prisma, para que la Caja los pueda importar.

- [ ] **Tests:**
  - `wrapText` respeta columnas y corta palabras largas
  - `buildOrderTicket` incluye total y medio de pago
  - en 58 mm, un nombre de 80 caracteres ocupa 3 líneas y ninguna supera 32 columnas
  - el remito de armado no contiene "$"
- [ ] **Implementar** y hacer commit.

### Task 3: Impresión desde el panel

**Files:** Create `src/app/admin/(panel)/pedidos/[id]/ticket/route.ts` (HTML), `src/app/admin/(panel)/pedidos/imprimir/route.ts` (varios pedidos). Modify: la página del pedido, la lista de pedidos, `Store` (`ticketWidth Int @default(80)`).

- [ ] Las rutas devuelven `renderTicketHtml` con un script de `window.print()` al cargar, y respetan `requireStore("orders")`.
  - Botones: "Imprimir ticket", "Imprimir remito" y, en la lista, "Imprimir seleccionados".
  - En Configuración: ancho del papel 58 u 80.
- [ ] Test de integración: el pedido de otra tienda → 404.
- [ ] Captura del ticket a 58 y 80 mm. Commit `feat: tickets para impresora térmica`.

### Task 4: Envíos — modelo y seguimiento manual

**Files:**
- Modify: `prisma/schema.prisma` (`enum Carrier { CORREO_ARGENTINO, ANDREANI, OTHER }`, `Shipment { id, orderId @unique, storeId, carrier, service?, trackingCode?, labelUrl?, status: DRAFT|CREATED|LABELED|IN_TRANSIT|DELIVERED|FAILED, externalId?, cost Int?, error?, raw Json?, createdAt, updatedAt }`), página del pedido
- Create: `src/lib/domain/tracking.ts`, `tests/tracking.test.ts`

**Interfaces:** `trackingUrl(carrier: Carrier, code: string): string | null`. Usa las URLs públicas de seguimiento de cada transportista: verificarlas al implementar y fijarlas en el test.

- [ ] Tests de `trackingUrl`.
- [ ] Desde el pedido: "Cargar seguimiento", con transportista y código. Pasa a SHIPPED y el email al comprador incluye el link.
  - Migrar `Order.trackingCode` → `Shipment` (se conserva la columna por compatibilidad de lectura).
- [ ] Commit.

### Task 5: Adaptador Correo Argentino

**Files:**
- Create: `src/lib/carriers/types.ts`, `src/lib/carriers/correo-argentino.ts`, `src/lib/carriers/index.ts`, `tests/carriers/correo.test.ts`, `tests/fixtures/correo/*.json`
- Modify: `Store` (`correoEnabled`, `correoCredentials String?` cifrado), `src/app/admin/(panel)/envios/page.tsx`, `src/lib/domain/shipping.ts`, `src/lib/checkout.ts`

**Interfaces:**
```ts
export interface CarrierAdapter {
  id: Carrier;
  testCredentials(): Promise<{ ok: true } | { ok: false; message: string }>;
  quote(input: { originPostalCode: string; destPostalCode: string; weightGrams: number; dims?: { l: number; w: number; h: number } ; deliveredType: "D" | "S" }): Promise<{ service: string; price: number; days?: string }[]>;
  createShipment(input: { order: OrderForCarrier; packages: { weightGrams: number }[]; idempotencyKey: string }): Promise<{ externalId: string; trackingCode?: string; labelUrl?: string; label?: { mime: string; base64: string } }>;
  getLabel?(externalId: string): Promise<{ mime: string; base64: string }>;
}
export function carrierFor(store: StoreWithCarrierCreds, carrier: Carrier): CarrierAdapter | null;
```
- `Product.weightGrams Int?` (nuevo, con un valor por defecto por tienda: `Store.defaultWeightGrams Int @default(1000)`).
- `Store.originPostalCode String?`
- Checkout: `Order.shippingPostalCode`.

- [ ] **Step 0 — investigación obligatoria:** leer la documentación oficial vigente de la API **MiCorreo** y de **PAQ.AR** (pedirla en el sitio de Correo Argentino o en la web de desarrolladores). Anotar en `docs/carriers/correo-argentino.md`:
  - endpoints, autenticación y si devuelve el rótulo
  - entorno de prueba

  Elegir la API según "devuelve el rótulo y lo puede contratar un comercio chico" y anotarlo como Ruling. Si para tener credenciales de prueba hace falta el dueño → **punto de control 4**: seguir con fixtures.
- [ ] **Tests con `fetch` mockeado y fixtures:**
  - credenciales inválidas → `{ok:false}` con mensaje en voseo
  - `quote` mapea la respuesta a centavos
  - `createShipment` con la misma `idempotencyKey` dos veces → una sola llamada (consulta `Shipment` antes)
  - timeout → error traducido
- [ ] **Implementar:**
  - **Envíos:** conectar la cuenta de Correo con prueba de credenciales, código postal de origen y peso por defecto.
  - **Checkout:** si Correo está conectado, cotiza en vivo por código postal (a domicilio y a sucursal). Si la cotización falla, usa la tarifa fija existente.
  - **Pedido:** "Crear envío en Correo" → guarda el `Shipment` → "Descargar rótulo" (PDF) o, si la API no lo da, "Abrir MiCorreo" + "Cargar seguimiento".
- [ ] **Commit** `feat: envíos con Correo Argentino`.

### Task 6: Adaptador Andreani (preparado)

**Files:** Create `src/lib/carriers/andreani.ts`, `tests/carriers/andreani.test.ts`, `docs/carriers/andreani.md`.

- [ ] Implementar `CarrierAdapter` contra la documentación del sandbox de Andreani, con fixtures, igual que la tarea 5.
- [ ] En el panel aparece como "Andreani (requiere cuenta corriente con API habilitada)". Si no hay credenciales, se ofrece solo el seguimiento manual.
- [ ] Tests con fixtures. Commit.

### Task 7: Avisos push al comercio

**Files:**
- Modify: `prisma/schema.prisma` (`PushSubscription { id, userId, storeId, endpoint @unique, p256dh, auth, createdAt }`), `src/lib/checkout.ts` (después de crear el pedido), `src/lib/orders.ts` (al pagar)
- Create: `public/sw.js`, `src/lib/push.ts`, `src/app/api/push/subscribe/route.ts`, `src/components/admin/push-toggle.tsx`, `tests/int/push.int.test.ts`
- `.env.example`: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`. Script `npm run vapid` para generarlas.

**Interfaces:** `notifyStore(storeId: string, payload: { title: string; body: string; url: string }): Promise<{ sent: number; removed: number }>`.

- [ ] **Tests** con `web-push` mockeado: 410 → borra la suscripción; un error en una suscripción no frena a las demás.
- [ ] **Implementar** "Activar avisos en este dispositivo" en el panel. Avisa en dos casos: pedido nuevo y pago confirmado.
  - El manifest del panel permite "instalar" el panel en el celular. Es solo para los avisos; la Caja es otra cosa.
- [ ] **Commit** `feat: avisos push de pedidos`.

### Task 8: Cierre
- [ ] Actualizar README y DEPLOY con las variables nuevas (VAPID, credenciales).
- [ ] Los tres comandos en verde y revisión de la rama.
