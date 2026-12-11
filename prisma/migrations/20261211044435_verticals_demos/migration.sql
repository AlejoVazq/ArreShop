-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "ageRestricted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "ageRestricted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "attributes" JSONB NOT NULL DEFAULT '{}';

-- AlterTable
ALTER TABLE "Store" ADD COLUMN     "demoNote" TEXT,
ADD COLUMN     "isDemo" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "vertical" TEXT;

-- AlterTable
ALTER TABLE "Variant" ADD COLUMN     "barcode" TEXT;

-- CreateIndex
CREATE INDEX "Variant_barcode_idx" ON "Variant"("barcode");
