"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { errorMessage } from "@/lib/actions/form-errors"
import { prisma } from "@/lib/prisma"
import { createInvestmentOpportunitySchema } from "@/lib/validations"

async function parseInvestmentForm(formData: FormData) {
  const t = await getTranslations("Validation")
  return createInvestmentOpportunitySchema(t).safeParse({
    title: formData.get("title"),
    type: formData.get("type"),
    country: formData.get("country"),
    sector: formData.get("sector"),
    price: formData.get("price"),
    estimatedReturnPct: formData.get("estimatedReturnPct"),
    riskLevel: formData.get("riskLevel"),
    location: formData.get("location"),
    status: formData.get("status"),
    companyId: formData.get("companyId"),
  })
}

export async function createInvestmentOpportunity(formData: FormData) {
  const parsed = await parseInvestmentForm(formData)

  if (!parsed.success) {
    redirect(
      `/dashboard/investments/new?error=${encodeURIComponent(errorMessage(parsed.error))}`
    )
  }

  const workspace = await prisma.workspace.findFirstOrThrow()

  await prisma.investmentOpportunity.create({
    data: {
      title: parsed.data.title,
      type: parsed.data.type,
      country: parsed.data.country,
      sector: parsed.data.sector,
      price: parsed.data.price,
      estimatedReturnPct: parsed.data.estimatedReturnPct,
      riskLevel: parsed.data.riskLevel,
      location: parsed.data.location,
      status: parsed.data.status,
      workspaceId: workspace.id,
      companyId: parsed.data.companyId || null,
    },
  })

  revalidatePath("/dashboard/investments")
  redirect("/dashboard/investments")
}

export async function updateInvestmentOpportunity(
  id: string,
  formData: FormData
) {
  const parsed = await parseInvestmentForm(formData)

  if (!parsed.success) {
    redirect(
      `/dashboard/investments/${id}/edit?error=${encodeURIComponent(errorMessage(parsed.error))}`
    )
  }

  await prisma.investmentOpportunity.update({
    where: { id },
    data: {
      title: parsed.data.title,
      type: parsed.data.type,
      country: parsed.data.country,
      sector: parsed.data.sector,
      price: parsed.data.price,
      estimatedReturnPct: parsed.data.estimatedReturnPct,
      riskLevel: parsed.data.riskLevel,
      location: parsed.data.location,
      status: parsed.data.status,
      companyId: parsed.data.companyId || null,
    },
  })

  revalidatePath("/dashboard/investments")
  redirect("/dashboard/investments")
}

export async function deleteInvestmentOpportunity(id: string) {
  await prisma.investmentOpportunity.delete({ where: { id } })
  revalidatePath("/dashboard/investments")
}
