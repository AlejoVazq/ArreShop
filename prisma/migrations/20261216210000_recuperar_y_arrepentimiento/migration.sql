-- Recuperar contraseña y botón de arrepentimiento
CREATE TABLE "PasswordReset" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PasswordReset_userId_createdAt_idx" ON "PasswordReset"("userId", "createdAt");
ALTER TABLE "PasswordReset" ADD CONSTRAINT "PasswordReset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Withdrawal" (
  "id" TEXT NOT NULL,
  "storeId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "orderNumber" INTEGER,
  "reason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolvedAt" TIMESTAMP(3),
  CONSTRAINT "Withdrawal_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Withdrawal_code_key" ON "Withdrawal"("code");
CREATE INDEX "Withdrawal_storeId_resolvedAt_createdAt_idx" ON "Withdrawal"("storeId", "resolvedAt", "createdAt");
ALTER TABLE "Withdrawal" ADD CONSTRAINT "Withdrawal_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- El dominio propio lo configura ArreShop a mano: que el plan lo diga
UPDATE "Plan" SET "features" = array_replace("features", 'Dominio propio', 'Dominio propio: te lo configuramos nosotros');

-- La tienda de muestra La Esquina figuraba en Rosario y el mapa la ubica en Arrecifes
UPDATE "ShippingZone" z SET "name" = CASE z."name" WHEN 'Echesortu y Alberdi' THEN 'Barrios' WHEN 'Fisherton' THEN 'Zona rural' ELSE z."name" END
  FROM "Store" s WHERE z."storeId" = s."id" AND s."slug" = 'la-esquina' AND s."city" = 'Rosario';
UPDATE "Store" SET "city" = 'Arrecifes', "pickupAddress" = 'Mitre 1450, Arrecifes', "phone" = NULL WHERE "slug" = 'la-esquina' AND "city" = 'Rosario';
