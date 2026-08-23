import { InboxView } from "@/components/dashboard/inbox-view"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

export default async function InboxPage() {
  const leads = await prisma.lead.findMany({
    include: {
      company: {
        select: { name: true, industry: true, country: true, employeeRange: true },
      },
      communications: { orderBy: { createdAt: "asc" } },
      aiAnalyses: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          score: true,
          summary: true,
          recommendedAction: true,
          outreachMessageTr: true,
          outreachMessageDe: true,
          outreachMessageEn: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-2xl font-semibold text-transparent">
          Inbox
        </h1>
        <p className="text-sm text-muted-foreground">
          Tüm lead&apos;lerle yapılan e-posta, WhatsApp ve LinkedIn yazışmaları tek yerde.
        </p>
      </div>
      <InboxView leads={leads} />
    </div>
  )
}
