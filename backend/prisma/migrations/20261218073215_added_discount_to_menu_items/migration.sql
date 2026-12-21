/*
  Warnings:

  - Added the required column `discount_from` to the `menu_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `discount_rate` to the `menu_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `discount_until` to the `menu_items` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "menu_items" ADD COLUMN     "discount_from" TIMESTAMP NOT NULL,
ADD COLUMN     "discount_rate" INTEGER NOT NULL,
ADD COLUMN     "discount_until" TIMESTAMP NOT NULL;
