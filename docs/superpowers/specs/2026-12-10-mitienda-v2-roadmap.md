# MiTienda v2 — Superplan (hoja de ruta y diseño general)

Fecha: 2026-12-10 · Estado: **borrador para revisión del dueño**

Es la guía de todo el proyecto. Cada parte tiene su plan de implementación en `docs/superpowers/plans/` (ver la tabla al final).
Los planes de las partes 3 a 6 se **revalidan contra el código al empezar cada una**, porque las partes anteriores cambian lo que encuentran.

---

## 1. Intención

MiTienda (plataforma multi-tienda con 0% de comisión y abono mensual) pasa de prototipo a producto que se pueda vender en locales reales.

- El primer cliente es **Roll Up Growshop** (vivero + growshop, Arrecifes, PBA). Tiene local a la calle, vende plantas, esquejes, macetas, sustratos, fertilizantes y parafernalia, y hoy vende por Instagram.
- Hay otro posible cliente, de rubro todavía no definido.

### Por qué ahora
- El dueño va a ir a reuniones con comercios y quiere llevar una **demo armada para el rubro de cada uno**.
- La estética actual "se nota hecha con IA". Para vender, la plataforma tiene que verse como un producto serio.
- Los comercios con local necesitan **vender en el mostrador y online con el mismo stock**. Ese es el principal argumento contra "tengo Instagram y alcanza".

### Qué es éxito
1. La reunión con Roll Up se hace con una demo con su nombre y rubro, y el dueño de Roll Up se ve vendiendo con ella.
2. Un comercio puede operar un día entero con MiTienda: ventas online, ventas en el mostrador desde la app de escritorio, tickets impresos y stock al día.
3. Las funciones de retención (carrito abandonado, puntos) existen de forma nativa. Tiendanube cobra eso como apps de terceros, así que es diferencial de venta.

## 2. Objetivos, no-objetivos, anti-objetivos

**Objetivos**
- Rediseño visual general: landing, panel y tienda pública, todo con una misma identidad, sin cara de plantilla.
- Sistema de **rubros** (plantillas por vertical) y **demos** gestionadas desde el superadmin. Primer rubro: vivero/growshop.
- Funciones SaaS de venta y fidelización:
  - carrito abandonado
  - puntos con referidos
  - productos relacionados
  - avisame cuando haya stock
  - reseñas
  - combos
- Operación de pedidos:
  - ticket térmico
  - rótulos de Correo Argentino por API
  - seguimiento
  - empleados con permisos
  - avisos al comercio
- **MiTienda Caja**: app de escritorio para Windows que se instala en la PC del local.
  - Vende con lector de código de barras o búsqueda manual.
  - Funciona sin internet y sincroniza el stock con la tienda online.
  - Imprime tickets y recibe los pedidos online para imprimirlos.
- Canales: feeds de catálogo para Meta/Google y dominio propio por tienda.

**No-objetivos (por ahora)**
- Diseños distintos de tienda por comercio. Se crecen orgánicamente con clientes; por ahora hay una tienda bien hecha y personalizable en color, tipografía, logo y banner.
- Facturación electrónica ARCA/AFIP.
- Integración directa con posnets: la Caja solo registra el medio, no cobra la tarjeta.
- WhatsApp automático (API de Meta, que se paga por conversación). Se usan links `wa.me` armados y notificaciones push.
- App móvil nativa. La Caja es solo Windows en la primera versión.

**Anti-objetivos (fracaso aunque "funcione")**
- Que la Caja deje de vender cuando se corta internet.
- Que el stock online y el del local diverjan sin que nadie se entere.
- Comisiones escondidas o servicios pagos de terceros obligatorios para el comercio.
- Que la demo muestre fotos o contenido del cliente sin permiso. Se usan fotos libres, y el cliente después carga las suyas.

## 3. Restricciones

- Stack existente: Next.js 15 App Router, React 19, TS, Tailwind v4, Prisma 6 + Postgres 16, zod v4, Vitest 3. Deploy con Docker Compose y Caddy en el VPS del dueño.
- Montos en **centavos (Int)**. Multi-tenant por `storeId` en **toda** consulta.
- Textos de UI en **español rioplatense con voseo**.
- Nada de servicios externos pagos sin aprobación del dueño.
- Las credenciales de terceros que cargan los comercios (MiCorreo, Andreani, Mercado Pago) se guardan **cifradas** (`src/lib/crypto.ts`, parte 0).
- Hay que preguntar al dueño antes de:
  - descargar archivos (fotos libres, imágenes Docker nuevas)
  - comprar certificados
  - publicar algo

## 4. Enfoques considerados

### 4.1 Caja del local
| Opción | A favor | En contra |
|---|---|---|
| **Electron (elegida)** | Imprime en silencio a la térmica elegida (`webContents.print({silent, deviceName})`). SQLite local para trabajar sin conexión. Auto-actualización madura (`electron-updater`). Reusa React/Tailwind y el código de dominio en TS. | Instalador de unos 80 MB. |
| Tauri | Instalador chico | La impresión silenciosa y la auto-actualización piden plugins menos maduros; además suma Rust al proyecto. |
| PWA instalable desde el panel | Cero instalador | No imprime sin el diálogo del navegador, el modo sin conexión es frágil, y el dueño pidió explícitamente una app descargable. |

Decisión del dueño: "una aplicación que se descargue en las PCs de los locales, que mantenga conexión con la tienda, y no un panel online". La elección de Electron y del modo sin conexión es criterio mío.

### 4.2 Ventas de la Caja: modelo propio vs. reusar `Order`
Elegí **modelos propios** (`PosSale`, `PosSaleItem`, `CashSession`).
- `Order` exige email, tipo de envío y estados de despacho que una venta de mostrador no tiene. Forzarlo ensucia todo el flujo online.
- Los reportes (dashboard) suman ambas fuentes.
- El stock pasa siempre por un **libro de movimientos** (`StockMovement`), que es la fuente común.

### 4.3 Carrito abandonado: email vs. WhatsApp
Se hacen **los dos**:
- **Email automático**, si hay un servidor de correo (SMTP) configurado.
- **Botón "Enviar por WhatsApp"** en el panel, que abre `wa.me` con el mensaje y el link de recuperación. Para un comercio chico del interior es más efectivo y no cuesta nada.

### 4.4 Puntos: ¿fidelización o afiliados?
"Sistema de afiliación por puntos" se interpreta como **fidelización con referidos**:
- El comprador acumula puntos por compra y los canjea como descuento.
- Puede compartir su código y gana puntos cuando un amigo compra por primera vez.

Esto es criterio mío. Si el dueño quería afiliados con comisión en dinero, es otra cosa y hay que hablarlo.

### 4.5 Rubros: código vs. base de datos
Los rubros se definen **en código** (`src/lib/verticals/*.ts`): categorías, campos de ficha, productos de ejemplo y funciones del rubro.
- Agregar uno es un archivo con tests, revisable en git.
- Las **demos**, en cambio, son tiendas reales en la base, marcadas `isDemo`, y se crean y resetean desde el superadmin.

### 4.6 Rótulos de envío
- **Correo Argentino.** Tiene dos APIs:
  - MiCorreo: cuenta del comercio; cotiza e importa el envío, y el rótulo se imprime desde el panel de MiCorreo.
  - PAQ.AR 2.0: hace falta un acuerdo comercial y una API key que da un ejecutivo; devuelve el rótulo.

  La parte 4 arranca verificando la documentación oficial vigente. Se implementa una interfaz `CarrierAdapter` con el adaptador que corresponda, y donde la API no da rótulo se usa el link directo al panel de MiCorreo como respaldo.
- **Andreani.** Según terceros, la API exige alrededor de 300 envíos por mes y cuenta corriente. Queda el adaptador preparado contra su entorno de pruebas, y mientras tanto el comercio carga el número de seguimiento a mano.

## 5. Arquitectura y contratos compartidos

Son los nombres que varias partes usan. Un plan que los cambia, lo anota como "Ruling" y actualiza esta sección.

### Base de datos (agregados)

| Parte | Modelo / campo | Para qué |
|---|---|---|
| P0 | `StockMovement { storeId, variantId, delta, reason: StockReason, refId?, stockAfter?, createdAt }` | Libro de stock: online, cancelación, caja, manual |
| P0 | `enum StockReason { ONLINE_ORDER, ORDER_CANCELED, POS_SALE, POS_VOID, MANUAL, BUNDLE }` | |
| P2 | `Store.vertical String?`, `Store.isDemo Boolean @default(false)` | Rubro de la tienda; demos |
| P2 | `Product.attributes Json @default("{}")`, `Product.ageRestricted Boolean @default(false)` | Ficha del rubro (luz, riego…); +18 |
| P2 | `Variant.barcode String?` (índice) | Lector de códigos (Caja) |
| P3 | `Cart`, `LoyaltyAccount`, `LoyaltyEntry`, `LoyaltyCode`, `StockAlert`, `Review`, `BundleItem`, `Product.kind` | Ventas y fidelización |
| P3 | `Store.loyalty*` (config), `Store.cartRecovery*` | |
| P4 | `StoreMember { storeId, userId, role: OWNER\|STAFF }` | Empleados (reemplaza a `ownerId` como fuente de acceso) |
| P4 | `Shipment { orderId, carrier, trackingCode, labelUrl?, status, externalId? }`; credenciales cifradas en `Store` | Envíos con transportista |
| P4 | `PushSubscription { userId, storeId, endpoint, keys }` | Avisos al comercio |
| P5 | `PosDevice`, `PosPairingCode`, `PosSale`, `PosSaleItem`, `CashSession`, `CashMovement`, `CatalogTombstone`; `updatedAt` en `Variant` y `Category` | Caja de escritorio |

### Módulos de servidor
- `src/lib/stock.ts`, `applyStockChange(tx, input)`, de P0: **único** camino para tocar `Variant.stock`.
- `src/lib/crypto.ts`, `encryptSecret` / `decryptSecret`, de P0: AES-256-GCM con `APP_SECRET`.
- `src/lib/verticals/`, `getVertical(id)` / `listVerticals()`, de P2.
- `src/lib/tickets/order-ticket.ts`, `buildOrderTicket(...)` / `buildPosTicket(...)`, de P4: un **modelo de ticket** en líneas, que usan la web y la Caja.
- `src/lib/pos/contract.ts`, de P5: esquemas zod de la API de la Caja, importados por el servidor y por la app de escritorio.
- `src/lib/jobs/`, de P3: tareas periódicas que dispara `/api/cron/run` con `CRON_SECRET`. En producción las llama un servicio `cron` de docker-compose cada 10 minutos.

### Repositorio
- `caja/` es la app Electron, con su propio `package.json`. Importa lo puro de `src/lib/domain/*`, `src/lib/tickets/*` y `src/lib/pos/contract.ts` por alias de TS/Vite.
- Tests:
  - `npm test` corre los unitarios, sin base de datos.
  - `npm run test:int` corre los de integración contra la base `mitienda_test` (P0).
  - `cd caja && npm test` corre los de la Caja.

## 6. Partes y orden

| # | Parte | Entrega | Depende de | Plan |
|---|---|---|---|---|
| P0 | Cimientos | Tests de integración, libro de stock, cifrado de secretos, devolución de cupón al cancelar | — | `plans/2026-12-10-p0-cimientos.md` |
| P1 | Rediseño visual | Nuevo DESIGN.md; landing, panel y tienda rediseñados | P0 | `plans/2026-12-10-p1-rediseno-visual.md` |
| P2 | Rubros y demos | Rubro vivero/growshop, ficha de cuidados, +18, demos en superadmin, guía para armar la demo de un cliente | P0, P1 | `plans/2026-12-10-p2-rubros-y-demos.md` |
| P3 | Ventas y fidelización | Carrito abandonado, puntos y referidos, relacionados, aviso de stock, reseñas, combos | P0, P2 | `plans/2026-12-10-p3-ventas-y-fidelizacion.md` |
| P4 | Operación de pedidos | Tickets térmicos, envíos y rótulos, empleados, avisos push | P0 | `plans/2026-12-10-p4-operacion-pedidos.md` |
| P5 | MiTienda Caja (escritorio) | App Windows con modo sin conexión, lector, caja diaria, impresión, pedidos online, instalador y auto-actualización | P0, P2 (barcode), P3 (puntos), P4 (tickets) | `plans/2026-12-10-p5-caja-escritorio.md` |
| P6 | Canales y crecimiento | Feeds Meta/Google, dominio propio, SEO | P1 | `plans/2026-12-10-p6-canales.md` |

**Por qué este orden:**
- P1 va antes que las funciones nuevas para que toda pantalla nueva nazca con la visual definitiva.
- P2 va temprano porque destraba la reunión con Roll Up.
- P5 va al final porque consume el código de barras, los puntos y los tickets.

## 7. Puntos de control con el dueño (lo único que frena una sesión larga)

1. **P1:** elegir entre 2 o 3 direcciones visuales, presentadas como pantallas de muestra.
2. **P1/P2:** permiso para descargar fotos libres de plantas y productos (Unsplash/Pexels, con licencia que permite uso comercial). Fuente y cantidad se informan al pedirlo.
3. **P2:** datos de la demo de Roll Up (nombre, color, logo si lo da el cliente). Se carga desde el superadmin, no queda en el repo.
4. **P4:** credenciales de prueba de MiCorreo/PAQ.AR. Sin ellas se entrega con servidor simulado y tests.
5. **P5:** certificado de firma de código para Windows. Es opcional y pago. Sin él, Windows muestra "editor desconocido" al instalar. Se puede posponer.
6. **Deploy:** servidor de correo (SMTP) real para emails de carrito abandonado, reseñas y puntos.

## 8. Lo que queda a criterio del que construye
- Nombres internos, estructura de componentes y textos de UI dentro del tono de PRODUCT.md.
- Valores por defecto de configuración, siempre editables por el comercio:
  - recordatorio de carrito a 1 h y a 24 h
  - 1 punto cada $100
  - 1 punto = $1
  - puntos que vencen a los 12 meses
- Cómo mostrar cada estado vacío, de error y de carga.

## 9. Ideas a futuro (fuera de P0–P6)

### P7 (idea) — Mapa de la ciudad
Idea del dueño, 2026-12-11, surgida de la dirección visual "Plano del pueblo": que la portada de MiTienda sea un plano animado de la ciudad con todos los locales adheridos, y que tocando cada uno se entre a su tienda.

- **Qué cambia:** MiTienda pasa de ser solo una herramienta para cada comercio a tener también una vidriera común para los vecinos (un directorio de la ciudad).
- **Qué necesita:**
  - Coordenadas de cada local. Conviene empezar a pedirlas (opcionales) cuando se dibujen las zonas de envío.
  - Que cada comercio elija si aparece en el mapa.
  - Un mapa base con licencia que permita uso comercial. Por ejemplo, datos de OpenStreetMap con atribución, o un plano propio dibujado.
- **Base que ya deja P1:** el lenguaje visual del plano (manzanas, calles, locales marcados, zonas punteadas) es el mismo, así que el mapa no requiere otra estética.
- **Pendiente:** se planifica cuando haya varios comercios activos en una misma ciudad.
