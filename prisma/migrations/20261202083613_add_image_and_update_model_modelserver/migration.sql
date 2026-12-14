/*
  Warnings:

  - You are about to drop the column `host` on the `ModelServer` table. All the data in the column will be lost.
  - You are about to drop the column `port` on the `ModelServer` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[baseUrl]` on the table `ModelServer` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `baseUrl` to the `ModelServer` table without a default value. This is not possible if the table is not empty.
  - Added the required column `endpoint` to the `ModelServer` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ModelType" AS ENUM ('TEXT', 'IMAGE', 'MULTIMODAL');

-- CreateEnum
CREATE TYPE "AdapterType" AS ENUM ('QwenAdapter', 'ZTurboAdapter', 'GigaChatAdapter');

-- AlterTable
ALTER TABLE "Model" ADD COLUMN     "enabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "type" "ModelType" NOT NULL DEFAULT 'TEXT';

-- AlterTable
ALTER TABLE "ModelServer" DROP COLUMN "host",
DROP COLUMN "port",
ADD COLUMN     "adapterType" "AdapterType" NOT NULL DEFAULT 'QwenAdapter',
ADD COLUMN     "baseUrl" TEXT NOT NULL,
ADD COLUMN     "endpoint" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Image" (
    "id" SERIAL NOT NULL,
    "messageId" INTEGER NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'image/png',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Image_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ModelServer_baseUrl_key" ON "ModelServer"("baseUrl");

-- AddForeignKey
ALTER TABLE "Image" ADD CONSTRAINT "Image_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "Message"("id") ON DELETE CASCADE ON UPDATE CASCADE;
