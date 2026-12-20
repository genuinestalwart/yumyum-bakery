/*
  Warnings:

  - You are about to drop the column `on_fridays` on the `subscription_items` table. All the data in the column will be lost.
  - You are about to drop the column `on_mondays` on the `subscription_items` table. All the data in the column will be lost.
  - You are about to drop the column `on_saturdays` on the `subscription_items` table. All the data in the column will be lost.
  - You are about to drop the column `on_sundays` on the `subscription_items` table. All the data in the column will be lost.
  - You are about to drop the column `on_thursdays` on the `subscription_items` table. All the data in the column will be lost.
  - You are about to drop the column `on_tuesdays` on the `subscription_items` table. All the data in the column will be lost.
  - You are about to drop the column `on_wednesdays` on the `subscription_items` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ScheduleDay" AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');

-- AlterTable
ALTER TABLE "subscription_items" DROP COLUMN "on_fridays",
DROP COLUMN "on_mondays",
DROP COLUMN "on_saturdays",
DROP COLUMN "on_sundays",
DROP COLUMN "on_thursdays",
DROP COLUMN "on_tuesdays",
DROP COLUMN "on_wednesdays";

-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN     "days" "ScheduleDay"[],
ADD COLUMN     "slots" "ScheduleSlot"[];
