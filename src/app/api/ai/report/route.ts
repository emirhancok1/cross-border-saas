import Anthropic from "@anthropic-ai/sdk"
import { NextResponse } from "next/server"
import { z } from "zod"

import { generateFinancialReport } from "@/lib/ai-report"
import { prisma } from "@/lib/prisma"

export const runtime = "nodejs"

const requestSchema = z.object({
  investmentOpportunityId: z.string().min(1),
})

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body. Expected { investmentOpportunityId }." },
      { status: 400 }
    )
  }

  const { investmentOpportunityId } = parsed.data

  try {
    const opportunity = await prisma.investmentOpportunity.findUnique({
      where: { id: investmentOpportunityId },
      include: { company: { select: { name: true } } },
    })

    if (!opportunity) {
      return NextResponse.json(
        { error: "Investment opportunity not found." },
        { status: 404 }
      )
    }

    const result = await generateFinancialReport({
      title: opportunity.title,
      type: opportunity.type,
      country: opportunity.country,
      sector: opportunity.sector,
      price: Number(opportunity.price),
      estimatedReturnPct: Number(opportunity.estimatedReturnPct),
      riskLevel: opportunity.riskLevel,
      location: opportunity.location,
      company: opportunity.company,
    })

    const report = await prisma.financialReport.create({
      data: {
        investmentOpportunityId,
        regionalAdvantages: result.regionalAdvantages,
        roiAssessment: result.roiAssessment,
        summaryTr: result.summary.tr,
        summaryDe: result.summary.de,
        summaryEn: result.summary.en,
      },
    })

    return NextResponse.json({
      report: {
        id: report.id,
        regionalAdvantages: report.regionalAdvantages,
        roiAssessment: report.roiAssessment,
        summary: {
          tr: report.summaryTr,
          de: report.summaryDe,
          en: report.summaryEn,
        },
        createdAt: report.createdAt,
      },
    })
  } catch (error) {
    console.error("AI report generation failed:", error)

    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json(
        { error: "Invalid or missing ANTHROPIC_API_KEY on the server." },
        { status: 500 }
      )
    }
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "Rate limited by the AI provider. Please try again shortly." },
        { status: 429 }
      )
    }
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `AI provider error: ${error.message}` },
        { status: 502 }
      )
    }

    const message =
      error instanceof Error ? error.message : "AI report generation failed."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
