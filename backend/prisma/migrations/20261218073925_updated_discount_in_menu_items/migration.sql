-- AlterTable
ALTER TABLE "menu_items" ALTER COLUMN "discount_from" DROP NOT NULL,
ALTER COLUMN "discount_rate" SET DEFAULT 0,
ALTER COLUMN "discount_until" DROP NOT NULL;
