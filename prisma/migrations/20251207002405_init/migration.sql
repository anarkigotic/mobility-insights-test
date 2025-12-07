-- CreateEnum
CREATE TYPE "IngestionStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL,
    "originLat" DOUBLE PRECISION NOT NULL,
    "originLon" DOUBLE PRECISION NOT NULL,
    "destinationLat" DOUBLE PRECISION NOT NULL,
    "destinationLon" DOUBLE PRECISION NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "region" TEXT NOT NULL,
    "datasource" TEXT NOT NULL,
    "originLatBucket" DOUBLE PRECISION NOT NULL,
    "originLonBucket" DOUBLE PRECISION NOT NULL,
    "destinationLatBucket" DOUBLE PRECISION NOT NULL,
    "destinationLonBucket" DOUBLE PRECISION NOT NULL,
    "hourOfDay" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IngestionJob" (
    "id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "status" "IngestionStatus" NOT NULL DEFAULT 'PENDING',
    "totalRows" INTEGER,
    "processedRows" INTEGER DEFAULT 0,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IngestionJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Trip_region_originLatBucket_originLonBucket_hourOfDay_idx" ON "Trip"("region", "originLatBucket", "originLonBucket", "hourOfDay");

-- CreateIndex
CREATE INDEX "Trip_region_destinationLatBucket_destinationLonBucket_hourO_idx" ON "Trip"("region", "destinationLatBucket", "destinationLonBucket", "hourOfDay");

-- CreateIndex
CREATE INDEX "Trip_region_startTime_idx" ON "Trip"("region", "startTime");

-- CreateIndex
CREATE INDEX "Trip_region_originLatBucket_originLonBucket_destinationLatB_idx" ON "Trip"("region", "originLatBucket", "originLonBucket", "destinationLatBucket", "destinationLonBucket", "hourOfDay");

-- CreateIndex
CREATE INDEX "Trip_originLatBucket_idx" ON "Trip"("originLatBucket");

-- CreateIndex
CREATE INDEX "Trip_originLonBucket_idx" ON "Trip"("originLonBucket");

-- CreateIndex
CREATE INDEX "Trip_destinationLatBucket_idx" ON "Trip"("destinationLatBucket");

-- CreateIndex
CREATE INDEX "Trip_destinationLonBucket_idx" ON "Trip"("destinationLonBucket");

-- CreateIndex
CREATE INDEX "Trip_hourOfDay_idx" ON "Trip"("hourOfDay");

-- CreateIndex
CREATE INDEX "IngestionJob_status_idx" ON "IngestionJob"("status");

-- CreateIndex
CREATE INDEX "IngestionJob_createdAt_idx" ON "IngestionJob"("createdAt");
