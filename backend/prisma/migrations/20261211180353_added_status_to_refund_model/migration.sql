-- CreateEnum
CREATE TYPE "RefundStatus" AS ENUM ('pending', 'succeeded', 'failed');

-- AlterTable
ALTER TABLE "refunds" ADD COLUMN     "status" "RefundStatus" NOT NULL DEFAULT 'pending';
