import { z } from "zod"

// t() resolves keys from the "Validation" message namespace — schemas are
// factory functions rather than static exports so error messages come out
// in the request's locale (server actions call these via getTranslations()).
type Translator = (key: string) => string

export function createCompanySchema(t: Translator) {
  return z.object({
    name: z.string().trim().min(1, t("companyNameRequired")),
    domain: z.string().trim().optional(),
    industry: z.string().trim().optional(),
    projectId: z.string().min(1, t("projectRequired")),
  })
}

export type CompanyInput = z.infer<ReturnType<typeof createCompanySchema>>

export const leadStatuses = [
  "NEW",
  "RESEARCHING",
  "CONTACTED",
  "QUALIFIED",
  "CLOSED",
] as const

export function createLeadSchema(t: Translator) {
  return z.object({
    firstName: z.string().trim().min(1, t("firstNameRequired")),
    lastName: z.string().trim().optional(),
    email: z
      .string()
      .trim()
      .optional()
      .refine((value) => !value || z.string().email().safeParse(value).success, {
        message: t("invalidEmail"),
      }),
    phone: z.string().trim().optional(),
    status: z.enum(leadStatuses),
    companyId: z.string().min(1, t("companyRequired")),
  })
}

export type LeadInput = z.infer<ReturnType<typeof createLeadSchema>>

export const countries = ["TR", "DE"] as const

export const investmentTypes = [
  "B2B_PARTNERSHIP",
  "DISTRIBUTORSHIP",
  "COMPANY_ACQUISITION",
  "REAL_ESTATE",
] as const

export const riskLevels = ["LOW", "MEDIUM", "HIGH"] as const

export const opportunityStatuses = ["ACTIVE", "MATCHED", "CLOSED"] as const

export function createInvestmentOpportunitySchema(t: Translator) {
  return z.object({
    title: z.string().trim().min(1, t("titleRequired")),
    type: z.enum(investmentTypes),
    country: z.enum(countries),
    sector: z.string().trim().min(1, t("sectorRequired")),
    price: z.coerce.number().positive(t("pricePositive")),
    estimatedReturnPct: z.coerce.number().min(0, t("returnNonNegative")),
    riskLevel: z.enum(riskLevels),
    location: z.string().trim().min(1, t("locationRequired")),
    status: z.enum(opportunityStatuses),
    companyId: z.preprocess(
      (value) =>
        value === null || value === "" || value === "none" ? undefined : value,
      z.string().optional()
    ),
  })
}

export type InvestmentOpportunityInput = z.infer<
  ReturnType<typeof createInvestmentOpportunitySchema>
>

export function createCompanyNeedSchema(t: Translator) {
  return z
    .object({
      title: z.string().trim().min(1, t("titleRequired")),
      targetCountry: z.enum(countries),
      sector: z.string().trim().min(1, t("sectorRequired")),
      budgetMin: z.coerce.number().min(0, t("minBudgetNonNegative")),
      budgetMax: z.coerce.number().min(0, t("maxBudgetNonNegative")),
      details: z.string().trim().optional(),
      companyId: z.string().min(1, t("companyRequired")),
    })
    .refine((data) => data.budgetMax >= data.budgetMin, {
      message: t("maxBudgetTooLow"),
      path: ["budgetMax"],
    })
}

export type CompanyNeedInput = z.infer<ReturnType<typeof createCompanyNeedSchema>>

export const communicationTypes = ["EMAIL", "WHATSAPP", "LINKEDIN"] as const

export const sentiments = ["POSITIVE", "NEUTRAL", "NEGATIVE"] as const

export const replyLanguages = ["tr", "de", "en"] as const

export function createCommunicationSchema(t: Translator) {
  return z.object({
    leadId: z.string().min(1, t("leadRequired")),
    type: z.enum(communicationTypes),
    content: z.string().trim().min(1, t("messageContentRequired")),
  })
}

export type CommunicationInput = z.infer<ReturnType<typeof createCommunicationSchema>>
