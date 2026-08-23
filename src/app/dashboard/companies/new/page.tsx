import { CompanyForm } from "@/components/dashboard/company-form"
import { createCompany } from "@/lib/actions/companies"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function NewCompanyPage({
  searchParams,
}: {
  searchParams: { error?: string }
}) {
  const projects = await prisma.project.findMany({ orderBy: { name: "asc" } })

  return (
    <CompanyForm
      action={createCompany}
      projects={projects}
      error={searchParams.error}
    />
  )
}
