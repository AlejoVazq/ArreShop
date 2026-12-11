# SDD ledger — plan: docs/superpowers/plans/2026-12-10-p1-rediseno-visual.md
Pre-flight: T3 (tokens/componentes) → T4-T6 consumen los componentes base con las mismas props — consistente. T4 crea ranuras (ProductSpecs, RelatedProducts, ReviewsSummary, StockAlertForm) que consumen P2/P3.
Setup: Ruling: P0 integrado a main con --ff-only (repo local sin remoto) — reversible con git reset — costo si es error: ninguno.
Setup: Ruling: P1 es trabajo visual: las tareas no son TDD; la garantía son capturas a 390/1440, detector de impeccable y suites existentes en verde — costo si es error: regresiones de comportamiento solo las atrapan los tests existentes.
Task 1: Ruling: el panel se evaluó a 1440 en navegador y a 390 desde el código (la ventana de Chrome no se pudo redimensionar); snapshot de impeccable no persistido (crítica multi-página sin slug único) — costo: hallazgos de layout móvil del panel menos verificados.
Task 1: complete (commits 9cc503f..1c7b645, tests: npm test → [2m   Duration [22m 719ms[2m (transform 233ms, setup 0ms, collect 363ms, tests 109ms, environment 1ms, prepare 684ms)[22m)
Task 2: Ruling: se presentan 2 direcciones + el estándar del rubro (no 3 con "una evolución de papel madera"), siguiendo el sorteo de impeccable (asignada + elección propia + canon; los 6 retadores quedaron descartados y donaron disciplinas) — la crítica mostró que el kraft pegado es justamente lo que se lee "IA" — costo si es error: el dueño quería conservar el kraft; puede pedir otra tanda.
Task 2: Ruling: sin generación de imágenes, las muestras son HTML propio capturado a 1440 (.impeccable/mocks/decision/src) — costo: menos fidelidad que un render.
Task 2: CHECKPOINT abierto — página de decisión http://127.0.0.1:38821/ (key ccaf1de9); esperando elección del dueño + permiso para fotos libres.
Task 2: CHECKPOINT cerrado — 1ª tanda: el dueño pidió otra; 2ª tanda: eligió "Plano del pueblo" (model-pick). Fotos libres: permiso aún sin respuesta (no se descarga nada hasta que conteste).
Task 2: Ruling: la idea del dueño "mapa de la ciudad con todos los locales" se anota como P7 (idea) en el superplan §9, no entra en P1 — cambia el producto (directorio común) y necesita coordenadas y opt-in — costo: si la quería ya, P1 solo deja la base visual.
Task 2: complete (commits 1c7b645..99c44ff, tests: npm test → [2m   Duration [22m 767ms[2m (transform 176ms, setup 0ms, collect 342ms, tests 117ms, environment 1ms, prepare 768ms)[22m)
Task 3: Ruling: los tokens viejos (kraft*, ink*, paper*, char, muted, line*) y las clases .font-wide/.semiwide/.stamp/.tag/.kraft-surface quedan como alias del plano hasta la Task 7 — así toda la app cambia de mundo ya sin reescribir cada pantalla dos veces — costo: hasta la Task 7 conviven dos vocabularios en el código.
Task 3: Ruling: se agrega "dev" a RESERVED_SLUGS (test en domain.test.ts) porque /dev/ui convive con /[store] — costo: una tienda existente con slug "dev" quedaría tapada (no hay ninguna en el seed).
Task 3: Ruling: Table/Th/Td son componentes nuevos (no existían) — el plan los nombraba como existentes.
Task 3: Ruling: radios 4/6px y elevación por filete, apartándose del default 12–16px del piso de impeccable — el mundo cartográfico es nítido — costo: si se siente duro, se sube --radius-card.
Task 3: complete (commits 99c44ff..c6c4743, tests: npm test → [2m   Duration [22m 750ms[2m (transform 226ms, setup 0ms, collect 375ms, tests 114ms, environment 1ms, prepare 677ms)[22m)
CHECKPOINT 2 cerrado (2026-12-11): el dueño APROBÓ descargar ~30 fotos libres (Unsplash/Pexels, uso comercial, sin atribución obligatoria) de plantas, macetas y productos de growshop para la landing y la demo del vivero. Guardar en un directorio propio, registrar fuente+licencia+URL de cada foto en docs/design/fotos.md.
NEXT: P1 Task 4 (tienda pública) — leer el brief con task-start PLAN 4. Base = c6c4743. Dev server corre en background (npm run dev > dev.log). Página de decisión de impeccable (key ccaf1de9) ya no hace falta.
Task 4: Ruling: fotos de Openverse (CC0/PDM: stocksnap, rawpixel, wikimedia, wordpress.org) en vez de Unsplash/Pexels — Unsplash bloquea con anti-bots (no se saltea) y Pexels pide API key; misma clase de licencia (comercial, sin atribución), 30 fotos en public/fotos, registro en docs/design/fotos.md — costo si es error: el dueño prefería esas marcas; se reemplazan sin tocar código.
Task 4: Ruling: la tienda usa neutros propios (t-ink/t-ink-2/t-line/t-soft, sin el tinte verde del plano) y --brand solo como relleno con su texto de contraste; nunca --brand como color de texto ni de foco (con marcas claras desaparecería) — costo: la marca se ve menos en links.
Task 4: Ruling: RelatedProducts ya muestra "misma categoría" (lo que había) en vez de null; P3 la reemplaza — no se pierde una función existente. ProductSpecs/ReviewsSummary/StockAlertForm devuelven null.
Task 4: Ruling: "Cargar más" por URL (?n=48…, tope 480) sin JS de paginación — funciona sin JS y se puede compartir — costo: re-render de toda la lista al cargar más.
Task 4: Ruling: "Agregar al carrito" abre el cajón (antes mostraba "Agregado" en el botón); "Comprar ahora" sigue yendo a /carrito.
Task 4: Ruling: el contador del carrito en el header se muestra después de montar (el header hidrata dentro de Suspense por useSearchParams y diferia del HTML del servidor).
Task 4: Ruling: verificación con la tienda demo sin fotos (el seed no tiene imágenes); con fotos se ve en la demo vivero (P2). Casos amarillo+Clásica y oscuro+Amigable capturados en docs/design/shots/tienda.
Task 4: complete (commits c6c4743..925ea6e, tests: npm test → [2m   Duration [22m 790ms[2m (transform 201ms, setup 0ms, collect 341ms, tests 116ms, environment 1ms, prepare 790ms)[22m)
Task 5: Ruling: grupos del menú Vender (Inicio, Pedidos, Cupones) / Catálogo (Productos, Categorías) / Clientes / Configuración; barra inferior en celular con Inicio, Pedidos, Productos, Clientes + "Más" (hoja con todo el menú, ver tienda y salir).
Task 5: Ruling: la lista de puesta en marcha se muestra mientras onboardingDone=false (nada lo ponía en true fuera del seed) y se oculta con el botón "Ocultar esta lista" (dismissOnboardingAction nueva) — costo: no se oculta sola al completar los 5 pasos.
Task 5: Ruling: "Vendido en <mes>" se compara contra el mismo tramo del mes anterior (del 1 al día de hoy), no contra 30 días anteriores — comparación pareja.
Task 5: Ruling: gráfico en verde #1A7A4E (no el verde de marca #1F6B4A: el validador de dataviz lo marca bajo el piso de croma); hover atenúa al #A8CBB7.
Task 5: Ruling: "errores en línea" = el aviso de error/guardado se trae a la vista al volver de la acción (ActionForm y formulario de producto); no hay validación campo por campo porque las acciones devuelven un único mensaje — costo: con formularios largos el usuario lee el error arriba, no junto al campo.
Task 5: Ruling: se adelantó el renombrado de tokens viejos (text-muted, bg-ink, kraft*, rounded-[10px]…) al vocabulario del plano en panel, superadmin y componentes — es parte del cierre de la Task 7.
Task 5: Ruling: capturas del panel con Chrome (sesión del usuario demo del seed) y celular con iframes de 390px; superadmin solo renombrado de tokens, sin captura.
Task 5: complete (commits 925ea6e..317e30d, tests: npm test → [2m   Duration [22m 714ms[2m (transform 207ms, setup 0ms, collect 354ms, tests 111ms, environment 1ms, prepare 679ms)[22m)
Task 6: Ruling: la "captura real" del hero es la tienda demo La Esquina a 390 (public/landing/tienda-demo.jpg, sin fotos de productos y con el indicador de dev de Next); se reemplaza por la demo vivero con fotos en P2, capturada sin modo dev — costo: hasta entonces la captura muestra iniciales en vez de fotos.
Task 6: Ruling: "rubros (link a demos)": solo La Esquina tiene demo hoy; Viveros/Growshops/Ropa dicen "Demo próximamente" hasta P2 — no se enlazan páginas que no existen.
Task 6: Ruling: la calculadora compara la comisión y el abono de "otra plataforma" (editables, 2% y $0 por defecto) contra el plan más chico; los cargos de Mercado Pago no se suman porque se pagan igual en las dos; si la otra conviene, lo dice — comparación honesta sin nombrar competidores.
Task 6: Ruling: contacto por WhatsApp solo aparece si BRAND.supportWhatsapp está cargado (hoy vacío) — anotado en pendientes del dueño.
Task 6: Ruling: el form del hero ("Nombre de tu local") viaja como ?tienda= a /registro y de ahí al asistente de crear tienda, que lo precarga.
Task 6: Ruling: onboarding en 3 pasos en un solo formulario (los pasos se ocultan); createStoreFor acepta primaryColor (validado #RRGGBB) y logoUrl — test tests/int/store-setup.int.test.ts RED→GREEN. Enter en pasos 1–2 avanza en vez de enviar. El asistente no se verificó en navegador (haría falta crear una cuenta de prueba nueva).
Task 6: Ruling: se sacó el rótulo "Referencias / Escala" de arriba del h1 y el kicker "Próximamente" (el detector de impeccable los prohíbe); las referencias quedan como lista con filete.
Task 6: Ruling: auditoría de accesibilidad = detector de impeccable en landing, auth y tienda + placeholders a AA global + iniciales de miniaturas a 4.5:1; queda el producto agotado atenuado (estado inactivo, exento) — no se corrió el comando audit completo.
Task 6: complete (commits 0db218e..c9d7eb0, tests: npm test → [2m   Duration [22m 716ms[2m (transform 224ms, setup 0ms, collect 354ms, tests 111ms, environment 1ms, prepare 656ms)[22m)
Task 7: complete (commits c9d7eb0..470c693, tests: npm test 41/41, npm run test:int 19/19, npm run build OK)
Final review: opus subagent — Ready to merge with fixes; 0 Critical, 5 Important, 20 Minor.
Final: fixed dashboard usaba la zona horaria del servidor — tests/dates.test.ts (salesWindows, 4 casos ART) RED→GREEN, suite 45/45 unit + 20/20 int
Final: fixed asistente perdía WhatsApp/ejemplos/logo tras error del servidor y el error quedaba en un paso oculto — campos controlados, logo re-adjuntado con DataTransfer, salto al paso 1 si el error es de nombre/dirección; test int "un color mal formado cae al color por defecto" (pasó de entrada: regresión) + verificación en navegador con cuenta local descartable (error "reservada" → todo conservado; tienda creada con WhatsApp, logo, rubro y 0 ejemplos), suite verde
Final: Ruling: los arreglos de UI (asistente, cajón, foco) se verificaron en navegador y no con RED→GREEN — el proyecto no tiene entorno de tests de componentes (sin jsdom) y montarlo no entra en P1 — costo: sin test automático de regresión para esos comportamientos.
Final: fixed cajón del menú debajo del WhatsApp y la barra de compra — Drawer se monta con portal en #store-root; verificado en navegador a 390 (elementFromPoint sobre el FAB y la barra cae en el velo; --brand y fuente heredados)
Final: fixed diálogos sin trampa de foco — src/lib/focus-trap.ts (trapTab) en Drawer y en la hoja "Más" del panel, que además mueve el foco, bloquea scroll y lo devuelve al cerrar; verificado: Tab y Shift+Tab dan la vuelta
Final: fixed zoom de iOS en búsqueda y orden — inputs a 16px
Final: Ruling: al arreglar los Important se resolvieron de paso 5 minors del mismo código (doble clic en Siguiente→Crear, foco al cambiar de paso, revokeObjectURL, cajón que no cerraba en links a la misma ruta, scroll suave sin prefers-reduced-motion en ActionForm) — tocaban las mismas líneas — costo: ninguno.
Final: minor (deferred): catálogo con más de 480 productos no explica cómo ver el resto (sumar "Usá la búsqueda o las categorías")
Final: minor (deferred): tienda con 0 productos: "Ver todos los productos" lleva a la misma página vacía
Final: minor (deferred): la búsqueda del header ya no conserva cat/orden y el SearchBox desktop muestra la búsqueda vieja (falta key)
Final: minor (deferred): el logo se escribe a disco antes de crear la tienda; si falla queda un archivo huérfano
Final: minor (deferred): ?tienda= se pierde en el link "Ingresá" del registro; un usuario logueado que usa el form del hero cae en /registro
Final: minor (deferred): Enter en el campo de cupón manda todo el pedido (previo a P1)
Final: minor (deferred): la cantidad no se ajusta al cambiar a una variante con menos stock (previo a P1)
Final: minor (deferred): con muestras, "Destacados" y "Lo último que entró" repiten productos
Final: minor (deferred): total de 10 dígitos desborda la fila de pedidos recientes del dashboard
Final: minor (deferred): themeColor en src/app/layout.tsx sigue azul #1D3B8F
Final: minor (deferred): landing usa {14} en vez de TRIAL_DAYS y DEMO_SLUG ignora DEMO_STORE_SLUGS
Final: minor (deferred): calculadora: vaciar un campo lo pasa a 0 al instante
Final: minor (deferred): botones de cada fila de productos con el mismo aria-label
Final: minor (deferred): scrollTo suave de la galería ignora prefers-reduced-motion
Final: minor (deferred): cambio CRLF→LF en 30 archivos infla el diff; falta .gitattributes
Final: minor (deferred): los nombres de prop variant/tone "kraft" sobreviven en la API de Button/Badge
Final: minor (deferred): visitas se guardan por día UTC y el dashboard corta en día argentino: el borde de 30 días puede dejar afuera un día de visitas
Final: Ruling: "Declined to judge" del revisor — precio de 8 dígitos/nombre de 80 en la grilla, ss01 en Alegreya/Encode, contraste de rojos medios con contrastText, slug "dev" reservado, CSRF por chequeo de origen de Next, licencias Openverse — quedan como están: ninguno lo cambió P1 o ya están cubiertos por clases verificadas — costo: un rojo medio de marca puede quedar en ~4.2:1.
