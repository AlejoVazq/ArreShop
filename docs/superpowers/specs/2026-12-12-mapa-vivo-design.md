# Mapa vivo de Arrecifes: diseño

Fecha: 2026-12-12 · Aprobado por el usuario en la conversación ("excelente, así como lo planteás").

## Para qué

El mapa de locales (`/mapa` y la vitrina de la landing) es lo más vistoso de ArreShop y la base de una idea a futuro (arrecifes.ar como guía de comercios de la ciudad, sin confirmar). Hoy funciona, pero se ve quieto: un plano siempre igual con maquetas que suben una vez. El objetivo es que se sienta como un pueblo vivo, con referencias tomadas de webs conocidas (Messenger de Abeto, los íconos 3D de Airbnb, Bruno Simon, Snap Map y los recorridos de Apple Maps), y que cada local tenga un link propio para compartir.

## Reglas que no cambian (decisiones del usuario)

- El plano va chato. **Solo los locales afiliados se levantan en 3D.** No hay hitos 3D (iglesia, plaza, río): el usuario aceptó dejar esa idea afuera.
- Tocar un local lleva directo a su tienda o a su sitio, sin ficha intermedia. Se conserva la entrada animada (vuelo de cámara y velo de color).
- Nada de librerías nuevas pesadas: todo con MapLibre, que ya está.
- Se prueba en el VPS (vaztech.com.ar), no en local.

## Objetivos

1. **Hora real de Arrecifes.** El mapa toma la hora de America/Argentina/Buenos_Aires y elige una de cuatro paletas: amanecer, día, atardecer y noche. De noche las calles y las manzanas se oscurecen, la luz de las maquetas se vuelve más fría y baja, y cada afiliado tiene un resplandor de su color en el piso. La paleta se revisa cada minuto y, si cambia, se aplica con `setPaintProperty` (sin recargar el estilo). Para probarla, `?hora=amanecer|dia|atardecer|noche` fuerza una fase.
2. **Estética de maqueta.**
   - Sombra de contacto bajo cada maqueta: una capa `circle` oscura y difusa, alineada al piso (`circle-pitch-alignment: map`), con el radio en metros según el zoom y proporcional al tamaño del modelo.
   - Borde de tablero: fuera de la planta urbana el plano se funde con el color de fondo mediante 3 o 4 anillos concéntricos (polígono del mundo con un hueco) de opacidad creciente.
3. **Vida en las calles.**
   - Autitos: entre 8 y 14 trazos cortos y planos (capa `line`, unos 6 m, puntas redondeadas, en colores apagados) que recorren las avenidas y calles principales. Los recorridos salen de las calles reales: `querySourceFeatures` sobre `transportation` (clases primary, secondary y tertiary) una vez cargadas las teselas. Van y vuelven por la línea, y de noche llevan un punto de luz.
   - Sombras de nubes: entre 3 y 5 manchas grandes, difusas y muy tenues, que cruzan el plano despacio en una misma dirección. De noche no aparecen.
   - Todo va en el único bucle de animación que ya existe. El bucle se pausa con la pestaña oculta o con el mapa fuera de pantalla, y con movimiento reducido no hay autos ni nubes.
4. **Recorrido en la vitrina de la landing.** Reemplaza el giro en el lugar. La cámara va de local en local (zoom de unos 17, inclinación de 60, rumbo que avanza unos 40° por parada), se queda unos 3,5 s en cada uno con el local resaltado y su rótulo activo, y vuelve a empezar. Se detiene para siempre si el usuario toca el mapa. Con movimiento reducido no hay recorrido: queda la vista fija de todos los locales.
5. **Link por local.** `/mapa?local=<id>` abre el mapa encuadrado en ese local, resaltado y con el rótulo activo. En el celular, la tira deslizable arranca en su tarjeta. La página genera título y descripción propios para que el link se vea bien al compartirlo ("KruBarber en el mapa de Arrecifes"). Cada fila del panel en compu y cada tarjeta en el celular tienen un botón "Compartir": usa `navigator.share` y, si no está disponible, copia el link.

## Lo que no se hace

- Datos de horarios o "abierto ahora" (no existen en Store).
- Comercios no afiliados, otra ciudad u otro dominio: la idea de arrecifes.ar queda para más adelante.
- Pasar las ubicaciones a lat/lng en Store: sigue pendiente y es aparte.

## Qué sería un fracaso aunque funcione

- Que el mapa cargue o se mueva más lento en un celular común. La vida en las calles es decoración: si cuesta cuadros, se recorta.
- Que la noche deje los rótulos o las maquetas poco legibles.
- Que la decoración tape o compita con los locales afiliados, que tienen que seguir siendo lo más visible.

## Enfoques considerados

- **MapLibre solo (elegido).** Capas y propiedades de pintura sobre el mapa actual. No suma peso y respeta la regla del plano chato.
- **Three.js encima de MapLibre** (capa personalizada): permitiría sombras reales y modelos detallados, pero suma unos 150 kB, complica el celular y empuja hacia el 3D en todo el mapa. Descartado.
- **Rehacer el mapa como escena 3D propia** (estilo Bruno Simon): rompe con OpenStreetMap real y con la regla del plano chato. Descartado.

## Decisiones que quedan para quien lo construya

Colores exactos de cada paleta, cantidad final de autos y nubes y tiempos finos del recorrido, siempre dentro de los rangos de arriba. También dónde va cada parte del código: se propone separar `estilo.ts` (paletas), un módulo nuevo `ambiente.ts` (autos, nubes, borde y sombras) y la lógica del recorrido en `mapa-3d.tsx`.
