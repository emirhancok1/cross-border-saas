"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { errorMessage } from "@/lib/actions/form-errors"
import { prisma } from "@/lib/prisma"
import { createCompanyNeedSchema } from "@/lib/validations"

async function parseNeedForm(formData: FormData) {
  const t = await getTranslations("Validation")
  return createCompanyNeedSchema(t).safeParse({
    title: formData.get("title"),
    targetCountry: formData.get("targetCountry"),
    sector: formData.get("sector"),
    budgetMin: formData.get("budgetMin"),
    budgetMax: formData.get("budgetMax"),
    details: formData.get("details"),
    companyId: formData.get("companyId"),
  })
}

export async function createCompanyNeed(formData: FormData) {
  const parsed = await parseNeedForm(formData)

  if (!parsed.success) {
    redirect(
      `/dashboard/needs/new?error=${encodeURIComponent(errorMessage(parsed.error))}`
    )
  }

  const workspace = await prisma.workspace.findFirstOrThrow()

  await prisma.companyNeed.create({
    data: {
      title: parsed.data.title,
      targetCountry: parsed.data.targetCountry,
      sector: parsed.data.sector,
      budgetMin: parsed.data.budgetMin,
      budgetMax: parsed.data.budgetMax,
      details: parsed.data.details || null,
      workspaceId: workspace.id,
      companyId: parsed.data.companyId,
    },
  })

  revalidatePath("/dashboard/needs")
  redirect("/dashboard/needs")
}

export async function updateCompanyNeed(id: string, formData: FormData) {
  const parsed = await parseNeedForm(formData)

  if (!parsed.success) {
    redirect(
      `/dashboard/needs/${id}/edit?error=${encodeURIComponent(errorMessage(parsed.error))}`
    )
  }

  await prisma.companyNeed.update({
    where: { id },
    data: {
      title: parsed.data.title,
      targetCountry: parsed.data.targetCountry,
      sector: parsed.data.sector,
      budgetMin: parsed.data.budgetMin,
      budgetMax: parsed.data.budgetMax,
      details: parsed.data.details || null,
      companyId: parsed.data.companyId,
    },
  })

  revalidatePath("/dashboard/needs")
  redirect("/dashboard/needs")
}

export async function deleteCompanyNeed(id: string) {
  await prisma.companyNeed.delete({ where: { id } })
  revalidatePath("/dashboard/needs")
}
