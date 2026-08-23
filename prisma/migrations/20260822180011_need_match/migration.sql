-- CreateTable
CREATE TABLE "NeedMatch" (
    "id" TEXT NOT NULL,
    "needId" TEXT NOT NULL,
    "investmentOpportunityId" TEXT NOT NULL,
    "matchScore" INTEGER NOT NULL,
    "matchReasoningTr" TEXT NOT NULL,
    "matchReasoningDe" TEXT NOT NULL,
    "matchReasoningEn" TEXT NOT NULL,
    "potentialRisks" TEXT NOT NULL,
    "actionPlan" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NeedMatch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NeedMatch_needId_idx" ON "NeedMatch"("needId");

-- CreateIndex
CREATE INDEX "NeedMatch_investmentOpportunityId_idx" ON "NeedMatch"("investmentOpportunityId");

-- CreateIndex
CREATE UNIQUE INDEX "NeedMatch_needId_investmentOpportunityId_key" ON "NeedMatch"("needId", "investmentOpportunityId");

-- AddForeignKey
ALTER TABLE "NeedMatch" ADD CONSTRAINT "NeedMatch_needId_fkey" FOREIGN KEY ("needId") REFERENCES "CompanyNeed"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NeedMatch" ADD CONSTRAINT "NeedMatch_investmentOpportunityId_fkey" FOREIGN KEY ("investmentOpportunityId") REFERENCES "InvestmentOpportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
