-- CreateTable
CREATE TABLE "FinancialReport" (
    "id" TEXT NOT NULL,
    "investmentOpportunityId" TEXT NOT NULL,
    "regionalAdvantages" TEXT NOT NULL,
    "roiAssessment" TEXT NOT NULL,
    "summaryTr" TEXT NOT NULL,
    "summaryDe" TEXT NOT NULL,
    "summaryEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FinancialReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FinancialReport_investmentOpportunityId_idx" ON "FinancialReport"("investmentOpportunityId");

-- AddForeignKey
ALTER TABLE "FinancialReport" ADD CONSTRAINT "FinancialReport_investmentOpportunityId_fkey" FOREIGN KEY ("investmentOpportunityId") REFERENCES "InvestmentOpportunity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
