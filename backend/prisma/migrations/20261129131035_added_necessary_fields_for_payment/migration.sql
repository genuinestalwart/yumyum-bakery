-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('cash', 'online');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "gateway_ref" VARCHAR(250),
ADD COLUMN     "payment_method" "PaymentMethod",
ADD COLUMN     "payment_url" VARCHAR(2048);
