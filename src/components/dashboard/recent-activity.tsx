import Link from "next/link"
import { Sparkles, UserPlus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type ActivityItem = {
  id: string
  type: "lead" | "analysis"
  leadId: string
  leadName: string
  companyName: string
  detail: string
  date: Date
}

export function RecentActivity({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Henüz aktivite yok.
      </p>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tür</TableHead>
          <TableHead>Lead</TableHead>
          <TableHead>Detay</TableHead>
          <TableHead className="text-right">Tarih</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={`${item.type}-${item.id}`}>
            <TableCell>
              <Badge variant="secondary" className="gap-1">
                {item.type === "lead" ? (
                  <UserPlus className="size-3" />
                ) : (
                  <Sparkles className="size-3" />
                )}
                {item.type === "lead" ? "Yeni Lead" : "AI Analizi"}
              </Badge>
            </TableCell>
            <TableCell>
              <Link
                href={`/dashboard/leads/${item.leadId}/edit`}
                className="font-medium hover:underline"
              >
                {item.leadName}
              </Link>
              <div className="text-xs text-muted-foreground">
                {item.companyName}
              </div>
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {item.detail}
            </TableCell>
            <TableCell className="text-right text-sm text-muted-foreground tabular-nums">
              {item.date.toLocaleString("tr-TR", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
