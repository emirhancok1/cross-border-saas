"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { errorMessage } from "@/lib/actions/form-errors"
import { prisma } from "@/lib/prisma"
import { createLeadSchema } from "@/lib/validations"
import type { LeadStatus } from "@/generated/prisma/enums"

async function parseLeadForm(formData: FormData) {
  const t = await getTranslations("Validation")
  return createLeadSchema(t).safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    status: formData.get("status"),
    companyId: formData.get("companyId"),
  })
}

export async function createLead(formData: FormData) {
  const parsed = await parseLeadForm(formData)

  if (!parsed.success) {
    redirect(`/dashboard/leads/new?error=${encodeURIComponent(errorMessage(parsed.error))}`)
  }

  await prisma.lead.create({
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      status: parsed.data.status,
      companyId: parsed.data.companyId,
    },
  })

  revalidatePath("/dashboard/leads")
  revalidatePath("/dashboard/pipeline")
  redirect("/dashboard/leads")
}

export async function updateLead(id: string, formData: FormData) {
  const parsed = await parseLeadForm(formData)

  if (!parsed.success) {
    redirect(
      `/dashboard/leads/${id}/edit?error=${encodeURIComponent(errorMessage(parsed.error))}`
    )
  }

  await prisma.lead.update({
    where: { id },
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      status: parsed.data.status,
      companyId: parsed.data.companyId,
    },
  })

  revalidatePath("/dashboard/leads")
  revalidatePath("/dashboard/pipeline")
  redirect("/dashboard/leads")
}

export async function deleteLead(id: string) {
  await prisma.lead.delete({ where: { id } })
  revalidatePath("/dashboard/leads")
  revalidatePath("/dashboard/pipeline")
}

export async function reorderLeadColumn(status: LeadStatus, orderedIds: string[]) {
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.lead.update({
        where: { id },
        data: { status, position: index },
      })
    )
  )
  revalidatePath("/dashboard/pipeline")
}
