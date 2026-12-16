# Tienda de ropa: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rubro Indumentaria completo y una demo con identidad (SIESTA) a la par de DropKings, Fresh Store y Notfancy.

**Architecture:** Todo va en la plataforma y se maneja desde el panel; la demo es una tienda más. El aspecto sale de un estilo nuevo (`fontStyle = "urbana"`) resuelto con variables CSS, sin tocar cómo se ven las otras tiendas. Las promociones son una función pura usada por carrito, checkout y pedido.

**Tech Stack:** Next 15, React 19, Prisma 6 / PostgreSQL, Tailwind 4, Vitest.

**Spec:** [2026-12-16-tienda-de-ropa-design.md](../specs/2026-12-16-tienda-de-ropa-design.md)

## Global Constraints

- Nada se corre en local: commit, push y pruebas en el VPS (`/srv/arreshop/web`). Antes de desplegar: `npx prisma generate && npx tsc --noEmit && npx vitest run`. Desplegar con `arreshop-actualizar`.
- Las migraciones solo agregan (columnas opcionales o con valor por defecto, tablas nuevas).
- Las tiendas que no usan "urbana" se ven igual que antes. Sin promociones cargadas, los totales dan igual que antes.
- `/rollup` no se toca ni se restablece.
- Estilo Urbana: tinta `#111111`, papel `#FFFFFF`, gris de foto `#F1F1EF`; color de la marca solo en promos, descuentos y barra de anuncios; fotos 4:5; esquinas rectas; texto de 13 px o más.
- Marca de la demo: SIESTA, `#FF4B1F`, `/ropa-de-muestra`. Sin marcas ni personajes ajenos.
- Fotos del repo: solo CC0, con crédito en `docs/design/fotos.md`.
- Textos en español rioplatense.
- Sin las fotos de prioridad 1, la demo no se enlaza en la landing ni en el mapa.

## Review Focus

1. Carrito guardado de antes del cambio (sin color ni promo): tiene que abrir y cobrarse bien. → Task 8, 11.
2. Producto con un solo talle o sin opciones: no puede quedar pidiendo "Elegí un talle". → Task 5.
3. Promo que vence entre que se arma el carrito y se confirma: se cobra sin promo y se avisa, nunca un total distinto en silencio. → Task 11.
4. Color escrito distinto ("negro", "Negro ", "NEGRO"): mismo filtro, misma muestra, misma foto. → Task 4, 6.
5. Nombre de tienda o producto muy largo con los títulos anchos en un celular de 360 px: corta línea, no desborda. → Task 1, 3.

---

# Entrega 1: Identidad

### Task 1: Estilo Urbana

**Files:** Create `src/lib/store-style.ts`, `src/components/store/marquee.tsx`, `tests/store-style.test.ts`. Modify `src/app/globals.css`, `src/app/[store]/layout.tsx`, `src/components/product-thumb.tsx`, `src/components/store/{gallery,adult,product-card,product-buy}.tsx`, `design-fields.tsx`, `settings-actions.ts`.

**Interfaces (Produces):**
- `STORE_STYLES: readonly ["moderna","clasica","amigable","urbana"]`
- `storeStyleVars(color: string, style: string): Record<"--brand"|"--brand-contrast"|"--promo"|"--promo-contrast", string>`
- Variables CSS `--foto` (proporción de las fotos) y `--promo`.

- [ ] Test: con "moderna", `--brand` y `--promo` son el color de la tienda. Con "urbana", `--brand` es `#111111` y `--promo` el color. Un estilo desconocido se comporta como "moderna".
- [ ] Implementar. `--foto` vale `1/1` y en Urbana `4/5`; la usan las miniaturas, la galería y el velo +18.
- [ ] Barra de anuncios en movimiento solo en Urbana; con movimiento reducido queda quieta y completa.
- [ ] "Urbana" aparece en Diseño, se guarda y la vista previa la muestra.

### Task 2: Portada Urbana

**Files:** Create `src/components/store/home-parts.tsx`, `src/components/store/urban-home.tsx`, migración `store_banner_mobile`. Modify `schema.prisma`, `src/app/[store]/page.tsx`, `design-fields.tsx`, `settings-actions.ts`.

**Interfaces (Produces):** `Store.bannerMobileUrl String?`; `UrbanHome(props)` recibe los datos ya filtrados por `page.tsx` (no consulta la base).

- [ ] Orden: portada a todo el ancho, beneficios, Novedades (carrusel), categorías con foto grande, Ofertas, Destacados (grilla), texto de marca (`description`), Visitanos.
- [ ] Portada: `<picture>` con la vertical hasta 767 px. Sin foto, fondo negro, título enorme y un círculo del color de la marca.
- [ ] Diseño suma "Portada para celular (vertical, 1080 × 1350)".

### Task 3: Catálogo, marca SIESTA y demo

**Files:** Create `src/lib/demo-catalogs.ts`, `scripts/demos-ropa.ts`, `public/marcas/siesta.svg`, `public/fotos/ropa/*.jpg`. Modify `verticals/{types,indumentaria}.ts`, `store-setup.ts`, `demos.ts`, `prisma/seed.ts`, `docs/design/fotos.md`, `tests/verticals.test.ts`.

**Interfaces (Produces):**
- `Vertical.defaultStyle?: string`; `SampleProduct.images?: { url: string; color?: string }[]`; `SampleProduct.stock?: Record<string, number>` (clave = título de la variante, p. ej. `"XL / Negro"`; lo que falta vale 10).
- `demoCatalog(slug: string): Vertical | null`; `addSampleProducts(storeId, verticalId, catalog?: Vertical)`.
- `ensureRopaDemo(): Promise<boolean>`.

- [ ] Test: Indumentaria trae estilo "urbana", 7 categorías (Remeras, Básicos, Buzos, Pantalones, Camperas, Calzado, Accesorios) y entre 16 y 20 productos. Toda clave de `stock` corresponde a una variante que existe. SIESTA tiene la misma cantidad y las mismas categorías. Los textos no nombran marcas ajenas.
- [ ] Restablecer la demo SIESTA vuelve al catálogo SIESTA, no al neutro.
- [ ] Publicar: verificar tipos y pruebas en el VPS, desplegar, crear la demo, mirar portada, catálogo y ficha en 390 y 1280 px. Comprobar `/vivero-de-muestra`, `/rollup` y `/la-esquina`.

# Entrega 2: Elegir bien

### Task 4: Colores y fotos por color

**Files:** Create `src/lib/domain/colors.ts`, `tests/colors.test.ts`, migración `image_color`. Modify `products.ts`, `product-form.tsx`, `gallery.tsx`, ficha, `product-card.tsx`, `store-public.ts`, `checkout.ts`, `carts.ts`.

**Interfaces (Produces):** `normalizeValue(s: string): string` (sin tildes, espacios ni mayúsculas); `colorHex(name: string): string | null`; `isColorOption(name: string): boolean`; `isSizeOption(name: string): boolean`; `sortSizes(v: string[]): string[]` (XS…XXXL, después números); `imageForColor(images: { url: string; color: string | null }[], color: string | null): string | null`; `ProductImage.color String?`.

- [ ] Test: `colorHex(" NEGRO ") === colorHex("negro")`; color desconocido → `null`; `sortSizes(["XL","S","42","M","38"])` → `["S","M","XL","38","42"]`; `imageForColor` sin foto de ese color → la primera.
- [ ] En el formulario, cada foto tiene un selector "Todas" más los valores de la opción Color. Borrar un color deja su foto en "Todas".
- [ ] Elegir color lleva la galería a su foto; esa foto va al carrito, al pedido y al carrito recuperado.
- [ ] La tarjeta muestra hasta 4 muestras y "+N", solo con 2 o más colores.

### Task 5: Talle sin preseleccionar y ficha ordenada

**Files:** Create `src/lib/domain/variant-select.ts`, `tests/variant-select.test.ts`. Modify `product-buy.tsx`, ficha, `product-specs.tsx`, `indumentaria.ts`, `catalog-filters.ts`.

**Interfaces (Produces):** `initialSelection(options, variants): (string | null)[]` (talle `null` si hay 2 o más; el resto, primera opción con stock); `missingOption(options, sel): string | null`; campo `matchAll?: string` en los `select` de `AttributeField` (valor que aparece en cualquier filtro, "Unisex").

- [ ] Test: dos talles → `null`; un solo talle → elegido; sin opciones → `[]`; producto agotado no rompe.
- [ ] Botón: "Elegí un talle" / "Agregar al carrito · $X" / "Sin stock". Apretarlo sin talle señala el selector.
- [ ] Ficha de la prenda: Calce (Slim, Regular, Oversize; filtra), Género (Mujer, Hombre, Unisex, Niños; filtra), Tela, Gramaje, Cuidados, Modelo.
- [ ] Descripción, cuidados, envíos y cambios en acordeones (`<details>`) en Urbana.

### Task 6: Filtros por talle y color

**Files:** Create `src/lib/variant-filters.ts`, `tests/variant-filters.test.ts`. Modify catálogo, `verticals/types.ts`.

**Interfaces (Produces):** `Vertical.variantFilters?: boolean`; `variantFacets(products): { sizes: string[]; colors: string[] }` (solo con stock); `matchesVariant(product, { size?, color? }): boolean` (la misma variante con stock cumple ambos).

- [ ] Test: M negro agotado y M blanco con stock → talle M y color Negro no lo muestra. "negro" y "Negro" son un solo filtro.
- [ ] En la URL, `?talle=M&color=negro`, combinables con los demás filtros, orden y "Cargar más".

### Task 7: Guías de talles

**Files:** Create migración `size_charts`, `src/lib/domain/size-chart.ts`, `tests/size-chart.test.ts`, `src/components/store/size-guide.tsx`, `src/app/admin/(panel)/talles/{page,actions}.tsx`. Modify `verticals/types.ts`, `store-setup.ts`, `demos.ts`, categorías, formulario, ficha, menú del panel.

**Interfaces (Produces):** modelo `SizeChart { id, storeId, name, note?, columns String[], rows Json }` con `rows: { size: string; values: string[] }[]`; `Category.sizeChartId`, `Product.sizeChartId`; `parseChart(input): { error } | { value }`; `chartFor(product): SizeChart | null` (la del producto gana a la de la categoría).

- [ ] Test: fila con más o menos valores que columnas → error que nombra el talle; talle repetido → error.
- [ ] Guías cargadas en Indumentaria: remera oversize, remera clásica, buzo, pantalón, calzado.
- [ ] "Guía de talles" al lado del selector, abre el cajón y resalta el talle elegido. Sin guía, no aparece.
- [ ] Publicar y verificar.

# Entrega 3: Comprar rápido

### Task 8: Compra rápida y barra del celular

**Files:** Create `src/components/store/quick-buy.tsx`, `src/components/store/variant-picker.tsx`, `src/app/[store]/quick-actions.ts`. Modify `product-card.tsx`, `product-buy.tsx`.

**Interfaces:** Consumes Task 4 y 5. Produces `quickProductAction(storeSlug, slug): Promise<QuickProduct | null>` (valida +18 y publicado); `VariantPicker` compartido por ficha y compra rápida.

- [ ] El "+" de un producto con variantes abre la ventana (hoja desde abajo en celular) con foco atrapado y Escape. Los de una sola variante siguen agregando directo. Los +18 siguen yendo a la ficha.
- [ ] La barra fija del celular muestra los talles; sin talle, los señala.
- [ ] Publicar y verificar en 360, 390 y 1280 px.

# Entrega 4: Vender más

### Task 9: Cálculo de promociones

**Files:** Create `src/lib/domain/promotions.ts`, `tests/promotions.test.ts`. Modify `domain/cart.ts`.

**Interfaces (Produces):**
```ts
type PromoLine = { productId: string; categoryId: string | null; unitPrice: number; qty: number; isBundle: boolean };
type Promo = { id: string; name: string; type: "N_FOR_M" | "N_FOR_PRICE"; buyQty: number; payQty: number | null; packPrice: number | null; productIds: string[]; categoryIds: string[] };
applyPromotions(lines: PromoLine[], promos: Promo[]): { discount: number; applied: { id: string; name: string; times: number; discount: number }[] };
nextPromoHint(lines: PromoLine[], promos: Promo[]): { promo: Promo; missing: number } | null;
```
`computeTotals` suma `promoDiscount?: number` (por defecto 0) y calcula el % de transferencia sobre lo que queda.

Algoritmo: por cada promo en orden, las unidades elegibles sin usar se ordenan de mayor a menor precio y se agrupan de a N. En N por M se descuentan las N−M más baratas del grupo; en N por $X, la diferencia si es positiva. Lo usado no entra en la promo siguiente.

- [ ] Tests: 2 de $48.000 → −48.000; 48.000 + 55.000 → −48.000; 3 unidades → una sola gratis; 4 de precios 60, 50, 40, 30 → −50−30; 3x2; 3 básicas de 26.000 por 62.000 → −16.000; pack más caro que suelto → 0; combos excluidos; una unidad en dos promos cuenta una vez; sin promos → totales idénticos a los actuales; 2x1 con 15% de transferencia.

### Task 10: Promociones en el panel

**Files:** Create migración `promotions`, `src/lib/promotions.ts`, `src/app/admin/(panel)/promociones/{page,actions}.tsx`. Modify menú.

**Interfaces (Produces):** modelo `Promotion` (campos de `Promo` más `active`, `endsAt?`, `sortOrder`); `Order.promoName String?`, `Order.promoDiscount Int @default(0)`; `activePromotions(storeId, now?): Promise<Promo[]>`.

- [ ] Validar: N de 2 a 10, M menor que N, precio mayor a 0, al menos una categoría o producto, fecha de fin futura.

### Task 11: Promociones en tienda, carrito y checkout

**Files:** Modify tarjeta, ficha, carrito, cajón, `checkout-actions.ts`, `checkout-view.tsx`, `checkout.ts`, pedido, `demos.ts`.

- [ ] Con cupón: se usa lo que más descuente, nunca los dos, y el checkout dice cuál. El referido no se suma a una promo.
- [ ] Envío gratis y tope de puntos sobre el subtotal menos la promo.
- [ ] El navegador manda el total que mostró; si el servidor calcula otro, no crea el pedido y avisa "Cambió una promoción: revisá el total".
- [ ] Etiqueta en la tarjeta, cartel en la ficha, "Sumá 1 más y es gratis" en el carrito.

### Task 12: Cuotas y colecciones

**Files:** Create migración `installments_collections`, pantalla y página de colecciones. Modify Pagos, tarjeta, ficha, portada, encabezado.

**Interfaces (Produces):** `Store.installments Int @default(0)` (0, 2, 3, 6, 9 o 12); `installmentValue(price, n)`; modelo `Collection` con productos, imagen, `showInHome`; ruta `/{tienda}/colecciones/{slug}`.

- [ ] La portada Urbana suma la banda de promo y la colección.
- [ ] Publicar y verificar con una compra completa en la demo: 2x1 con transferencia, pack, y cupón contra promo.

# Entrega 5: Cierre

### Task 13: Fotos, comparación y enlaces

- [ ] Cargar las fotos del dueño y montar las estampas.
- [ ] Comparar portada, categoría y ficha contra las tres, en 390 y 1280 px; corregir lo que desentone.
- [ ] Enlazar en la landing y sumar al mapa.
- [ ] `docs/DEMOS.md`: cómo armar la tienda de un cliente de ropa.
- [ ] Guardar en memoria el estado final.
