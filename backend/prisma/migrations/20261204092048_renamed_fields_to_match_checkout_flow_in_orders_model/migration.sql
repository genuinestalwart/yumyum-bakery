/*
  Warnings:

  - You are about to drop the column `gateway_ref` on the `orders` table. All the data in the column will be lost.
  - You are about to drop the column `payment_url` on the `orders` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "orders" DROP COLUMN "gateway_ref",
DROP COLUMN "payment_url",
ADD COLUMN     "checkout_id" VARCHAR(250),
ADD COLUMN     "checkout_url" VARCHAR(2048);
