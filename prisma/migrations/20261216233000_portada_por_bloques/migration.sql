-- Orden y visibilidad de los bloques de la portada; null = el orden del estilo
ALTER TABLE "Store" ADD COLUMN "homeBlocks" JSONB;

-- Fotos para la tienda de muestra La Esquina, solo en productos que no tienen ninguna
INSERT INTO "ProductImage" ("id", "productId", "url", "sortOrder")
SELECT 'esq-' || p."id", p."id", '/fotos/almacen/' || f.foto, 0
FROM "Product" p
JOIN "Store" s ON s."id" = p."storeId" AND s."slug" = 'la-esquina'
JOIN (VALUES
  ('Yerba mate barbacuá x 500 g', 'mate.jpg'), ('Aceite de oliva extra virgen 500 ml', 'aceite-oliva.jpg'), ('Mix de frutos secos x 500 g', 'frutos-secos.jpg'),
  ('Harina integral orgánica x 1 kg', 'harina.jpg'), ('Granola casera x 400 g', 'granola.jpg'), ('Pan de masa madre', 'pan-masa-madre.jpg'),
  ('Docena de medialunas de manteca', 'medialunas.jpg'), ('Vino Malbec reserva 750 ml', 'vino-tinto.jpg')
) AS f(nombre, foto) ON f.nombre = p."name"
WHERE NOT EXISTS (SELECT 1 FROM "ProductImage" i WHERE i."productId" = p."id");
