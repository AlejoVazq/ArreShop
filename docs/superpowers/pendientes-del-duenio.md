# Pendientes que solo puede resolver el dueño

Anotados durante el trabajo autónomo del 11 de diciembre de 2026. Nada de esto frena el resto: cada punto tiene un valor provisorio.

| # | Qué hay que decidir o cargar | Dónde se usa | Qué quedó mientras tanto |
|---|---|---|---|
| 1 | **Número de WhatsApp de soporte** de MiTienda. Se carga en `BRAND.supportWhatsapp`, en `src/lib/brand.ts`. | Botón "Hablemos por WhatsApp" de la landing | El botón no aparece. |
| 2 | **Fotos: Unsplash o Pexels.** Unsplash bloquea los accesos automáticos y Pexels pide una clave de API. Las 30 fotos salieron de Openverse, con licencia CC0 o dominio público, que es la misma clase de licencia. Si querés fotos de Unsplash, bajalas vos o pasame una clave de API. | `public/fotos/`, con el detalle en `docs/design/fotos.md` | Se usan las fotos CC0. |
