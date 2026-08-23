import { z } from "zod"

export const companySchema = z.object({
  name: z.string().trim().min(1, "Company name is required"),
  domain: z.string().trim().optional(),
  industry: z.string().trim().optional(),
  projectId: z.string().min(1, "Project is required"),
})

export type CompanyInput = z.infer<typeof companySchema>

export const leadStatuses = [
  "NEW",
  "RESEARCHING",
  "CONTACTED",
  "QUALIFIED",
  "CLOSED",
] as const

export const leadStatusLabels: Record<(typeof leadStatuses)[number], string> = {
  NEW: "New",
  RESEARCHING: "Researching",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  CLOSED: "Closed",
}

export const leadSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || z.string().email().safeParse(value).success, {
      message: "Enter a valid email address",
    }),
  phone: z.string().trim().optional(),
  status: z.enum(leadStatuses),
  companyId: z.string().min(1, "Company is required"),
})

export type LeadInput = z.infer<typeof leadSchema>

export const countries = ["TR", "DE"] as const

export const countryLabels: Record<(typeof countries)[number], string> = {
  TR: "Türkiye",
  DE: "Almanya",
}

export const investmentTypes = [
  "B2B_PARTNERSHIP",
  "DISTRIBUTORSHIP",
  "COMPANY_ACQUISITION",
  "REAL_ESTATE",
] as const

export const investmentTypeLabels: Record<
  (typeof investmentTypes)[number],
  string
> = {
  B2B_PARTNERSHIP: "B2B Ortaklık",
  DISTRIBUTORSHIP: "Distribütörlük",
  COMPANY_ACQUISITION: "Şirket Satın Alma",
  REAL_ESTATE: "Gayrimenkul",
}

export const riskLevels = ["LOW", "MEDIUM", "HIGH"] as const

export const riskLevelLabels: Record<(typeof riskLevels)[number], string> = {
  LOW: "Düşük",
  MEDIUM: "Orta",
  HIGH: "Yüksek",
}

export const opportunityStatuses = ["ACTIVE", "MATCHED", "CLOSED"] as const

export const opportunityStatusLabels: Record<
  (typeof opportunityStatuses)[number],
  string
> = {
  ACTIVE: "Aktif",
  MATCHED: "Eşleşti",
  CLOSED: "Kapandı",
}

export const investmentOpportunitySchema = z.object({
  title: z.string().trim().min(1, "Başlık gerekli"),
  type: z.enum(investmentTypes),
  country: z.enum(countries),
  sector: z.string().trim().min(1, "Sektör gerekli"),
  price: z.coerce.number().positive("Fiyat pozitif bir sayı olmalı"),
  estimatedReturnPct: z.coerce
    .number()
    .min(0, "Tahmini getiri negatif olamaz"),
  riskLevel: z.enum(riskLevels),
  location: z.string().trim().min(1, "Lokasyon/Bölge gerekli"),
  status: z.enum(opportunityStatuses),
  companyId: z.preprocess(
    (value) =>
      value === null || value === "" || value === "none" ? undefined : value,
    z.string().optional()
  ),
})

export type InvestmentOpportunityInput = z.infer<
  typeof investmentOpportunitySchema
>

export const companyNeedSchema = z
  .object({
    title: z.string().trim().min(1, "Başlık gerekli"),
    targetCountry: z.enum(countries),
    sector: z.string().trim().min(1, "Sektör gerekli"),
    budgetMin: z.coerce.number().min(0, "Minimum bütçe negatif olamaz"),
    budgetMax: z.coerce.number().min(0, "Maksimum bütçe negatif olamaz"),
    details: z.string().trim().optional(),
    companyId: z.string().min(1, "Şirket gerekli"),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: "Maksimum bütçe, minimum bütçeden küçük olamaz",
    path: ["budgetMax"],
  })

export type CompanyNeedInput = z.infer<typeof companyNeedSchema>

export const communicationTypes = ["EMAIL", "WHATSAPP", "LINKEDIN"] as const

export const communicationTypeLabels: Record<
  (typeof communicationTypes)[number],
  string
> = {
  EMAIL: "E-posta",
  WHATSAPP: "WhatsApp",
  LINKEDIN: "LinkedIn",
}

export const sentiments = ["POSITIVE", "NEUTRAL", "NEGATIVE"] as const

export const sentimentLabels: Record<(typeof sentiments)[number], string> = {
  POSITIVE: "Olumlu",
  NEUTRAL: "Nötr",
  NEGATIVE: "Olumsuz",
}

export const replyLanguages = ["tr", "de", "en"] as const

export const replyLanguageLabels: Record<(typeof replyLanguages)[number], string> = {
  tr: "Türkçe",
  de: "Deutsch",
  en: "English",
}

export const communicationSchema = z.object({
  leadId: z.string().min(1, "Lead gerekli"),
  type: z.enum(communicationTypes),
  content: z.string().trim().min(1, "Mesaj içeriği gerekli"),
})

export type CommunicationInput = z.infer<typeof communicationSchema>
