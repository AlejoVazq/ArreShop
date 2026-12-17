-- Tarjeta o QR: solo para ventas cargadas a mano en el local.
ALTER TYPE "PaymentMethod" ADD VALUE 'CARD';

-- Paquete por defecto, para los productos que no tienen el suyo.
ALTER TABLE "Store" ADD COLUMN "originPostalCode" TEXT,
  ADD COLUMN "defaultWeightGrams" INTEGER NOT NULL DEFAULT 500,
  ADD COLUMN "metaPixelId" TEXT,
  ADD COLUMN "googleTagId" TEXT;

ALTER TABLE "Product" ADD COLUMN "weightGrams" INTEGER,
  ADD COLUMN "heightCm" INTEGER,
  ADD COLUMN "widthCm" INTEGER,
  ADD COLUMN "lengthCm" INTEGER;

ALTER TABLE "Order" ADD COLUMN "channel" TEXT NOT NULL DEFAULT 'ONLINE',
  ADD COLUMN "shippingProvince" TEXT,
  ADD COLUMN "shippingPostalCode" TEXT,
  ADD COLUMN "carrierName" TEXT;

CREATE TABLE "PriceChange" (
  "id" TEXT NOT NULL,
  "storeId" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "count" INTEGER NOT NULL,
  "changes" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "undoneAt" TIMESTAMP(3),
  CONSTRAINT "PriceChange_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "PriceChange_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "PriceChange_storeId_createdAt_idx" ON "PriceChange"("storeId", "createdAt");
