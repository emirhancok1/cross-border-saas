import Anthropic from "@anthropic-ai/sdk"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { z } from "zod"

const AI_MODEL = "claude-opus-5"

export const matchResultSchema = z.object({
  matches: z
    .array(
      z.object({
        investmentOpportunityId: z
          .string()
          .describe(
            "Must be copied exactly from one of the candidate opportunity IDs given in the prompt"
          ),
        matchScore: z
          .number()
          .int()
          .min(0)
          .max(100)
          .describe("Fit score from 0 (poor match) to 100 (excellent match)"),
        matchReasoning: z.object({
          tr: z.string().describe("Short reasoning for the match, in Turkish"),
          de: z.string().describe("Short reasoning for the match, in German"),
          en: z.string().describe("Short reasoning for the match, in English"),
        }),
        potentialRisks: z
          .string()
          .describe(
            "Concrete risks and caveats an investor should watch for in this specific pairing"
          ),
        actionPlan: z
          .string()
          .describe(
            "Concrete steps to propose in the first outreach contact between the two parties"
          ),
      })
    )
    .describe(
      "Only include opportunities that are a reasonable match. Omit clearly irrelevant ones rather than scoring everything."
    ),
})

export type MatchResult = z.infer<typeof matchResultSchema>
export type SingleMatch = MatchResult["matches"][number]

export type NeedMatchingInput = {
  need: {
    title: string
    targetCountry: string
    sector: string
    budgetMin: number
    budgetMax: number
    details: string | null
    company: { name: string }
  }
  candidates: Array<{
    id: string
    title: string
    type: string
    country: string
    sector: string
    price: number
    estimatedReturnPct: number
    riskLevel: string
    location: string
    company: { name: string } | null
  }>
}

const SYSTEM_PROMPT = `You are a matching analyst for a Turkey-Germany B2B trade and investment consultancy. Given a company's need (what they are looking for) and a list of candidate investment/real-estate opportunities, you identify which candidates are a genuinely good match.

For each candidate worth surfacing:
1. Score fit from 0-100 based only on concrete signals given (sector alignment, budget vs. price fit, country/location relevance, risk tolerance implied by the need). Never invent facts not given.
2. Write a short, concrete reasoning for the match in Turkish, German, and English — each a natural, idiomatic explanation for that language and business culture, not a literal translation of the others.
3. List concrete potential risks and caveats an investor should watch for in this specific pairing (budget mismatch, currency/cross-border risk, regulatory differences between Turkey and Germany, etc. — only what's actually implied by the data, don't invent).
4. Propose a concrete action plan: the specific steps to take in the first contact between the need's company and the opportunity side.

Only return candidates that are a reasonable match — omit ones that are clearly irrelevant (wrong sector, wildly out of budget, wrong country with no cross-border rationale) rather than scoring everything given to you. If none of the candidates are a reasonable match, return an empty matches array.`

function buildUserPrompt(input: NeedMatchingInput): string {
  const { need, candidates } = input

  const needBlock = [
    "COMPANY NEED:",
    `Title: ${need.title}`,
    `Company: ${need.company.name}`,
    `Target country: ${need.targetCountry}`,
    `Sector: ${need.sector}`,
    `Budget range: ${need.budgetMin} - ${need.budgetMax}`,
    `Details: ${need.details ?? "none"}`,
  ].join("\n")

  const candidatesBlock = candidates
    .map((candidate, index) =>
      [
        `Candidate ${index + 1}:`,
        `id: ${candidate.id}`,
        `title: ${candidate.title}`,
        `type: ${candidate.type}`,
        `country: ${candidate.country}`,
        `sector: ${candidate.sector}`,
        `price: ${candidate.price}`,
        `estimatedReturnPct: ${candidate.estimatedReturnPct}`,
        `riskLevel: ${candidate.riskLevel}`,
        `location: ${candidate.location}`,
        `associatedCompany: ${candidate.company?.name ?? "none"}`,
      ].join("\n")
    )
    .join("\n\n")

  return `${needBlock}\n\nCANDIDATE OPPORTUNITIES:\n\n${candidatesBlock}`
}

export async function matchNeedToOpportunities(
  input: NeedMatchingInput
): Promise<MatchResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your .env file to enable AI matching."
    )
  }

  if (input.candidates.length === 0) {
    return { matches: [] }
  }

  const client = new Anthropic()

  const response = await client.messages.parse({
    model: AI_MODEL,
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(input) }],
    output_config: {
      format: zodOutputFormat(matchResultSchema),
    },
  })

  if (!response.parsed_output) {
    throw new Error("AI matching response could not be parsed.")
  }

  return response.parsed_output
}
