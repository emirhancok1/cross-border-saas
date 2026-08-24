import { getTranslations } from "next-intl/server"

import { Card, CardContent } from "@/components/ui/card"

export default async function ProjectsPage() {
  const t = await getTranslations("Projects")

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      <Card>
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          {t("empty")}
        </CardContent>
      </Card>
    </div>
  )
}
