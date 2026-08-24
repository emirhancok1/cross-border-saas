"use client"

import { useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Check, Copy, FileDown, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toIntlLocale } from "@/i18n/date-format"
import { isLocale } from "@/i18n/locales"

type Report = {
  regionalAdvantages: string
  roiAssessment: string
  summary: { tr: string; de: string; en: string }
}

type CachedReport = {
  regionalAdvantages: string
  roiAssessment: string
  summaryTr: string
  summaryDe: string
  summaryEn: string
  createdAt: Date
} | null

function fromCached(cached: CachedReport): Report | null {
  if (!cached) return null
  return {
    regionalAdvantages: cached.regionalAdvantages,
    roiAssessment: cached.roiAssessment,
    summary: { tr: cached.summaryTr, de: cached.summaryDe, en: cached.summaryEn },
  }
}

function ReportSection({
  label,
  text,
  copyKey,
  copiedKey,
  copySrLabel,
  onCopy,
}: {
  label: string
  text: string
  copyKey: string
  copiedKey: string | null
  copySrLabel: string
  onCopy: (key: string, text: string) => void
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <Button variant="ghost" size="icon-xs" onClick={() => onCopy(copyKey, text)}>
          {copiedKey === copyKey ? <Check /> : <Copy />}
          <span className="sr-only">{copySrLabel}</span>
        </Button>
      </div>
      <p className="text-sm whitespace-pre-wrap text-muted-foreground">{text}</p>
    </div>
  )
}

export function InvestmentReportPanel({
  investmentOpportunityId,
  title,
  cached,
}: {
  investmentOpportunityId: string
  title: string
  cached: CachedReport
}) {
  const t = useTranslations("Investments.report")
  const localeValue = useLocale()
  const intlLocale = toIntlLocale(isLocale(localeValue) ? localeValue : "tr")

  const [isLoading, setIsLoading] = useState(false)
  const [report, setReport] = useState<Report | null>(fromCached(cached))
  const [generatedAt, setGeneratedAt] = useState<Date | null>(cached?.createdAt ?? null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  async function generateReport() {
    setIsLoading(true)
    try {
      const response = await fetch("/api/ai/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ investmentOpportunityId }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? t("toastFailed"))
      }

      setReport(data.report)
      setGeneratedAt(new Date(data.report.createdAt))
      toast.success(t("toastSuccess"))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("toastFailed"))
    } finally {
      setIsLoading(false)
    }
  }

  async function copyText(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1500)
    } catch {
      toast.error(t("copyFailed"))
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div>
            <CardTitle>{t("title")}</CardTitle>
            <CardDescription>{t("subtitle")}</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {report && (
              <Button variant="outline" onClick={() => window.print()}>
                <FileDown />
                {t("downloadPdf")}
              </Button>
            )}
            <Button onClick={generateReport} disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {t("generateButton")}
            </Button>
          </div>
        </div>
      </CardHeader>
      {report && (
        <CardContent>
          <div id="printable-report" className="flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-semibold">{title}</h2>
              {generatedAt && (
                <p className="text-xs text-muted-foreground">
                  {t("generatedAt", { date: generatedAt.toLocaleString(intlLocale) })}
                </p>
              )}
            </div>

            <ReportSection
              label={t("regionalAdvantages")}
              text={report.regionalAdvantages}
              copyKey="regional"
              copiedKey={copiedKey}
              copySrLabel={t("copySrLabel", { label: t("regionalAdvantages") })}
              onCopy={copyText}
            />

            <ReportSection
              label={t("roiAssessment")}
              text={report.roiAssessment}
              copyKey="roi"
              copiedKey={copiedKey}
              copySrLabel={t("copySrLabel", { label: t("roiAssessment") })}
              onCopy={copyText}
            />

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                {t("investorSummaryTitle")}
              </span>
              <Tabs defaultValue="tr">
                <TabsList>
                  <TabsTrigger value="tr">Türkçe</TabsTrigger>
                  <TabsTrigger value="de">Deutsch</TabsTrigger>
                  <TabsTrigger value="en">English</TabsTrigger>
                </TabsList>
                <TabsContent value="tr">
                  <ReportSection
                    label={t("summaryTr")}
                    text={report.summary.tr}
                    copyKey="summary-tr"
                    copiedKey={copiedKey}
                    copySrLabel={t("copySrLabel", { label: t("summaryTr") })}
                    onCopy={copyText}
                  />
                </TabsContent>
                <TabsContent value="de">
                  <ReportSection
                    label={t("summaryDe")}
                    text={report.summary.de}
                    copyKey="summary-de"
                    copiedKey={copiedKey}
                    copySrLabel={t("copySrLabel", { label: t("summaryDe") })}
                    onCopy={copyText}
                  />
                </TabsContent>
                <TabsContent value="en">
                  <ReportSection
                    label={t("summaryEn")}
                    text={report.summary.en}
                    copyKey="summary-en"
                    copiedKey={copiedKey}
                    copySrLabel={t("copySrLabel", { label: t("summaryEn") })}
                    onCopy={copyText}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
