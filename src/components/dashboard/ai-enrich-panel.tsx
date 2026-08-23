"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Copy, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

type AnalysisResult = {
  score: number
  summary: string
  recommendedAction: string
  outreachMessages: { tr: string; de: string; en: string }
}

type CachedAnalysis = {
  score: number
  summary: string
  recommendedAction: string
  outreachMessageTr: string
  outreachMessageDe: string
  outreachMessageEn: string
  createdAt: Date
} | null

const languages = [
  { key: "tr" as const, label: "Türkçe" },
  { key: "de" as const, label: "Deutsch" },
  { key: "en" as const, label: "English" },
]

function scoreTone(score: number) {
  if (score >= 80) {
    return "border-transparent bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]"
  }
  if (score >= 50) {
    return "border-transparent bg-amber-500 text-white shadow-[0_0_12px_rgba(245,158,11,0.5)]"
  }
  return "border-transparent bg-destructive text-white shadow-[0_0_12px_rgba(239,68,68,0.5)]"
}

function fromCached(cached: CachedAnalysis): AnalysisResult | null {
  if (!cached) return null
  return {
    score: cached.score,
    summary: cached.summary,
    recommendedAction: cached.recommendedAction,
    outreachMessages: {
      tr: cached.outreachMessageTr,
      de: cached.outreachMessageDe,
      en: cached.outreachMessageEn,
    },
  }
}

export function AiEnrichPanel({
  leadId,
  cached,
}: {
  leadId: string
  cached: CachedAnalysis
}) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(fromCached(cached))
  const [analyzedAt, setAnalyzedAt] = useState<Date | null>(cached?.createdAt ?? null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  async function runAnalysis() {
    setIsLoading(true)
    try {
      const response = await fetch("/api/ai/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? "AI analizi başarısız oldu.")
      }

      setResult(data.analysis)
      setAnalyzedAt(new Date(data.analysis.createdAt))
      toast.success(
        data.lead?.status
          ? `AI analizi tamamlandı — durum artık ${data.lead.status}`
          : "AI analizi tamamlandı"
      )
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "AI analizi başarısız oldu.")
    } finally {
      setIsLoading(false)
    }
  }

  async function copyMessage(key: string, text: string) {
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
        <div className="flex items-center justify-between gap-4">
          <div>
            <CardTitle>AI Enriched Research</CardTitle>
            <CardDescription>
              B2B uyumluluk skoru, özet analiz ve 3 dilde ilk temas mesajı
              taslağı oluşturur.
            </CardDescription>
          </div>
          <Button
            onClick={runAnalysis}
            disabled={isLoading}
            className="ai-gradient-btn border-0"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            AI ile Analiz Et &amp; Skorla
          </Button>
        </div>
      </CardHeader>
      {result && (
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Badge
              className={cn(
                "h-10 min-w-14 justify-center rounded-full px-3 text-base font-semibold",
                scoreTone(result.score)
              )}
            >
              {result.score}
            </Badge>
            <span className="text-sm font-medium">B2B Uygunluk Skoru</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">AI Özet</span>
            <p className="text-sm text-muted-foreground">{result.summary}</p>
          </div>

          <div className="rounded-lg border bg-muted/30 p-3">
            <span className="text-sm font-medium">Önerilen Aksiyon</span>
            <p className="mt-1 text-sm text-muted-foreground">
              {result.recommendedAction}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">İlk Temas Mesajı Taslakları</span>
            <Tabs defaultValue="tr">
              <TabsList>
                {languages.map((language) => (
                  <TabsTrigger key={language.key} value={language.key}>
                    {language.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {languages.map((language) => (
                <TabsContent
                  key={language.key}
                  value={language.key}
                  className="flex flex-col gap-2 rounded-lg border p-3"
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {result.outreachMessages[language.key]}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="self-end"
                    onClick={() =>
                      copyMessage(language.key, result.outreachMessages[language.key])
                    }
                  >
                    {copiedKey === language.key ? <Check /> : <Copy />}
                    {copiedKey === language.key ? "Kopyalandı" : "Kopyala"}
                  </Button>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {analyzedAt && (
            <p className="text-xs text-muted-foreground">
              Son analiz {analyzedAt.toLocaleString("tr-TR")}
            </p>
          )}
        </CardContent>
      )}
    </Card>
  )
}
