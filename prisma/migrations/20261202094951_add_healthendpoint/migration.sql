/*
  Warnings:

  - Added the required column `healthEndpoint` to the `ModelServer` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "ModelServer_baseUrl_key";

-- AlterTable
ALTER TABLE "ModelServer" ADD COLUMN     "healthEndpoint" TEXT NOT NULL;
