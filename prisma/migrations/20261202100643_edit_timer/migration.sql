/*
  Warnings:

  - Made the column `timer` on table `ModelServer` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "ModelServer" ALTER COLUMN "timer" SET NOT NULL;
