import Anthropic from "@anthropic-ai/sdk"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { z } from "zod"

const AI_MODEL = "claude-opus-5"

export const financialReportSchema = z.object({
  regionalAdvantages: z
    .string()
    .describe(
      "3-5 sentence assessment of the regional advantages of this location and market (Germany or Turkey context) for this type of investment. Use qualified, non-fabricated language — general market/infrastructure/regulatory factors typically relevant to the country and sector given, not invented specific facts about this exact property or company."
    ),
  roiAssessment: z
    .string()
    .describe(
      "3-5 sentence depreciation/ROI assessment: is the stated estimated return plausible for this price, sector, location and risk level; implied payback horizon; risk-adjusted commentary. Be explicit that this is an estimate, not a guarantee."
    ),
  summary: z.object({
    tr: z
      .string()
      .describe(
        "Polished investor-presentation summary paragraph in Turkish (4-6 sentences), suitable to paste into a pitch document"
      ),
    de: z
      .string()
      .describe(
        "Polished investor-presentation summary paragraph in German (4-6 sentences), suitable to paste into a pitch document"
      ),
    en: z
      .string()
      .describe(
        "Polished investor-presentation summary paragraph in English (4-6 sentences), suitable to paste into a pitch document"
      ),
  }),
})

export type FinancialReportResult = z.infer<typeof financialReportSchema>

export type FinancialReportInput = {
  title: string
  type: string
  country: string
  sector: string
  price: number
  estimatedReturnPct: number
  riskLevel: string
  location: string
  company: { name: string } | null
}

const SYSTEM_PROMPT = `You are a financial and regional analyst for a Turkey-Germany B2B investment and real estate consultancy. Given the price, location, sector, and estimated return of a listed investment/real-estate opportunity, you produce a short assessment report with three parts:

1. Regional advantages — general, well-known factors relevant to the given country (Germany or Turkey) and sector (infrastructure, trade corridors, market maturity, regulatory environment, typical demand drivers). Use appropriately qualified language ("typically", "generally", "in this market segment") — you do not have live market data or facts about this specific property beyond what's given, so never present speculation as verified fact.
2. Depreciation/ROI assessment — evaluate whether the stated estimated return is plausible given the price, sector, location and risk level; comment on the implied payback horizon; note this is an estimate requiring professional due diligence, not a guarantee.
3. An investor-presentation summary paragraph in Turkish, German, and English — each a polished, natural paragraph suitable for a pitch document, not a literal translation of the others. Do not fabricate specific facts (exact market statistics, named comparable sales, etc.) that were not provided — keep claims general and appropriately hedged.`

function buildUserPrompt(input: FinancialReportInput): string {
  return [
    "Produce a financial/regional assessment report for this investment opportunity:",
    `Title: ${input.title}`,
    `Type: ${input.type}`,
    `Country: ${input.country}`,
    `Sector: ${input.sector}`,
    `Price: ${input.price}`,
    `Estimated return: ${input.estimatedReturnPct}%`,
    `Risk level: ${input.riskLevel}`,
    `Location: ${input.location}`,
    `Associated company: ${input.company?.name ?? "none (standalone listing)"}`,
  ].join("\n")
}

export async function generateFinancialReport(
  input: FinancialReportInput
): Promise<FinancialReportResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your .env file to enable AI report generation."
    )
  }

  const client = new Anthropic()

  const response = await client.messages.parse({
    model: AI_MODEL,
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserPrompt(input) }],
    output_config: {
      format: zodOutputFormat(financialReportSchema),
    },
  })

  if (!response.parsed_output) {
    throw new Error("AI report response could not be parsed.")
  }

  return response.parsed_output
}
