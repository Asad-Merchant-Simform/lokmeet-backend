CREATE EXTENSION IF NOT EXISTS postgis;
-- CreateEnum
CREATE TYPE "OwnerStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "DocEnum" AS ENUM ('PAN_CARD', 'GST_CERT');

-- CreateEnum
CREATE TYPE "DocStatus" AS ENUM ('UPLOADED', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "VenueType" AS ENUM ('PARTYPLOT', 'HALL', 'ROOFTOP', 'OTHER');

-- CreateEnum
CREATE TYPE "VenueStatus" AS ENUM ('PENDINGREVIEW', 'ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "PropertyPaperType" AS ENUM ('PROPERTY_TAXBILL', 'RENT_AGREEMENT');

-- CreateTable
CREATE TABLE "Owner" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "businessName" TEXT NOT NULL,
    "status" "OwnerStatus" NOT NULL DEFAULT 'PENDING',
    "panNumber" TEXT NOT NULL,
    "gstNumber" TEXT NOT NULL,
    "reviewedBy" TEXT,
    "adminNotes" TEXT,
    "submittedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMPTZ(3),
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Owner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OwnerDoc" (
    "id" SERIAL NOT NULL,
    "ownerId" TEXT NOT NULL,
    "docType" "DocEnum" NOT NULL,
    "docUrl" TEXT NOT NULL,
    "status" "DocStatus" NOT NULL DEFAULT 'UPLOADED',
    "uploadedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OwnerDoc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Venue" (
    "id" SERIAL NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "venueType" "VenueType" NOT NULL,
    "propertyType" "PropertyPaperType" NOT NULL,
    "propertyNumber" TEXT NOT NULL,
    "propertyPaperUrl" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "street" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "zipCode" TEXT NOT NULL,
    "location" geometry(Point, 4326) NOT NULL,
    "status" "VenueStatus" NOT NULL DEFAULT 'PENDINGREVIEW',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Owner_userId_key" ON "Owner"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Owner_panNumber_key" ON "Owner"("panNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Owner_gstNumber_key" ON "Owner"("gstNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Venue_propertyNumber_key" ON "Venue"("propertyNumber");

-- CreateIndex
CREATE INDEX "idx_locations_geom" ON "Venue" USING GIST ("location");

-- AddForeignKey
ALTER TABLE "Owner" ADD CONSTRAINT "Owner_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnerDoc" ADD CONSTRAINT "OwnerDoc_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "Owner"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Venue" ADD CONSTRAINT "Venue_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "Owner"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;
