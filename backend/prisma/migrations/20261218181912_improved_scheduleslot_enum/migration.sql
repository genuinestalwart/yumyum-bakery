/*
  Warnings:

  - The values [slot_0900,slot_0930,slot_1000,slot_1030,slot_1100,slot_1130,slot_1200,slot_1230,slot_1300,slot_1330,slot_1400,slot_1430,slot_1500,slot_1530,slot_1600,slot_1630,slot_1700,slot_1730,slot_1800,slot_1830,slot_1900,slot_1930,slot_2000,slot_2030] on the enum `ScheduleSlot` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ScheduleSlot_new" AS ENUM ('slot_08', 'slot_09', 'slot_10', 'slot_11', 'slot_12', 'slot_13', 'slot_17', 'slot_18', 'slot_19', 'slot_20');
ALTER TABLE "subscriptions" ALTER COLUMN "slots" TYPE "ScheduleSlot_new"[] USING ("slots"::text::"ScheduleSlot_new"[]);
ALTER TYPE "ScheduleSlot" RENAME TO "ScheduleSlot_old";
ALTER TYPE "ScheduleSlot_new" RENAME TO "ScheduleSlot";
DROP TYPE "public"."ScheduleSlot_old";
COMMIT;
