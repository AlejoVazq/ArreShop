# ArreShop: reglas del proyecto

Plataforma de tiendas online para los comercios de Arrecifes, con abono mensual fijo y sin comisión por venta.
Next.js 15 + React 19 + Prisma (PostgreSQL) + Tailwind 4.

Trabajamos dos personas, cada una con su Claude Code. Este archivo es lo que los dos Claude saben en común:
si se decide algo que el otro tiene que respetar, **anotalo acá** (en un PR), no solo en la memoria de tu máquina.

**Al empezar una sesión, leé `CHANGELOG.md`** (sección "Sin publicar" y lo último publicado) para saber qué hizo el otro.

Ver también: `README.md` (funciones y cómo correrlo), `PRODUCT.md` (qué es y para quién), `DESIGN.md` (identidad visual),
`docs/DEMOS.md` (tiendas de muestra), `docs/design/fotos.md` (origen y licencia de cada foto),
`docs/casos-de-uso.md` (qué hace cada persona en ArreShop, qué está hecho, qué falta y qué se descartó).

## Hasta dónde llega tu trabajo

Lo único que se hace fuera de esta compu es **pushear al repositorio de GitHub** (ramas, PRs y merge a `main`).
No te conectes a ningún servidor ni a ninguna base de datos que no sea la local.

## Cómo trabajamos con Git

- **Nunca se commitea directo en `main`.** Cada tarea va en su rama (`feat/...`, `fix/...`, `docs/...`), se sube y se abre un PR contra `main`.
- Ramas cortas: 1 o 2 días. Antes de empezar, `git pull` en `main` y juntar `main` en tu rama. Antes de abrir el PR, lo mismo.
- Si hay conflictos, se resuelven en la rama. Ante la duda, se pregunta al otro qué quiso hacer.
- Avisarse qué archivos/pantallas toca cada uno ese día para no pisarse.
- Nada de `git push --force` sobre `main` ni sobre ramas que use el otro.
- Mensajes de commit en español, estilo `feat(zona): ...`, `fix(zona): ...`, `docs: ...`.

### Registro de cambios (obligatorio)

- **Todo PR suma su entrada en `CHANGELOG.md`**, en "Sin publicar", con el formato que está al principio de ese archivo
  (fecha, quién, tipo, qué cambió contado en simple y lo que el otro tiene que saber). Hacelo antes de pushear el PR, no después.
- Si se agrega una migración, una variable de entorno o un script que haya que correr, va en el renglón "Ojo:".
- Si hay conflicto en `CHANGELOG.md`, se conservan las dos entradas.
- Si el PR agrega, cambia o saca una función, actualizá su fila en `docs/casos-de-uso.md`. Lo descartado no se borra: pasa a "Descartado" con fecha y motivo.
- No muevas las entradas de "Sin publicar": de eso se encarga Alejo.

### Base de datos (Prisma)

- Antes de crear una migración (`prisma migrate dev`), traer `main`: si los dos crean migraciones a la vez se rompe el orden.
- Nunca editar ni borrar una migración que ya está en `main`; se corrige con otra migración nueva.
- `npm run db:reset` borra la base local entera.

## Comandos

- Correr en local: `README.md` → "Cómo correrlo en tu compu" (Docker con Postgres en el puerto 5433).
- Compilar: `npm run build`, no `npx next build` (este último deja el mapa sin cargar).
- Pruebas: `npm test`; las de integración (`npm run test:int`) necesitan `TEST_DATABASE_URL`.
- Demos: el seed no carga las de ropa ni grow; ver `docs/DEMOS.md`.
- Contraseñas y claves **nunca** en el chat, en commits ni en archivos del repo.

## Decisiones que no están escritas en el código

**Tiendas**
- `/rollup` (Roll Up! Growshop & Vivero) es una **tienda real de un cliente**, no una demo. **Nunca "Restablecer"**: borra logo, fotos, orden de secciones y destacados. Los cambios que la afecten se le muestran a Alejo antes de mergear.
- Demos de muestra: `/vivero-de-muestra`, `/growshop-de-muestra` (Raíz Grow, pide +18), `/la-esquina`, `/ropa-de-muestra` (SIESTA). Están fuera de la portada y del mapa hasta que haya varias tiendas reales; se ofrecen solo en el alta, según el rubro.
- Rubro vivero/growshop: fertilizantes y medidores van en **Vivero** (abierto). Indoor, luces, extracción, hidroponia y parafernalia en **Grow** (+18). No abrir Grow entero ni marcar fertilizantes como +18.
- Cambios al estilo de tienda "Urbana" afectan a todas las tiendas que lo usan, no solo a SIESTA.

**Fotos**
- Solo fotos CC0 / dominio público / Pexels, anotadas en `docs/design/fotos.md`.
- Nunca fotos de plantas de cannabis para productos que no lo son. Sin semillas ni esquejes de cannabis en catálogos.

**Pagos**
- Transferencias: cada pedido lleva un código al azar de 8 caracteres (`transferRef`, p. ej. `K7QM-4XPA`) que el cliente pone en el concepto. El monto es exacto: **no volver a sumar centavos**.

**Diseño**
- Dirección "Rotulación" (vinilo de vidriera y camioneta de reparto). Paleta: asfalto `#14161B`, blanco y lima `#C6F432`. Tipografías Saira + Hanken Grotesk. Itálica solo en el logo y lo rotulado. Detalle en `DESIGN.md`.
- Nada de estética "papel" ni "SaaS genérica hecha con IA". Si piden cambiar algo de marca, se toca solo lo pedido y se mantiene la estética aprobada.

**Mapa (`/mapa`)**
- Plano chato; solo los locales afiliados se levantan en 3D y al tocarlos van directo a su tienda. Cada afiliado con sitio propio tiene su modelo 3D. Sin hitos 3D (iglesia, plaza).
- Nunca usar `line-dasharray` ni `fill-pattern` de MapLibre (parpadean al hacer zoom).
- Ubicaciones por slug en `src/lib/mapa.ts` (falta pasarlas a lat/lng de la tienda).

**Técnico**
- No poner `error.tsx` dentro de `src/app/[store]`: causaba el error #418 de React en 1 de cada 4 cargas.
- Sin configuración de correo, los mails no salen: se muestran en la consola.
- El botón "Escribirla por mí" (descripciones con IA) aparece solo si hay `ANTHROPIC_API_KEY` en el env; cuesta por uso.
