import Link from "next/link"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DeleteEntityButton } from "@/components/dashboard/delete-entity-button"
import { deleteCompany } from "@/lib/actions/companies"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    include: { project: true, _count: { select: { leads: true } } },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Companies</h1>
          <p className="text-sm text-muted-foreground">
            Companies tracked across this workspace&apos;s projects.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/companies/new" />}>
          <Plus />
          New company
        </Button>
      </div>

      {companies.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No companies yet.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Leads</TableHead>
                <TableHead className="w-0" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {companies.map((company) => (
                <TableRow key={company.id}>
                  <TableCell className="font-medium">
                    {company.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {company.domain ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {company.industry ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {company.project.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {company._count.leads}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        nativeButton={false}
                        render={
                          <Link href={`/dashboard/companies/${company.id}/edit`} />
                        }
                      >
                        Edit
                      </Button>
                      <DeleteEntityButton
                        entityLabel={company.name}
                        action={deleteCompany.bind(null, company.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  )
}
