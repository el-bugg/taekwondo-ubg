-- AlterTable
ALTER TABLE "User" ADD COLUMN "resetTokenExpires" DATETIME;
ALTER TABLE "User" ADD COLUMN "resetTokenHash" TEXT;
