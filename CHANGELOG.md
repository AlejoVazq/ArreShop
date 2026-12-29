# Registro de cambios de ArreShop

Acá se anota todo lo que se hace, para que las dos personas y sus Claude sepan en qué está el proyecto.
**Leelo antes de empezar a trabajar.** Lo más nuevo va arriba.

## Cómo se anota

Cada PR suma su entrada en **Sin publicar**, arriba de las demás, con este formato:

```
### AAAA-MM-DD · Nombre · tipo(zona): título corto
- Qué cambió, contado para alguien que no vio el código (1 a 4 renglones).
- Ojo: lo que el otro tiene que saber (migración nueva, variable de entorno nueva, algo que se rompió o quedó a medias). Si no hay, no va.
- PR #3
```

Tipos: `nuevo` (función nueva), `mejora` (algo que ya existía, mejor), `arreglo` (bug), `diseño`, `interno` (código, docs o herramientas, sin cambio visible).

Cuando Alejo publica en producción, mueve todo lo de **Sin publicar** a una sección nueva con la fecha: `## Publicado AAAA-MM-DD`.

Si al juntar ramas hay conflicto en este archivo, se quedan **las dos** entradas (la más nueva arriba).

---

## Sin publicar

### 2026-12-29 · Agus · interno(equipo): casos de uso
- `docs/casos-de-uso.md`: todo lo que puede hacer cada persona (comerciante, comprador, vecino, dueño, sistema), con su estado (hecho, a medias, simulado, planeado, descartado) y dónde está en el código.
- Al final hay una lista "Para revisar entre los dos" con cosas que no coinciden: las transferencias en `CLAUDE.md` y `README.md`, el dominio propio que todavía no funciona y dos pruebas que fallan por el `?v=2` de las fotos.
- Ojo: desde ahora, si un PR agrega, cambia o saca una función, actualiza su fila en `docs/casos-de-uso.md` (anotado en `CLAUDE.md` y en la plantilla de PR).
- PR #N

---

## Publicado 2026-12-28

### 2026-12-28 · Alejo · interno(equipo): trabajo de a dos
- CLAUDE.md con las reglas del proyecto para los dos Claude, este registro de cambios y una plantilla de PR.
- Se sacaron los planes viejos ya ejecutados (growshop y Roll Up!, mapa vivo, tienda de ropa); siguen en el historial de Git.
- Ojo: desde ahora nadie trabaja directo en `main`; todo entra por PR y cada PR suma su entrada acá.
- PR #2

## Publicado 2026-12-18
- **diseño:** identidad "Rotulación" (vinilo de vidriera y camioneta de reparto) en portada, ingreso, alta, 404 y detalles del panel. Paleta asfalto, blanco y lima.
- **diseño(portada):** armador de tienda con taller del rotulista, celular con una tienda que se recorre sola, camioneta de reparto, logo que se plotea, marquesinas.
- **mejora(portada):** las tiendas demo salen de la portada, del pie y del mapa hasta que haya varias tiendas reales.
- **diseño(ropa):** SIESTA con fotos de estudio (Pexels) y el estilo de tienda Urbana renovado (afecta a todas las tiendas Urbana).

## Publicado 2026-12-17
- **nuevo:** venta de mostrador, precios en masa, planilla, reportes y catálogo para Google y Meta.

## Publicado 2026-12-16
- **nuevo(ropa):** rubro Indumentaria, estilo Urbana y demo SIESTA: talles, colores, guías, promos 2x1 y packs, colecciones, filtros y compra rápida.
- **nuevo:** recuperar contraseña, botón de arrepentimiento, fotos livianas, mails con diseño, errores en castellano.
- **nuevo(tiendas):** buscador con sugerencias, fotos a pantalla completa, portada ordenable, carrito animado.
- **diseño:** dirección "Vidriera" (después reemplazada por Rotulación).

## Publicado 2026-12-15
- **mejora(mapa):** el día y la noche siguen al sol real de Arrecifes; árboles, alumbrado y lugares públicos en el plano.

## Publicado 2026-12-12
- **nuevo(mapa):** mapa vivo: hora real, sombras, autos sobre calles reales, nubes, recorrido de local en local y link por local.

## Publicado 2026-12-11
- Primera versión en línea. La marca pasa a llamarse ArreShop.
- **nuevo:** rubros (vivero y growshop, con sección Grow +18), demos gestionadas desde el superadmin, combos, reseñas, avisame cuando haya stock, productos relacionados, programa de puntos con referidos, recuperación de carritos abandonados, cron interno, cifrado de credenciales de terceros, libro de stock.
- **nuevo(mapa):** mapa 3D de locales de Arrecifes; solo los afiliados se levantan con su maqueta.
- **mejora(pagos):** transferencias identificadas por un código en el concepto, sin sumar centavos.
- **nuevo:** tienda de Roll Up! (cliente real).

## 2026-12-10
- Primera versión: panel del comercio, tienda pública, checkout con CVU y transferencia, superadmin y portada.
