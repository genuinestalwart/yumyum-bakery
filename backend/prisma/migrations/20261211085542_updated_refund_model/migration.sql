/*
  Warnings:

  - You are about to drop the column `ordered_item_id` on the `refunds` table. All the data in the column will be lost.
  - Made the column `reason` on table `refunds` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "refunds" DROP CONSTRAINT "refunds_ordered_item_id_fkey";

-- AlterTable
ALTER TABLE "refunds" DROP COLUMN "ordered_item_id",
ADD COLUMN     "reference_id" VARCHAR(250),
ALTER COLUMN "reason" SET NOT NULL;
