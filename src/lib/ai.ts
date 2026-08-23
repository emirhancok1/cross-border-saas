import Anthropic from "@anthropic-ai/sdk"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { z } from "zod"

const AI_MODEL = "claude-opus-5"

export const aiAnalysisSchema = z.object({
  score: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe(
      "B2B compatibility score from 0 (poor fit) to 100 (excellent fit) for outreach"
    ),
  summary: z
    .string()
    .describe(
      "2-3 sentence summary analyzing the company and the contact person together"
    ),
  recommendedAction: z
    .string()
    .describe(
      "The single best next action a salesperson should take with this lead right now"
    ),
  outreachMessages: z.object({
    tr: z.string().describe("Personalized first-contact outreach email in Turkish"),
    de: z.string().describe("Personalized first-contact outreach email in German"),
    en: z.string().describe("Personalized first-contact outreach email in English"),
  }),
})

export type AiAnalysisResult = z.infer<typeof aiAnalysisSchema>

export type LeadAnalysisInput = {
  lead: {
    firstName: string
    lastName: string | null
    email: string | null
    phone: string | null
    status: string
  }
  company: {
    name: string
    domain: string | null
    industry: string | null
  }
}

const SYSTEM_PROMPT = `You are a B2B sales research assistant specializing in Turkey-Germany trade and investment relationships, embedded in a CRM. Given a lead (a contact person) and their company, you:

1. Score B2B outreach fit from 0-100, based only on the concrete signals provided (industry clarity, domain presence, data completeness, pipeline stage, contactability). Never invent facts. When information is sparse, say so in the summary and keep the score moderate rather than guessing high or low.
2. Write a 2-3 sentence summary analyzing the company and the contact person together.
3. Recommend the single best next action a salesperson should take with this lead right now (concrete and specific, e.g. what to do and roughly when — not a generic platitude).
4. Draft a short, professional first-contact outreach email (3-5 sentences, no explicit "Subject:" line) in Turkish, German, and English. Each version must be a natural, idiomatic message for that language and business culture — not a literal translation of the others — written for a Turkey-Germany B2B trade/investment context (i.e. framed around cross-border collaboration between Turkish and German markets where it fits naturally). Personalize using the contact's first name when available, otherwise address the company generally. Use the appropriate formality register for each language (e.g. "Sie" in German). Do not fabricate specific claims about the recipient's business needs.`

function buildUserPrompt(input: LeadAnalysisInput): string {
  const { lead, company } = input
  return [
    "Analyze this lead (contact person) and their company as a potential B2B outreach target:",
    `Contact first name: ${lead.firstName}`,
    `Contact last name: ${lead.lastName ?? "unknown"}`,
    `Email: ${lead.email ?? "unknown"}`,
    `Phone: ${lead.phone ?? "unknown"}`,
    `Current pipeline status: ${lead.status}`,
    `Company name: ${company.name}`,
    `Company domain: ${company.domain ?? "unknown"}`,
    `Company industry: ${company.industry ?? "unknown"}`,
  ].join("\n")
}

export async function analyzeLead(
  input: LeadAnalysisInput
): Promise<AiAnalysisResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your .env file to enable AI analysis."
    )
  }

  const client = new Anthropic()

  const response = await client.messages.parse({
    model: AI_MODEL,
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(input) }],
    output_config: {
      format: zodOutputFormat(aiAnalysisSchema),
    },
  })

  if (!response.parsed_output) {
    throw new Error("AI analysis response could not be parsed.")
  }

  return response.parsed_output
}
