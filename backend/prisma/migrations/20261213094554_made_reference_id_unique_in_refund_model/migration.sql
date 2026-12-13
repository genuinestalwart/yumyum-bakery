/*
  Warnings:

  - A unique constraint covering the columns `[reference_id]` on the table `refunds` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "refunds_reference_id_key" ON "refunds"("reference_id");
