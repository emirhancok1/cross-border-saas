-- CreateEnum
CREATE TYPE "Country" AS ENUM ('TR', 'DE');

-- CreateEnum
CREATE TYPE "InvestmentType" AS ENUM ('B2B_PARTNERSHIP', 'DISTRIBUTORSHIP', 'COMPANY_ACQUISITION', 'REAL_ESTATE');

-- CreateEnum
CREATE TYPE "RiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "OpportunityStatus" AS ENUM ('ACTIVE', 'MATCHED', 'CLOSED');

-- CreateTable
CREATE TABLE "InvestmentOpportunity" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "InvestmentType" NOT NULL,
    "country" "Country" NOT NULL,
    "sector" TEXT NOT NULL,
    "price" DECIMAL(14,2) NOT NULL,
    "estimatedReturnPct" DECIMAL(5,2) NOT NULL,
    "riskLevel" "RiskLevel" NOT NULL,
    "location" TEXT NOT NULL,
    "status" "OpportunityStatus" NOT NULL DEFAULT 'ACTIVE',
    "workspaceId" TEXT NOT NULL,
    "companyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvestmentOpportunity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompanyNeed" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "targetCountry" "Country" NOT NULL,
    "sector" TEXT NOT NULL,
    "budgetMin" DECIMAL(14,2) NOT NULL,
    "budgetMax" DECIMAL(14,2) NOT NULL,
    "details" TEXT,
    "workspaceId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanyNeed_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "InvestmentOpportunity_workspaceId_idx" ON "InvestmentOpportunity"("workspaceId");

-- CreateIndex
CREATE INDEX "InvestmentOpportunity_companyId_idx" ON "InvestmentOpportunity"("companyId");

-- CreateIndex
CREATE INDEX "InvestmentOpportunity_status_idx" ON "InvestmentOpportunity"("status");

-- CreateIndex
CREATE INDEX "CompanyNeed_workspaceId_idx" ON "CompanyNeed"("workspaceId");

-- CreateIndex
CREATE INDEX "CompanyNeed_companyId_idx" ON "CompanyNeed"("companyId");

-- AddForeignKey
ALTER TABLE "InvestmentOpportunity" ADD CONSTRAINT "InvestmentOpportunity_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvestmentOpportunity" ADD CONSTRAINT "InvestmentOpportunity_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyNeed" ADD CONSTRAINT "CompanyNeed_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyNeed" ADD CONSTRAINT "CompanyNeed_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
