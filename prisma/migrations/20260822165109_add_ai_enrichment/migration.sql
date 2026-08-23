-- AlterTable
ALTER TABLE "Company"
  ADD COLUMN "aiScore" INTEGER,
  ADD COLUMN "aiSummary" TEXT,
  ADD COLUMN "aiMessageTr" TEXT,
  ADD COLUMN "aiMessageDe" TEXT,
  ADD COLUMN "aiMessageEn" TEXT,
  ADD COLUMN "aiEnrichedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Lead"
  ADD COLUMN "aiScore" INTEGER,
  ADD COLUMN "aiSummary" TEXT,
  ADD COLUMN "aiMessageTr" TEXT,
  ADD COLUMN "aiMessageDe" TEXT,
  ADD COLUMN "aiMessageEn" TEXT,
  ADD COLUMN "aiEnrichedAt" TIMESTAMP(3);
