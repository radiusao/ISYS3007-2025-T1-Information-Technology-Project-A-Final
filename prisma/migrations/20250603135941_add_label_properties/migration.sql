-- CreateTable
CREATE TABLE "AreaBoundary" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "geometry" JSONB NOT NULL,
    "showLabel" BOOLEAN NOT NULL DEFAULT true,
    "labelText" TEXT,
    "labelSize" TEXT NOT NULL DEFAULT 'medium',
    "labelColor" TEXT NOT NULL DEFAULT '#000000',
    "labelBackgroundColor" TEXT NOT NULL DEFAULT '#ffffff',
    "minZoomLabel" INTEGER NOT NULL DEFAULT 19,
    "useCustomPosition" BOOLEAN NOT NULL DEFAULT false,
    "labelLatitude" DOUBLE PRECISION,
    "labelLongitude" DOUBLE PRECISION,
    "isRoute" BOOLEAN NOT NULL DEFAULT false,
    "routeType" TEXT,
    "waypoints" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AreaBoundary_pkey" PRIMARY KEY ("id")
);
