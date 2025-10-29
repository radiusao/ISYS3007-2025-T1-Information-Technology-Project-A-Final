/*
  Warnings:

  - You are about to drop the column `test` on the `Tenant` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Tenant" DROP COLUMN "test";

-- CreateTable
CREATE TABLE "MapMarker" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT '',
    "latitude" DOUBLE PRECISION NOT NULL DEFAULT -28.635784,
    "longitude" DOUBLE PRECISION NOT NULL DEFAULT 153.553559,
    "tooltipDirection" TEXT NOT NULL DEFAULT 'bottom',

    CONSTRAINT "MapMarker_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MapMarker_tenantId_key" ON "MapMarker"("tenantId");

-- AddForeignKey
ALTER TABLE "MapMarker" ADD CONSTRAINT "MapMarker_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
