import Anthropic from "@anthropic-ai/sdk"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { z } from "zod"

const AI_MODEL = "claude-opus-5"

export const replyDraftSchema = z.object({
  draft: z
    .string()
    .describe(
      "The suggested reply message, written directly in the target language and ready to send as-is (no explanation, no language label, no quotation marks around it)"
    ),
})

export type ReplyDraftResult = z.infer<typeof replyDraftSchema>

export type ReplyDraftInput = {
  language: "tr" | "de" | "en"
  lead: {
    firstName: string
    lastName: string | null
    company: { name: string }
  }
  history: Array<{
    direction: string
    type: string
    content: string
    createdAt: Date
  }>
  // An optional extra instruction layered on top of the default "draft the
  // next reply" behavior — used by the Inbox's quick-action pills (e.g.
  // "propose a meeting", "address the objection") to steer intent beyond
  // just picking a language.
  instruction?: string
}

const languageNames: Record<ReplyDraftInput["language"], string> = {
  tr: "Turkish",
  de: "German",
  en: "English",
}

const SYSTEM_PROMPT = `You are a B2B communication assistant for a Turkey-Germany trade and investment consultancy. Given the message history of a conversation with a lead, you draft the next outbound reply on our side.

Write a natural, professional, appropriately concise reply that responds to the most recent message in the thread and moves the conversation forward. Match the tone and formality already established in the conversation. Write directly in the requested language — do not translate literally from another language, write as a native speaker of that language would in a business context. Do not fabricate commitments, prices, or facts not already present in the conversation history. If the history is empty, write a short, professional opening outreach message instead. If a specific instruction is given, prioritize fulfilling that intent while still reading as a coherent reply to the thread.`

function buildUserPrompt(input: ReplyDraftInput): string {
  const leadName = `${input.lead.firstName} ${input.lead.lastName ?? ""}`.trim()
  const historyBlock =
    input.history.length > 0
      ? input.history
          .map(
            (message) =>
              `[${message.direction} · ${message.type} · ${message.createdAt.toISOString()}]\n${message.content}`
          )
          .join("\n\n")
      : "(no prior messages — this will be the first outreach)"

  return [
    `Lead: ${leadName} at ${input.lead.company.name}`,
    `Target language for the reply: ${languageNames[input.language]}`,
    ...(input.instruction ? [`Specific instruction: ${input.instruction}`] : []),
    "",
    "Conversation history (oldest first):",
    historyBlock,
  ].join("\n")
}

export async function generateReplyDraft(
  input: ReplyDraftInput
): Promise<ReplyDraftResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your .env file to enable AI reply drafts."
    )
  }

  const client = new Anthropic()

  const response = await client.messages.parse({
    model: AI_MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(input) }],
    output_config: {
      format: zodOutputFormat(replyDraftSchema),
    },
  })

  if (!response.parsed_output) {
    throw new Error("AI reply draft response could not be parsed.")
  }

  return response.parsed_output
}

export const replySentiments = ["POSITIVE", "NEUTRAL", "NEGATIVE"] as const
export type ReplySentiment = (typeof replySentiments)[number]

export const replyAnalysisSchema = z.object({
  sentiment: z
    .enum(replySentiments)
    .describe(
      "Overall sentiment of the customer's incoming message: POSITIVE (interested / receptive), NEUTRAL, or NEGATIVE (not interested / declining)"
    ),
  summary: z
    .string()
    .describe(
      "A one-sentence summary of the incoming message, written in Turkish"
    ),
  suggestedNextAction: z
    .string()
    .describe(
      "One concrete, specific next action for the sales rep to take, written in Turkish. Examples: 'Almanya gayrimenkul sunumunu TR/DE dillerinde PDF olarak gönder', 'Toplantı linki paylaş', 'İlgilenmiyor, durumu Lost yap'"
    ),
  suggestedReply: z
    .string()
    .describe(
      "A ready-to-send professional reply, written natively in the same language the customer used in their incoming message (Turkish, German, or English) — no explanation, no language label, no quotation marks around it"
    ),
})

export type ReplyAnalysisResult = z.infer<typeof replyAnalysisSchema>

export type ReplyAnalysisInput = {
  lead: {
    firstName: string
    lastName: string | null
    company: { name: string }
  }
  incomingMessage: {
    type: string
    content: string
    createdAt: Date
  }
  history: Array<{
    direction: string
    type: string
    content: string
    createdAt: Date
  }>
}

const ANALYSIS_SYSTEM_PROMPT = `You are a B2B sales assistant for a Turkey-Germany trade and investment consultancy. A customer/lead has just sent us a new incoming message. Analyze it in the context of the prior conversation history and return:

1. sentiment: whether the customer sounds interested/positive, neutral, or not interested/negative.
2. summary: a single, concise Turkish sentence summarizing what the customer said.
3. suggestedNextAction: one concrete, specific action our sales rep should take next, written in Turkish (e.g. sending a specific document, scheduling a call, sharing pricing, or marking the lead as lost if they declined).
4. suggestedReply: a ready-to-send reply written natively in whichever language the customer wrote in — never translated, matching their tone and formality, moving the conversation toward the suggested next action. Do not fabricate commitments, prices, or facts not already present in the conversation.`

function buildAnalysisUserPrompt(input: ReplyAnalysisInput): string {
  const leadName = `${input.lead.firstName} ${input.lead.lastName ?? ""}`.trim()
  const historyBlock =
    input.history.length > 0
      ? input.history
          .map(
            (message) =>
              `[${message.direction} · ${message.type} · ${message.createdAt.toISOString()}]\n${message.content}`
          )
          .join("\n\n")
      : "(no prior messages)"

  return [
    `Lead: ${leadName} at ${input.lead.company.name}`,
    "",
    "Prior conversation history (oldest first):",
    historyBlock,
    "",
    `New incoming message to analyze (${input.incomingMessage.type}, received ${input.incomingMessage.createdAt.toISOString()}):`,
    input.incomingMessage.content,
  ].join("\n")
}

export async function analyzeIncomingReply(
  input: ReplyAnalysisInput
): Promise<ReplyAnalysisResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your .env file to enable AI reply analysis."
    )
  }

  const client = new Anthropic()

  const response = await client.messages.parse({
    model: AI_MODEL,
    max_tokens: 4096,
    system: ANALYSIS_SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildAnalysisUserPrompt(input) }],
    output_config: {
      format: zodOutputFormat(replyAnalysisSchema),
    },
  })

  if (!response.parsed_output) {
    throw new Error("AI reply analysis response could not be parsed.")
  }

  return response.parsed_output
}
