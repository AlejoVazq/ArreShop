# Lavado de cara: plan

> **Para quien lo ejecute:** una fase por vez, con las skills que indica cada una. Las casillas marcan el avance. Al cerrar cada fase se publica en el VPS y el dueño la mira antes de seguir.

**Pedido del dueño (18/12/2026):** la portada sigue pareciendo arcaica, con pocas animaciones y una visual que "no tiene nada que ver" con las páginas que analizamos. Quiere un rediseño hecho con skills de diseño, empezando por impeccable.

**Estado (18/12/2026):** ejecutado de una, a pedido del dueño. Dirección: rotulación y ploteo. Quedan las fotos con IA y la revisión del panel pantalla por pantalla.

**Respuestas del dueño:**
- Nivel a alcanzar: las landings de plataformas (Tiendanube, Shopify, Jumpseller): capturas de tiendas reales, mucho movimiento, terminación de producto grande.
- Alcance: todo. Portada, ingreso, alta y panel.
- Fotos: generadas con IA, parejas de luz y fondo, marcadas como de muestra.

**Lo que se queda:** la idea de la Vidriera (las tiendas y sus fotos son la marca), el mapa 3D de Arrecifes, los precios de los planes, el armador de tienda, cero comisión con la calculadora, el voseo.
**Lo que ya se sacó (18/12):** el código para el concepto de la transferencia, "Alguien compra y vos te enterás al toque" (queda guardado para una app de celular) y "Probá lo que hace sola".

## Antes de empezar: qué hace falta del dueño
- [ ] **Una clave de OpenAI para imágenes** (`OPENAI_API_KEY`), cargada como variable de entorno en la PC, nunca en el chat. Con ella impeccable genera los bocetos de cada dirección y las fotos nuevas. Hoy no hay generador de imágenes disponible. Sin la clave se puede seguir igual, pero las direcciones se eligen con bocetos en HTML y las fotos salen de bancos libres.
- [ ] Un rato para elegir en la página de decisión (fase 1) y aprobar los bocetos (fase 2).

## Reglas
- Rama `v2/p3-ventas`. Nada se corre en local: se publica en el VPS y se prueba en vaztech.com.ar.
- No se inventan testimonios, cifras ni clientes. Las tiendas y fotos de muestra dicen que son de muestra.
- Fotos: nunca plantas de cannabis; en el growshop, solo equipos, macetas, sustratos y luces.
- Roll Up! no cambia de aspecto hasta que el dueño lo apruebe (`src/lib/novedades.ts`).
- Movimiento: solo `transform` y `opacity`, respeta `prefers-reduced-motion`, el contenido se ve sin JavaScript. Lo que se usa muchas veces por día en el panel no se anima.
- Celular primero: se revisa en 360, 390 y 1440 px.

---

## Fase 0 · Diagnóstico (impeccable)
- [x] `/impeccable doctor`: poner al día PRODUCT.md y los archivos de impeccable (hoy están desactualizados).
- [x] `impeccable init`: completar PRODUCT.md con lo que cambió (Arrecifes, mapa, cero comisión, demos, el dueño visita los locales) mediante preguntas cortas.
- [x] Capturas de Tiendanube, Shopify y Jumpseller en 1440 y 390 px: qué hacen en la primera pantalla, cuánto se mueve la página, cómo muestran tiendas. Quedan en `docs/design/referencias-plataformas/` como vara de terminación, no para copiar su aspecto.
- [x] `impeccable critique` sobre la portada actual: lista de por qué se ve arcaica (letra, ritmo, fotos, falta de movimiento), con capturas.

## Fase 1 · Nuevo mundo visual (impeccable, nueva dirección)
Es un rediseño: lo de hoy sirve de evidencia, no de base. Se conserva la idea Vidriera, no su aspecto.
- [x] Nombrar el mecanismo del producto, la escena del comerciante y lo que la portada tiene que probar; listar siete sistemas visuales del mundo del comercio argentino y de las plataformas.
- [x] `impeccable concept-seed --scope direction --mode persuade --replace-world` y página de decisión con la dirección asignada, la elegida por impeccable, hasta tres alternativas y la opción "estándar de la categoría". Cada tarjeta con paleta, letra, primera pantalla, gesto principal y riesgo.
- [x] El dueño elige. Si nada convence, se vuelve a tirar (más seguro o más audaz).
- [x] Contrato de la dirección en el brief de la portada: tesis, mundo propio, recorrido, primera pantalla, forma y semilla.

## Fase 2 · Bocetos y fotos (impeccable, visualize)
- [ ] Tres composiciones de la dirección elegida a tamaño real; el dueño aprueba una. Esa imagen pasa a ser el contrato que se mide.
- [ ] Fotos nuevas con IA para las vidrieras de la portada y las tiendas de muestra: ropa (SIESTA), vivero, growshop, almacén (La Esquina). Misma luz y fondo por tienda, prenda sola en vertical 4:5 y una puesta. Cada archivo guarda cómo se generó.
- [ ] Reemplazar las fotos viejas de las demos y del bloque Vidrieras; borrar las que queden sin uso.

## Fase 3 · Portada nueva (impeccable + skills de movimiento)
Orden propuesto, a confirmar con el boceto: primera pantalla con el armador, vidrieras de tiendas de muestra, mapa, cero comisión con la calculadora, precios, preguntas, cierre.
- [x] Construir con la dirección y el boceto aprobados: tokens nuevos en `globals.css`, letra nueva, botones, campos y menú rehechos en el lenguaje del mundo elegido.
- [x] Movimiento orquestado, no efectos sueltos:
  - `choreograph`: entrada de la primera pantalla como una sola secuencia.
  - `gsap-scrolltrigger` y `gsap-react`: momentos atados al scroll (vidrieras que pasan, el mapa que se levanta, los números de la calculadora).
  - `animate` y `emil-design-eng`: armador, botones, acordeones, carrito de las vidrieras.
  - `motion-background` solo si la dirección pide un fondo vivo.
- [x] `mobile-native`: celular sin saltos, sin zoom en los campos, sin brillos al tocar.
- [x] Revisión: `impeccable first-viewport` (escritorio y celular), `impeccable detect`, `web-motion-auditor` y `animation-performance` (sin trabas en un celular medio), `break-ui` con nombres larguísimos en el armador.
- [x] Revisor final de impeccable con el contrato y las capturas; corregir lo que marque.
- [x] Publicar y mandarle capturas al dueño.

## Fase 4 · Ingreso, alta y páginas sueltas
- [x] Ingreso, alta (con su festejo), recuperar contraseña, 404, términos y privacidad con el mundo nuevo.
- [x] El alta sigue recibiendo los datos del armador.
- [ ] `impeccable polish` y `audit` (accesibilidad, contraste, foco).

## Fase 5 · Panel (impeccable, modo operar)
En el panel la ambición es precisión y calma: se usa todo el día, desde el celular, entre cliente y cliente.
- [ ] `impeccable shape` para el inicio y Pedidos: qué hay que hacer primero y a un toque.
- [ ] Llevar el resto de las pantallas al estilo nuevo con `impeccable layout`, `typeset` y `polish`, sección por sección (las cinco de `src/lib/admin-nav.ts`).
- [x] Movimiento solo donde informa: un pedido que cambia de estado, un aviso al guardar. Nada en listas ni formularios de uso diario (`remove-animations` si sobra).
- [ ] Revisar con una sesión real en el VPS y en un celular real (nunca se hizo).

## Fase 6 · Cierre
- [x] `impeccable document`: DESIGN.md nuevo a partir de lo construido (reemplaza Vidriera como aspecto; la idea queda).
- [ ] Actualizar `/dev/ui` con los componentes nuevos.
- [ ] Tiendas: ver con el dueño si el chrome de las tiendas (cajón, buscador, pie) toma algo del mundo nuevo. Roll Up! sigue afuera hasta su aprobación.

## Lo que más puede fallar
1. Sin clave de imágenes, las fotos vuelven a ser el punto flojo → se pide la clave antes de la fase 2.
2. Mucho movimiento traba el mapa 3D en celulares → el mapa no se anima mientras se hace scroll y se mide en un celular medio.
3. Un mundo muy fuerte compite con el color de cada tienda → las vidrieras se diseñan como marco neutro y la tienda pone su color.
4. El panel con el mismo brillo que la portada cansa → el panel usa el mundo en detalles, no en bloques.
