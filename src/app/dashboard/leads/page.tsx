import Link from "next/link"
import { Plus } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Badge } from "@/components/ui/badge"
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
import { deleteLead } from "@/lib/actions/leads"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function LeadsPage() {
  const t = await getTranslations("Leads")
  const tCommon = await getTranslations("Common")
  const leads = await prisma.lead.findMany({
    include: { company: true },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/leads/new" />}>
          <Plus />
          {t("newButton")}
        </Button>
      </div>

      {leads.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("empty")}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.name")}</TableHead>
                <TableHead>{t("table.company")}</TableHead>
                <TableHead>{t("table.email")}</TableHead>
                <TableHead>{t("table.status")}</TableHead>
                <TableHead className="w-0" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="font-medium">
                    {lead.firstName} {lead.lastName ?? ""}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {lead.company.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {lead.email ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {tCommon(`leadStatus.${lead.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        nativeButton={false}
                        render={<Link href={`/dashboard/leads/${lead.id}/edit`} />}
                      >
                        {tCommon("edit")}
                      </Button>
                      <DeleteEntityButton
                        entityLabel={`${lead.firstName} ${lead.lastName ?? ""}`.trim()}
                        action={deleteLead.bind(null, lead.id)}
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
