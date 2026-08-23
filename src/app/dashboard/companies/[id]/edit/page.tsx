import { notFound } from "next/navigation"

import { CompanyForm } from "@/components/dashboard/company-form"
import { updateCompany } from "@/lib/actions/companies"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function EditCompanyPage({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { error?: string }
}) {
  const [company, projects] = await Promise.all([
    prisma.company.findUnique({ where: { id: params.id } }),
    prisma.project.findMany({ orderBy: { name: "asc" } }),
  ])

  if (!company) {
    notFound()
  }

  return (
    <CompanyForm
      action={updateCompany.bind(null, company.id)}
      projects={projects}
      company={company}
      error={searchParams.error}
    />
  )
}
