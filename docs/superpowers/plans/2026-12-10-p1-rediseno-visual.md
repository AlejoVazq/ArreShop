# P1 · Rediseño visual — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que la landing, el panel y la tienda pública se vean como un producto serio y con identidad, y que dejen de verse "hechos con IA". Además, preparar la tienda para los bloques que traen P2 y P3 (ficha de cuidados, relacionados, reseñas, puntos).

**Architecture:**
- Es trabajo de diseño guiado por la skill **impeccable**: crítica → referencias → direcciones → elección del dueño → sistema (DESIGN.md + tokens) → pantallas.
- Los tokens viven en `src/app/globals.css` (`@theme`) y los componentes base en `src/components/ui/index.tsx`.
- La tienda sigue siendo **una sola**, personalizable en color, tipografía, logo y banner (no-objetivo: diseños por comercio).

**Tech Stack:** Tailwind v4, Next 15, lucide-react, skill impeccable (`impeccable context`, `critique`, `shot`, detector).

**Spec:** `docs/superpowers/specs/2026-12-10-mitienda-v2-roadmap.md`

## Global Constraints
- Primero el celular. Cada pantalla se verifica a 390×844 y 1440×900 con `impeccable shot`.
- Contraste AA en texto. Tamaños táctiles ≥ 44px. Se respeta `prefers-reduced-motion`.
- Nada de diálogos del navegador; las confirmaciones son en línea.
- No cambiar el comportamiento ni los textos con datos: el rediseño preserva el contenido y la función (regla de impeccable).
- `npm test`, `npm run test:int` y `npm run build` en verde al cerrar cada tarea.
- Sin fotos descargadas sin permiso del dueño (punto de control 2 del spec).

## Review Focus
- Tienda con color de marca muy claro (por ejemplo amarillo) o muy oscuro: botones y textos sobre `--brand` siguen legibles. `contrastText` se respeta en todos los componentes nuevos.
- Productos sin foto, con nombre de 80 caracteres y con precio de 8 dígitos: tarjetas y ficha no se rompen.
- Tienda con 0 productos, 0 categorías o sin banner: la portada sigue teniendo sentido.
- Panel con tablas de 200 pedidos en un celular: se puede leer y operar sin scroll horizontal roto.
- Tipografías elegibles (Moderna, Clásica, Amigable): todos los componentes de la tienda se ven bien con las tres.

---

### Task 1: Crítica y referencias

**Files:** Create `docs/design/critica-2026-12.md`, `docs/design/referencias.md`; capturas en `docs/design/shots/` (git-ignored salvo las elegidas).

- [ ] **Step 1:** Correr `impeccable context` y la crítica (`critique`) sobre:
  - landing
  - auth
  - panel: dashboard, productos, producto, pedidos, pedido, diseño
  - tienda: inicio, catálogo, producto, carrito, checkout, pedido

  Hacerlo en los dos tamaños. Registrar puntaje por heurística y los 10 problemas principales, con la captura de cada uno.
- [ ] **Step 2:** Estudio de referencias reales. Navegar en Chrome y tomar notas de patrones, no copiar marca, de:
  - **Tienda:** 6 tiendas en Tiendanube y Shopify de rubros afines (vivero, deco, indumentaria local) y 2 tiendas de marcas argentinas grandes.
  - **Panel:** el panel de Shopify (capturas públicas o el demo de la documentación) y el de Tiendanube (centro de ayuda).
  - **Landing:** Tiendanube, Empretienda, Shopify y Jumpseller.

  Para cada uno anotar:
  - densidad de la grilla
  - estructura del header y del menú en celular
  - la ficha de producto, en orden de arriba a abajo
  - el carrito: cajón lateral o página
  - el checkout
  - las señales de confianza
- [ ] **Step 3:** Escribir `referencias.md` con una sección "qué adoptamos / qué evitamos", y `critica-2026-12.md` con el diagnóstico de qué hace que se vea "IA". Commit `docs: crítica y referencias de diseño`.

### Task 2: Direcciones visuales — **PUNTO DE CONTROL**

- [ ] **Step 1:** Producir **3 direcciones** con impeccable (`new-work-world`). Cada una incluye:
  - landing hero
  - tarjeta y ficha de producto de la tienda, con un color de marca de ejemplo
  - dashboard del panel
  - paleta, tipografía y un detalle de marca

  Al menos una debe ser una evolución de "papel madera" y al menos una debe romper con ella. Se muestran como HTML estático en `docs/design/direcciones/` y se capturan.
- [ ] **Step 2:** Presentar las 3 al dueño con capturas lado a lado y una recomendación. **Esperar la elección.** En el mismo mensaje, pedir permiso para descargar fotos libres (fuente, licencia, cantidad aproximada) para la landing y las demos.
- [ ] **Step 3:** Registrar la elección en el ledger como `Ruling` del dueño.

### Task 3: Sistema — DESIGN.md y tokens

**Files:** Modify `DESIGN.md`, `.impeccable/design.json`, `src/app/globals.css`, `src/components/ui/index.tsx`, `src/components/brand/logo.tsx`

- [ ] **Step 1:** Reescribir DESIGN.md con la dirección elegida:
  - paleta de la plataforma
  - escala tipográfica
  - radios, sombras y espaciado
  - componentes
  - movimiento
  - reglas de la tienda (cómo vive `--brand`)
- [ ] **Step 2:** Tokens en `@theme`. Actualizar los componentes base (Button, Card, Input, Badge, Field, Table, EmptyState) sin cambiar sus props públicas. Si hace falta una prop nueva, que sea opcional.
- [ ] **Step 3:** Página interna `/dev/ui`, visible solo con `NODE_ENV !== "production"`, que muestra todos los componentes en sus estados. Capturarla.
- [ ] **Step 4:** Build + detector de impeccable sin hallazgos. Commit `feat(design): nuevo sistema visual`.

### Task 4: Tienda pública

**Files:** `src/app/[store]/**`, `src/components/store/**`, `src/components/product-thumb.tsx`

- [ ] **Step 1:** Header:
  - logo o nombre
  - buscador
  - categorías: menú en desktop, cajón en celular
  - carrito con contador
  - barra de anuncio
- [ ] **Step 2:** Portada por secciones:
  - banner (con y sin imagen)
  - grilla de categorías
  - destacados
  - franja de beneficios (envío, retiro, transferencia con %)
  - info del local (dirección, horarios, mapa por link)
  - footer con contacto y páginas
- [ ] **Step 3:** Catálogo:
  - filtros por categoría
  - orden
  - búsqueda
  - "Cargar más" en vez de paginación de números
  - la tarjeta de producto nueva (precio, tachado, % off, "sin stock", precio con transferencia)
- [ ] **Step 4:** Ficha de producto:
  - galería deslizable con miniaturas
  - variantes como chips
  - **barra fija de "Agregar"** en celular
  - precio con transferencia
  - envío y retiro
  - descripción

  Dejar **ranuras** vacías y documentadas para P2 y P3: `<ProductSpecs/>` (ficha del rubro), `<RelatedProducts/>`, `<ReviewsSummary/>`, `<StockAlertForm/>`. Cada una renderiza `null` hasta su parte.
- [ ] **Step 5:** Carrito como **cajón lateral** al agregar, más la página `/carrito`. Checkout en una página, con resumen plegable en celular. Página del pedido con línea de tiempo de estados.
- [ ] **Step 6:** Verificar con `impeccable shot`, a 390 y 1440, la tienda demo con 3 colores de marca (claro, medio, oscuro) y las 3 tipografías. Recorrer el Review Focus. Commit `feat(store): rediseño de la tienda pública`.

### Task 5: Panel del comercio

**Files:** `src/app/admin/**`, `src/components/admin/**`

- [ ] **Step 1:** Layout:
  - sidebar agrupada (Vender / Catálogo / Clientes / Configuración)
  - barra inferior en celular con 4 accesos y "Más"
  - encabezado de página con acción principal
- [ ] **Step 2:** Dashboard:
  - ventas de hoy y del mes
  - pedidos por preparar
  - gráfico de 30 días (skill dataviz, validador de paleta)
  - accesos rápidos
  - checklist de puesta en marcha mientras `onboardingDone` sea false
- [ ] **Step 3:** Listas (pedidos, productos, clientes):
  - en celular, tarjetas
  - en desktop, tabla con filtros
  - estados vacíos con acción
- [ ] **Step 4:** Formularios (producto, configuración de pagos, envíos, diseño):
  - secciones
  - guardado con feedback
  - errores en línea

  Para Diseño, **vista previa en vivo** de la tienda con el color y la tipografía elegidos.
- [ ] **Step 5:** Superadmin con el mismo sistema, más sobrio.
- [ ] **Step 6:** Capturas en los dos tamaños. Commit `feat(admin): rediseño del panel`.

### Task 6: Landing, auth y onboarding

**Files:** `src/app/page.tsx`, `src/app/(auth)/**`, `src/app/admin/crear-tienda/**`

- [ ] **Step 1:** Landing:
  - hero con propuesta "0% de comisión" y una captura **real** de una tienda demo
  - cómo funciona en 3 pasos
  - comparación honesta de costos vs. una plataforma con comisión (calculadora: ventas por mes → cuánto te ahorrás)
  - rubros (link a demos)
  - Caja para el local (marcada "próximamente" hasta P5)
  - planes
  - preguntas frecuentes
  - contacto por WhatsApp
- [ ] **Step 2:** Login y registro consistentes con el sistema nuevo. El onboarding de crear tienda queda en 3 pasos: nombre → rubro → color/logo, con vista previa.
- [ ] **Step 3:** Capturas, detector de impeccable y auditoría de accesibilidad (`audit`). Commit `feat: landing y onboarding rediseñados`.

### Task 7: Cierre de la parte
- [ ] Actualizar `PRODUCT.md` si cambió el tono o la marca.
- [ ] `npm test`, `npm run test:int` y `npm run build` en verde.
- [ ] Revisión final de la rama con superpowers:requesting-code-review.
