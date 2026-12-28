-- AlterTable
ALTER TABLE "Store" ADD COLUMN     "cartRecoveryCouponPercent" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "cartRecoveryEnabled" BOOLEAN NOT NULL DEFAULT false;
