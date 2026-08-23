"use client"

import { useState } from "react"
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
  onCopy,
}: {
  label: string
  text: string
  copyKey: string
  copiedKey: string | null
  onCopy: (key: string, text: string) => void
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <Button variant="ghost" size="icon-xs" onClick={() => onCopy(copyKey, text)}>
          {copiedKey === copyKey ? <Check /> : <Copy />}
          <span className="sr-only">Kopyala: {label}</span>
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
        throw new Error(data.error ?? "Rapor oluşturulamadı.")
      }

      setReport(data.report)
      setGeneratedAt(new Date(data.report.createdAt))
      toast.success("AI Finansal Analiz Raporu oluşturuldu")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Rapor oluşturulamadı.")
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
      toast.error("Panoya kopyalanamadı.")
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3">
          <div>
            <CardTitle>AI Finansal Analiz Raporu</CardTitle>
            <CardDescription>
              Bölgesel avantajlar, ROI değerlendirmesi ve 3 dilde yatırımcı sunum özeti.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {report && (
              <Button variant="outline" onClick={() => window.print()}>
                <FileDown />
                PDF olarak indir
              </Button>
            )}
            <Button onClick={generateReport} disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
              AI Finansal Analiz Raporu Oluştur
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
                  Oluşturulma: {generatedAt.toLocaleString("tr-TR")}
                </p>
              )}
            </div>

            <ReportSection
              label="Bölgesel Avantajlar"
              text={report.regionalAdvantages}
              copyKey="regional"
              copiedKey={copiedKey}
              onCopy={copyText}
            />

            <ReportSection
              label="Amortisman / ROI Değerlendirmesi"
              text={report.roiAssessment}
              copyKey="roi"
              copiedKey={copiedKey}
              onCopy={copyText}
            />

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">
                Yatırımcı Sunumu İçin Özet Metin
              </span>
              <Tabs defaultValue="tr">
                <TabsList>
                  <TabsTrigger value="tr">Türkçe</TabsTrigger>
                  <TabsTrigger value="de">Deutsch</TabsTrigger>
                  <TabsTrigger value="en">English</TabsTrigger>
                </TabsList>
                <TabsContent value="tr">
                  <ReportSection
                    label="Türkçe Özet"
                    text={report.summary.tr}
                    copyKey="summary-tr"
                    copiedKey={copiedKey}
                    onCopy={copyText}
                  />
                </TabsContent>
                <TabsContent value="de">
                  <ReportSection
                    label="Deutsche Zusammenfassung"
                    text={report.summary.de}
                    copyKey="summary-de"
                    copiedKey={copiedKey}
                    onCopy={copyText}
                  />
                </TabsContent>
                <TabsContent value="en">
                  <ReportSection
                    label="English Summary"
                    text={report.summary.en}
                    copyKey="summary-en"
                    copiedKey={copiedKey}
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
