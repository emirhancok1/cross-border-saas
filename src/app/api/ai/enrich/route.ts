import Anthropic from "@anthropic-ai/sdk"
import { NextResponse } from "next/server"
import { z } from "zod"

import { analyzeLead } from "@/lib/ai"
import { consumeAiCredit, InsufficientCreditsError, requireAiCredit } from "@/lib/credits"
import { prisma } from "@/lib/prisma"

export const runtime = "nodejs"

const requestSchema = z.object({
  leadId: z.string().min(1),
})

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request body. Expected { leadId }." },
      { status: 400 }
    )
  }

  const { leadId } = parsed.data

  try {
    const workspace = await requireAiCredit()

    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: { company: true },
    })

    if (!lead) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 })
    }

    const result = await analyzeLead({
      lead: {
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        status: lead.status,
      },
      company: {
        name: lead.company.name,
        domain: lead.company.domain,
        industry: lead.company.industry,
      },
    })

    // Analysis just ran, so the lead is no longer merely "new" — advance it
    // one stage without overriding any progress a human already made.
    const nextStatus = lead.status === "NEW" ? "RESEARCHING" : lead.status

    const [analysis, updatedLead] = await prisma.$transaction([
      prisma.aiAnalysis.create({
        data: {
          leadId: lead.id,
          score: result.score,
          summary: result.summary,
          recommendedAction: result.recommendedAction,
          outreachMessageTr: result.outreachMessages.tr,
          outreachMessageDe: result.outreachMessages.de,
          outreachMessageEn: result.outreachMessages.en,
        },
      }),
      prisma.lead.update({
        where: { id: lead.id },
        data: { status: nextStatus },
      }),
    ])

    await consumeAiCredit(workspace.id)

    return NextResponse.json({
      analysis: {
        id: analysis.id,
        score: analysis.score,
        summary: analysis.summary,
        recommendedAction: analysis.recommendedAction,
        outreachMessages: {
          tr: analysis.outreachMessageTr,
          de: analysis.outreachMessageDe,
          en: analysis.outreachMessageEn,
        },
        createdAt: analysis.createdAt,
      },
      lead: { id: updatedLead.id, status: updatedLead.status },
    })
  } catch (error) {
    console.error("AI analysis failed:", error)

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

    const message = error instanceof Error ? error.message : "AI analysis failed."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
