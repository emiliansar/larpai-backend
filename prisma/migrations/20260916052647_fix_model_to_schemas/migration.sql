/*
  Warnings:

  - A unique constraint covering the columns `[modelName]` on the table `Model` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Model_modelName_key" ON "Model"("modelName");
