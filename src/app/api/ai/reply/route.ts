import Anthropic from "@anthropic-ai/sdk"
import { NextResponse } from "next/server"
import { z } from "zod"

import { analyzeIncomingReply, generateReplyDraft } from "@/lib/ai-reply"
import { prisma } from "@/lib/prisma"
import { replyLanguages } from "@/lib/validations"

export const runtime = "nodejs"

const requestSchema = z
  .object({
    leadId: z.string().min(1),
    language: z.enum(replyLanguages).optional(),
    communicationId: z.string().min(1).optional(),
    instruction: z.string().trim().min(1).max(500).optional(),
  })
  .refine((data) => data.communicationId || data.language, {
    message: "Provide either communicationId or language.",
  })

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Invalid request body. Expected { leadId, language } or { leadId, communicationId }.",
      },
      { status: 400 }
    )
  }

  const { leadId, communicationId, language, instruction } = parsed.data

  try {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: {
        company: { select: { name: true } },
        communications: { orderBy: { createdAt: "asc" } },
      },
    })

    if (!lead) {
      return NextResponse.json({ error: "Lead not found." }, { status: 404 })
    }

    if (communicationId) {
      const incoming = lead.communications.find((message) => message.id === communicationId)

      if (!incoming) {
        return NextResponse.json({ error: "Message not found." }, { status: 404 })
      }
      if (incoming.direction !== "INBOUND") {
        return NextResponse.json(
          { error: "Only incoming messages can be analyzed." },
          { status: 400 }
        )
      }

      const history = lead.communications
        .filter((message) => message.id !== communicationId)
        .map((message) => ({
          direction: message.direction,
          type: message.type,
          content: message.content,
          createdAt: message.createdAt,
        }))

      const analysis = await analyzeIncomingReply({
        lead: { firstName: lead.firstName, lastName: lead.lastName, company: lead.company },
        incomingMessage: {
          type: incoming.type,
          content: incoming.content,
          createdAt: incoming.createdAt,
        },
        history,
      })

      const updated = await prisma.communication.update({
        where: { id: incoming.id },
        data: { sentiment: analysis.sentiment },
      })

      return NextResponse.json({
        sentiment: updated.sentiment,
        summary: analysis.summary,
        suggestedNextAction: analysis.suggestedNextAction,
        suggestedReply: analysis.suggestedReply,
      })
    }

    if (!language) {
      return NextResponse.json({ error: "language is required." }, { status: 400 })
    }

    const result = await generateReplyDraft({
      language,
      instruction,
      lead: { firstName: lead.firstName, lastName: lead.lastName, company: lead.company },
      history: lead.communications.map((message) => ({
        direction: message.direction,
        type: message.type,
        content: message.content,
        createdAt: message.createdAt,
      })),
    })

    return NextResponse.json({ draft: result.draft })
  } catch (error) {
    console.error("AI reply request failed:", error)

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

    const message = error instanceof Error ? error.message : "AI reply draft failed."
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
