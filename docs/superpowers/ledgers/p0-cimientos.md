# Ledger de P0 · Cimientos (recuperado del registro de la sesión)

El ledger original se borró al cerrar P0; estas líneas salen de la transcripción.

- Task 2: Ruling: placeOrder crea el pedido y después descuenta stock en la misma transacción (refId = order.id) en vez de pre-generar el id — más simple; rollback deshace todo si falta stock — costo si es error: ninguno funcional.
- Task 2: Ruling: applyStockChange usa UPDATE ... RETURNING crudo para que stockAfter sea exacto bajo concurrencia; valida pertenencia a la tienda y tira Error si no — costo: SQL crudo atado a nombres de tabla de Prisma.
- Task 2: Ruling: la edición de producto deja de escribir stock absoluto y llama setStockManually (delta contra el valor actual de la base) — sin test de la action (requiere sesión/cookies); setStockManually sí está testeada — costo si es error: un bug de cableado en la action no lo detecta la suite.
- Task 4: Ruling: el formulario de pagos ya no precarga el Access Token de MP (vacío = conservar) — antes se mandaba el token al navegador; alinea con la restricción de P4 — costo: el comercio no puede "ver" su token guardado, solo reemplazarlo.
- Task 4: Ruling: sin APP_SECRET fuera de producción se usa una clave fija de desarrollo; en producción crypto tira error y el seed lo valida — costo si es error: tokens cifrados en dev no se leen en prod (no aplica: bases distintas).
- Final: minor (deferred): crypto oculta "falta APP_SECRET" como "secreto inválido" al descifrar; no hay chequeo al arrancar la app (solo compose + seed).
- Final: minor (deferred): createDecipheriv sin authTagLength: 16 acepta tags truncados.
- Final: minor (deferred): posible deadlock checkout (cupón→variante) vs cancelación (variante→cupón); Postgres aborta uno con error genérico.
- Final: minor (deferred): al cancelar, el cupón se busca por código; si se borró y recreó con el mismo código, libera un uso del nuevo.
- Final: minor (deferred): pasar entre ilimitado y con stock, y el stock inicial al crear variantes, no dejan movimiento.
- Final: minor (deferred): el token de MP no se puede borrar desde el formulario (solo desactivar MP).
- Final: minor (deferred): tokens viejos quedan en texto plano hasta que el comercio vuelva a guardar.
- Final: Ruling: cancelar un pedido SHIPPED/DELIVERED repone stock (comportamiento previo, regla de negocio) — se mantiene; el comercio cancela solo si la mercadería vuelve — costo si es error: stock inflado si cancela algo que no volvió.
- Task 2: Ruling: placeOrder crea el pedido y despu�s descuenta stock en la misma transacci�n (refId = order.id) en vez de pre-generar el id � m�s simple; rollback deshace todo si falta stock � costo si es error: ninguno funcional.
- Task 2: Ruling: applyStockChange usa UPDATE ... RETURNING crudo para que stockAfter sea exacto bajo concurrencia; valida pertenencia a la tienda y tira Error si no � costo: SQL crudo atado a nombres de tabla de Prisma.
- Task 2: Ruling: la edici�n de producto deja de escribir stock absoluto y llama setStockManually (delta contra el valor actual de la base) � sin test de la action (requiere sesi�n/cookies); setStockManually s� est� testeada � costo si es error: un bug de cablea
- Task 4: Ruling: el formulario de pagos ya no precarga el Access Token de MP (vac�o = conservar) � antes se mandaba el token al navegador; alinea con la restricci�n de P4 � costo: el comercio no puede "ver" su token guardado, solo reemplazarlo.
- Task 4: Ruling: sin APP_SECRET fuera de producci�n se usa una clave fija de desarrollo; en producci�n crypto tira error y el seed lo valida � costo si es error: tokens cifrados en dev no se leen en prod (no aplica: bases distintas).
- Final: minor (deferred): crypto oculta "falta APP_SECRET" como "secreto inv�lido" al descifrar; no hay chequeo al arrancar la app (solo compose + seed).
- Pre-flight/Setup: Ruling: rama v2/p0-cimientos en vez de worktree; prisma migrate deploy + TRUNCATE en vez de migrate reset; .env.example documenta APP_SECRET.
