/*
  Warnings:

  - You are about to drop the `GeoJSONArea` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "GeoJSONArea";

-- CreateTable
CREATE TABLE "geojson_areas" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "geoJsonData" JSONB NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'general',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "geojson_areas_pkey" PRIMARY KEY ("id")
);
