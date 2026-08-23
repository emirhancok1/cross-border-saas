-- AlterTable
ALTER TABLE "Company"
  DROP COLUMN "aiScore",
  DROP COLUMN "aiSummary",
  DROP COLUMN "aiMessageTr",
  DROP COLUMN "aiMessageDe",
  DROP COLUMN "aiMessageEn",
  DROP COLUMN "aiEnrichedAt";

-- AlterTable
ALTER TABLE "Lead"
  DROP COLUMN "aiScore",
  DROP COLUMN "aiSummary",
  DROP COLUMN "aiMessageTr",
  DROP COLUMN "aiMessageDe",
  DROP COLUMN "aiMessageEn",
  DROP COLUMN "aiEnrichedAt";

-- CreateTable
CREATE TABLE "AI_Analysis" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "summary" TEXT NOT NULL,
    "recommendedAction" TEXT NOT NULL,
    "outreachMessageTr" TEXT NOT NULL,
    "outreachMessageDe" TEXT NOT NULL,
    "outreachMessageEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AI_Analysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AI_Analysis_leadId_idx" ON "AI_Analysis"("leadId");

-- AddForeignKey
ALTER TABLE "AI_Analysis" ADD CONSTRAINT "AI_Analysis_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
