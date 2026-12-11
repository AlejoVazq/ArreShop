# Rubro Growshop, secciones +18 y tienda de Roll Up!

Fecha: 2026-12-11 · Rama base: `v2/p3-ventas` (desplegada en https://vaztech.com.ar)

## Por qué

El dueño (Alejo) vende ArreShop a comercios. Tiene dos usos para esto:

1. **Una demo pública de growshop** para mostrarle a cualquier growshop interesado, enlazada desde la landing ("Growshops → Ver tienda demo"). La demo actual (`vivero-de-muestra`, rubro "Vivero y growshop") es casi toda de plantas: a un growshop le muestra un vivero.
2. **Una tienda personalizada para Roll Up! · Vivero & Grow** (Arrecifes), para una reunión de venta. Tiene que verse como *su* negocio: su logo, sus datos y un catálogo que combine vivero y grow, **bien separado en dos secciones**, y que **al entrar a la parte de grow pida confirmar que es mayor de 18**.

## Objetivos

- Rubro nuevo **"Growshop"** (solo grow) con catálogo de ejemplo creíble para Argentina.
- Reforzar la mitad grow del rubro **"Vivero y growshop"**.
- **Secciones**: agrupar categorías en secciones (p. ej. "Vivero" y "Grow"), y que una sección entera pueda ser +18 con una sola confirmación.
- Demo pública `growshop-de-muestra` (marca de muestra, sin logo de terceros) enlazada desde la landing.
- Tienda de Roll Up! creada como demo, con su logo y datos, **sin** enlace desde la landing.

## No objetivos

- Mega-menú, tira de logos de marcas, cuotas sin interés, contadores de ofertas: el template de tienda no cambia más allá de las secciones.
- Datos reales de productos o precios de Roll Up! (no hay; se usan ejemplos).
- Categorías anidadas genéricas (padre/hijo de N niveles).

## Anti-objetivos (sería un fracaso aunque funcione)

- Que el logo de Roll Up! quede en el repo público o en la demo pública.
- Que productos +18 se vean (foto nítida, nombre en destacados, relacionados) antes de confirmar la edad.
- Que "Resetear" la demo borre el catálogo nuevo: todo el catálogo vive en el código del rubro.
- Semillas de cannabis en cualquier catálogo de ejemplo (terreno legal gris; no se muestra en una venta).
- Romper tiendas existentes: una tienda sin secciones se ve exactamente igual que hoy.

## Enfoques considerados

- **A (elegido por el dueño):** rubro "Growshop" nuevo + reforzar "Vivero y growshop"; secciones como función de plataforma. Más trabajo (dos catálogos), pero la demo pública es 100 % grow, el reset conserva el catálogo y cualquier comercio mixto puede usar secciones.
- **B:** solo reforzar el rubro combinado y sacar ambas tiendas de ahí. Más rápido, pero la demo pública sigue mitad plantas.
- **C:** cargar todo a mano en la base del servidor. Lo más rápido, pero se pierde con el primer reset y no sirve para otros clientes.

## Diseño

### 1. Secciones (plataforma)

- **Modelo:** nuevo `Section { id, storeId, name, slug, sortOrder, ageRestricted, description? }` con `@@unique([storeId, slug])`, y `Category.sectionId String?` (opcional, `onDelete: SetNull`). Migración nueva. Una tienda sin secciones no cambia.
- **Rubro:** `Vertical` gana `sections?: { name; slug; description; ageRestricted? }[]` y cada categoría `section?: string` (slug). `addSampleProducts` crea las secciones y asigna categorías. `resetDemoStore` borra secciones también (y las recrea `addSampleProducts`).
- **+18 efectivo:** un producto es +18 si lo es él, su categoría **o la sección de su categoría**. Ese cálculo vive en una sola función (p. ej. `isAdultProduct`) y se usa en: ficha de producto, listado, checkout (`checkout-actions.ts`), relacionados (`related-actions.ts`), destacados/últimos de la portada y búsqueda.
- **Tienda pública:**
  - **Portada:** si la tienda tiene ≥2 secciones con productos, arriba de "Categorías" aparece un bloque con una tarjeta grande por sección (nombre, descripción, foto del primer producto destacado de la sección, sello "+18" si corresponde). Las categorías se listan agrupadas por sección.
  - **Ruta de sección:** `/{store}/productos?seccion={slug}` muestra las categorías y productos de esa sección; si la sección es +18 el contenido va dentro del `AgeGate` existente (misma clave de localStorage: confirmar una vez vale para toda la tienda).
  - **Encabezado/menú:** las categorías se agrupan bajo el nombre de su sección; la sección +18 lleva el sello.
  - **Destacados y "Lo último que entró" en portada:** excluyen productos +18 mientras no se confirmó la edad (del lado del servidor no se sabe; se renderizan con `AdultBlur` y sin nombre, o se filtran en el servidor: ver "A criterio del builder").
- **Panel del comercio:** en Categorías, crear/renombrar/borrar secciones, marcar sección +18 y elegir la sección de cada categoría. Mínimo viable: un selector por categoría y una lista de secciones arriba.

### 2. Rubro "Growshop" (`src/lib/verticals/growshop.ts`)

- **Categorías:** Carpas e indoor · Iluminación · Extracción y clima · Fertilizantes · Sustratos y macetas · Medición y control · Esquejes · Cosecha y curado · Parafernalia (+18).
- **Tienda entera +18 al entrar** (decidido por el dueño): nuevo campo `Store.adultOnly Boolean @default(false)`, que el rubro activa con `features.adultOnly: true`. Si está activo, el layout de la tienda (`src/app/[store]/layout.tsx`) muestra el `AgeGate` existente antes de cualquier página de la tienda (portada incluida; el seguimiento de pedido `/pedido` y el link de recuperación de carrito también quedan detrás). Confirmar una vez vale para toda la tienda (misma clave de localStorage). Después de confirmar, todo se ve normal: fotos nítidas, destacados y nombres. En el panel, Diseño gana un interruptor "Pedir +18 al entrar a la tienda". Las categorías del rubro no usan secciones (una sola sección no aporta nada); Parafernalia sigue marcada +18 por si el comercio apaga el interruptor.
- **Ficha (`attributeFields`):** Marca (texto), Etapa (Crecimiento / Floración / Todo el ciclo, filtrable), Cobertura (60×60 / 80×80 / 100×100 / 120×120, filtrable), Potencia (texto), Contenido (texto). `specsTitle: "Detalles"`.
- **Muestras:** ~30 productos con marcas reales del mercado argentino (Namaste, Top Crop, Growtech, Biobizz, Growmix, Atami, Raw, OCB, Lion Rolling Circus) y precios de referencia de diciembre 2026 tomados de las tiendas de referencia (elgrowshop, upgrowshop, astrogrow): carpas 60/80/100, paneles LED y kits, extractores y filtros, fertilizantes por etapa, sustratos de 20/50/80 L, medidores pH/EC, timers, tijeras, picadores, papeles, bandejas, frascos. Variantes donde corresponda (tamaño, contenido). Algunos con precio tachado.
- **Combos:** 2 combos de ejemplo con la función de combos existente ("Kit indoor 80×80 completo", "Kit nutrición Top Crop"). `Vertical` gana `sampleBundles?` y `addSampleProducts` los crea.
- **Página:** "Cómo armar tu primer indoor" (texto corto, voseo).
- `bannerText` en voseo, sin humo.

### 3. Rubro "Vivero y growshop" reforzado

- Dos secciones: **Vivero** (Plantas de interior, Plantas de exterior, Suculentas y cactus, Esquejes, Macetas, Sustratos y tierras, Herramientas) y **Grow, +18** (Indoor e iluminación, Extracción y clima, Fertilizantes de cultivo, Medición, Parafernalia).
- Se conservan las muestras de vivero actuales; la mitad grow sube a ~12–15 productos reutilizando muestras del rubro Growshop. Incluir "Esqueje de potus" (Roll Up! lo destaca en Instagram).
- La demo pública existente `vivero-de-muestra` sigue funcionando (se resetea para tomar el catálogo nuevo).

### 4. Fotos

- Fuente: Openverse, solo CC0/PDM, como dice `docs/design/fotos.md`; cada foto nueva se registra en esa tabla. En `public/fotos/`, JPG ~1200 px de ancho, comprimidas.
- Objetivo: foto en la mayoría de los productos grow (carpas, LED, extractor, botellas de fertilizante, medidor, sustrato, tijera, picador, papel). Los que no tengan foto usan el placeholder existente de `ProductThumb`.

### 5. Demos y landing

- **Demo pública** `growshop-de-muestra`, nombre de muestra **"Raíz Grow"** (llamada así para no chocar con marcas reales; el builder puede proponer otro), color verde oscuro, rubro Growshop. Se crea en el seed (como `vivero-de-muestra`) y en el servidor con el seed.
- **Landing:** la tarjeta "Growshops" pasa a enlazar `growshop-de-muestra`; "Viveros" sigue con `vivero-de-muestra`.
- **Tienda de Roll Up!** — se crea **en el servidor** como demo (no en el seed ni en el repo):
  - slug `rollup`, nombre "Roll Up! Vivero & Grow", rubro "Vivero y growshop".
  - Logo: el archivo de `Inspo/` se sube por el panel/uploads del servidor; **nunca** se commitea. `Inspo/` se agrega a `.gitignore`.
  - Color: el verde del logo (≈ `#1E7A2E`, a medir sobre el archivo).
  - WhatsApp `5492478462554`; dirección "Blas Parera 1071 y Av. Edison Hortal", ciudad "Arrecifes"; horario "Lunes a sábado desde las 9 h" (el resto del horario no se ve en Instagram: el dueño lo completa); Instagram `rollupgrowshop_vivero`.
  - Nota de demo: "Reunión Roll Up!".
  - Sin enlace en la landing; se accede solo con el link.
- `docs/DEMOS.md`: agregar cómo crear demos con secciones y el guion con el paso "+18 al entrar a Grow".

## Restricciones

- Next.js 15 + Prisma + Postgres; migraciones con `prisma migrate`. Tests: `npm run test` (unit) y `npm run test:int` (Postgres en `localhost:5433`).
- Despliegue: `ssh vps arreshop-actualizar` (pull + build + migrate + seed). El seed en producción corre con `SEED_DEMO=0`; las demos nuevas se crean con un comando aparte en el servidor.
- Textos en español rioplatense con voseo; sin emojis en la UI de la tienda.
- Precios en centavos (`price: 2890000` = $28.900).

## Decisiones tras la revisión (criterio de Claude, a revisar por el dueño)

- **Combos y +18:** un combo es +18 si lo es él, su categoría o sección, **o cualquiera de sus productos**. `isAdultProduct` mira el contenido del combo; así nadie compra un ítem +18 sin confirmar a través de un combo. Los combos de ejemplo van en categorías de Grow.
- **Foto de la tarjeta de una sección +18:** se muestra borrosa con `AdultBlur` (y el sello +18) hasta confirmar. No hace falta campo de imagen en `Section`.
- **Cómo se crean las demos en producción:** script idempotente nuevo `scripts/demos-grow.ts` (con `tsx`), que crea `growshop-de-muestra` si no existe y, con un flag (`--rollup`), la tienda de Roll Up! con su Instagram (`Store.instagram`) y horario (`Store.pickupHours`), que `createDemoStore` hoy no recibe (se le agregan como opcionales). El logo de Roll Up! se pasa por ruta de archivo local del servidor y se copia a uploads; nunca entra al repo. El seed con `SEED_DEMO=1` también crea `growshop-de-muestra`, para desarrollo.
- **Reset de `vivero-de-muestra` en producción:** paso manual, una vez, después del deploy (la demo no tiene cambios manuales todavía). `arreshop-actualizar` no resetea nada.

## A criterio del builder

- Si los productos +18 en destacados/últimos se filtran en el servidor o se muestran borrosos con `AdultBlur` (preferencia: filtrar de la portada y mostrar borroso en listados generales, como hoy).
- Nombres exactos, precios y descripciones de las muestras, siempre verosímiles.
- Diseño visual de las tarjetas de sección, dentro del sistema de diseño existente (`DESIGN.md`).
- Si la pantalla de "+18 al entrar" muestra el logo y nombre de la tienda arriba (recomendado, para que no parezca un error).
