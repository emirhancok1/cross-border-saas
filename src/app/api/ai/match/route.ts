import Anthropic from "@anthropic-ai/sdk"
import { NextResponse } from "next/server"
import { z } from "zod"

import { matchNeedToOpportunities } from "@/lib/ai-matching"
import { consumeSearchCredit, InsufficientCreditsError, requireSearchCredit } from "@/lib/credits"
import { prisma } from "@/lib/prisma"

export const runtime = "nodejs"

const requestSchema = z.object({
  needId: z.string().min(1),
})

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body. Expected { needId }." },
      { status: 400 }
    )
  }

  const { needId } = parsed.data

  try {
    const workspace = await requireSearchCredit()

    const need = await prisma.companyNeed.findUnique({
      where: { id: needId },
      include: { company: { select: { name: true } } },
    })

    if (!need) {
      return NextResponse.json({ error: "Company need not found." }, { status: 404 })
    }

    const candidatesRaw = await prisma.investmentOpportunity.findMany({
      where: { status: "ACTIVE" },
      include: { company: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 25,
    })

    const candidates = candidatesRaw.map((candidate) => ({
      ...candidate,
      price: Number(candidate.price),
      estimatedReturnPct: Number(candidate.estimatedReturnPct),
    }))

    const result = await matchNeedToOpportunities({
      need: {
        title: need.title,
        targetCountry: need.targetCountry,
        sector: need.sector,
        budgetMin: Number(need.budgetMin),
        budgetMax: Number(need.budgetMax),
        details: need.details,
        company: need.company,
      },
      candidates,
    })

    // Defensive filter: only keep matches that reference an opportunity we
    // actually sent — never trust an LLM-returned ID at face value.
    const candidateIds = new Set(candidates.map((candidate) => candidate.id))
    const validMatches = result.matches.filter((match) =>
      candidateIds.has(match.investmentOpportunityId)
    )

    await prisma.$transaction([
      prisma.needMatch.deleteMany({ where: { needId } }),
      ...(validMatches.length > 0
        ? [
            prisma.needMatch.createMany({
              data: validMatches.map((match) => ({
                needId,
                investmentOpportunityId: match.investmentOpportunityId,
                matchScore: match.matchScore,
                matchReasoningTr: match.matchReasoning.tr,
                matchReasoningDe: match.matchReasoning.de,
                matchReasoningEn: match.matchReasoning.en,
                potentialRisks: match.potentialRisks,
                actionPlan: match.actionPlan,
              })),
            }),
          ]
        : []),
    ])

    const persistedMatches = await prisma.needMatch.findMany({
      where: { needId },
      include: {
        investmentOpportunity: {
          include: { company: { select: { name: true } } },
        },
      },
      orderBy: { matchScore: "desc" },
    })

    await consumeSearchCredit(workspace.id)

    return NextResponse.json({
      matches: persistedMatches.map((match) => ({
        id: match.id,
        matchScore: match.matchScore,
        matchReasoning: {
          tr: match.matchReasoningTr,
          de: match.matchReasoningDe,
          en: match.matchReasoningEn,
        },
        potentialRisks: match.potentialRisks,
        actionPlan: match.actionPlan,
        opportunity: {
          id: match.investmentOpportunity.id,
          title: match.investmentOpportunity.title,
          type: match.investmentOpportunity.type,
          country: match.investmentOpportunity.country,
          sector: match.investmentOpportunity.sector,
          price: Number(match.investmentOpportunity.price),
          estimatedReturnPct: Number(match.investmentOpportunity.estimatedReturnPct),
          riskLevel: match.investmentOpportunity.riskLevel,
          location: match.investmentOpportunity.location,
          company: match.investmentOpportunity.company,
        },
      })),
    })
  } catch (error) {
    console.error("AI matching failed:", error)

    if (error instanceof InsufficientCreditsError) {
      return NextResponse.json(
        {
          error: "Krediniz bitti, paketinizi yükseltin.",
          code: "INSUFFICIENT_CREDITS",
          creditType: error.creditType,
        },
        { status: 402 }
      )
    }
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

    const message = error instanceof Error ? error.message : "AI matching failed."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
