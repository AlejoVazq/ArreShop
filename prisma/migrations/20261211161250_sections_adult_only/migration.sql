-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "sectionId" TEXT;

-- AlterTable
ALTER TABLE "Store" ADD COLUMN     "adultOnly" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Section" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "ageRestricted" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Section_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Section_storeId_slug_key" ON "Section"("storeId", "slug");

-- AddForeignKey
ALTER TABLE "Section" ADD CONSTRAINT "Section_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "Section"("id") ON DELETE SET NULL ON UPDATE CASCADE;
