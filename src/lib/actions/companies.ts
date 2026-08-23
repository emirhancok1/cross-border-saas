"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { errorMessage } from "@/lib/actions/form-errors"
import { prisma } from "@/lib/prisma"
import { companySchema } from "@/lib/validations"

function parseCompanyForm(formData: FormData) {
  return companySchema.safeParse({
    name: formData.get("name"),
    domain: formData.get("domain"),
    industry: formData.get("industry"),
    projectId: formData.get("projectId"),
  })
}

export async function createCompany(formData: FormData) {
  const parsed = parseCompanyForm(formData)

  if (!parsed.success) {
    redirect(`/dashboard/companies/new?error=${encodeURIComponent(errorMessage(parsed.error))}`)
  }

  await prisma.company.create({
    data: {
      name: parsed.data.name,
      domain: parsed.data.domain || null,
      industry: parsed.data.industry || null,
      projectId: parsed.data.projectId,
    },
  })

  revalidatePath("/dashboard/companies")
  redirect("/dashboard/companies")
}

export async function updateCompany(id: string, formData: FormData) {
  const parsed = parseCompanyForm(formData)

  if (!parsed.success) {
    redirect(
      `/dashboard/companies/${id}/edit?error=${encodeURIComponent(errorMessage(parsed.error))}`
    )
  }

  await prisma.company.update({
    where: { id },
    data: {
      name: parsed.data.name,
      domain: parsed.data.domain || null,
      industry: parsed.data.industry || null,
      projectId: parsed.data.projectId,
    },
  })

  revalidatePath("/dashboard/companies")
  redirect("/dashboard/companies")
}

export async function deleteCompany(id: string) {
  await prisma.company.delete({ where: { id } })
  revalidatePath("/dashboard/companies")
}
