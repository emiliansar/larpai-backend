-- AlterTable
ALTER TABLE "Message" ALTER COLUMN "text" DROP NOT NULL;

-- AlterTable
ALTER TABLE "ModelServer" ALTER COLUMN "healthEndpoint" DROP NOT NULL;
