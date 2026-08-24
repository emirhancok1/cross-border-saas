"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { useLocale, useTranslations } from "next-intl"
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  Lightbulb,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquareWarning,
  Phone,
  Send,
  Sparkles,
  Tag,
  Users,
  MapPin,
  FileText,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CircularScoreMeter } from "@/components/dashboard/circular-score-meter"
import { LabeledSelect } from "@/components/dashboard/labeled-select"
import { toIntlLocale } from "@/i18n/date-format"
import { isLocale } from "@/i18n/locales"
import { cn } from "@/lib/utils"
import { createCommunication } from "@/lib/actions/communications"
import {
  communicationTypes,
  leadStatuses,
  replyLanguages,
} from "@/lib/validations"

type CommunicationType = (typeof communicationTypes)[number]
type ReplyLanguage = (typeof replyLanguages)[number]
type LeadStatus = (typeof leadStatuses)[number]
type Country = "TR" | "DE"

export type InboxMessage = {
  id: string
  type: CommunicationType
  direction: "INBOUND" | "OUTBOUND"
  content: string
  sentiment: "POSITIVE" | "NEUTRAL" | "NEGATIVE"
  createdAt: Date
}

export type InboxLeadAiAnalysis = {
  score: number
  summary: string
  recommendedAction: string
  outreachMessageTr: string
  outreachMessageDe: string
  outreachMessageEn: string
  createdAt: Date
}

export type InboxLead = {
  id: string
  firstName: string
  lastName: string | null
  email: string | null
  phone: string | null
  status: LeadStatus
  company: {
    name: string
    industry: string | null
    country: Country | null
    employeeRange: string | null
  }
  communications: InboxMessage[]
  aiAnalyses: InboxLeadAiAnalysis[]
}

const typeIcons: Record<CommunicationType, typeof Mail> = {
  EMAIL: Mail,
  WHATSAPP: MessageCircle,
  LINKEDIN: Briefcase,
}

const typeBadgeClass: Record<CommunicationType, string> = {
  EMAIL: "bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/20",
  WHATSAPP: "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/20",
  LINKEDIN: "bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20",
}

const statusChipClass: Record<LeadStatus, string> = {
  NEW: "bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-500/20",
  RESEARCHING: "bg-amber-500/10 text-amber-300 ring-1 ring-amber-500/20",
  CONTACTED: "bg-indigo-500/10 text-indigo-300 ring-1 ring-indigo-500/20",
  QUALIFIED: "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/20",
  CLOSED: "bg-white/5 text-muted-foreground ring-1 ring-white/10",
}

const countryFlags: Record<Country, string> = { TR: "🇹🇷", DE: "🇩🇪" }

const filterValues: ("ALL" | CommunicationType)[] = ["ALL", "EMAIL", "WHATSAPP", "LINKEDIN"]

const summaryLanguages: { key: "tr" | "de" | "en"; label: string }[] = [
  { key: "tr", label: "TR" },
  { key: "de", label: "DE" },
  { key: "en", label: "EN" },
]

type QuickActionKey = "quote-de" | "meeting" | "objection"

type QuickAction = {
  key: QuickActionKey
  label: string
  icon: typeof FileText
  instruction: string
  forceLanguage?: ReplyLanguage
}

function sentimentDotClass(sentiment: InboxMessage["sentiment"]) {
  if (sentiment === "POSITIVE") return "bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.8)]"
  if (sentiment === "NEGATIVE") return "bg-rose-400 shadow-[0_0_6px_rgba(244,63,94,0.8)]"
  return "bg-slate-500"
}

function sentimentBadgeClass(sentiment: InboxMessage["sentiment"]) {
  if (sentiment === "POSITIVE") return "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/20"
  if (sentiment === "NEGATIVE") return "bg-rose-500/10 text-rose-300 ring-1 ring-rose-500/20"
  return "bg-white/5 text-muted-foreground ring-1 ring-white/10"
}

function initials(firstName: string, lastName: string | null) {
  const first = firstName.trim().charAt(0) ?? ""
  const last = (lastName ?? "").trim().charAt(0) ?? ""
  return (first + last).toUpperCase() || "?"
}

function whatsappHref(phone: string) {
  return `https://wa.me/${phone.replace(/[^\d]/g, "")}`
}

type IncomingAnalysis = {
  messageId: string
  sentiment: InboxMessage["sentiment"]
  summary: string
  suggestedNextAction: string
}

export function InboxView({ leads }: { leads: InboxLead[] }) {
  const t = useTranslations("Inbox")
  const tCommon = useTranslations("Common")
  const localeValue = useLocale()
  const intlLocale = toIntlLocale(isLocale(localeValue) ? localeValue : "tr")

  function shortDate(date: Date) {
    return date.toLocaleDateString(intlLocale, { day: "2-digit", month: "2-digit" })
  }

  function fullDateTime(date: Date) {
    return date.toLocaleString(intlLocale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const filterTabs = filterValues.map((value) => ({
    value,
    label: value === "ALL" ? t("filterAll") : tCommon(`communicationType.${value}`),
  }))

  const quickActions: QuickAction[] = useMemo(
    () => [
      {
        key: "quote-de",
        label: t("quickActions.quoteDe"),
        icon: FileText,
        instruction:
          "Write this as a formal price quote / commercial offer draft based on the conversation so far. If exact pricing hasn't been discussed yet, include a clear placeholder for it.",
        forceLanguage: "de",
      },
      {
        key: "meeting",
        label: t("quickActions.meeting"),
        icon: Calendar,
        instruction:
          "Propose a follow-up meeting or call with the customer and ask for their availability.",
      },
      {
        key: "objection",
        label: t("quickActions.objection"),
        icon: MessageSquareWarning,
        instruction:
          "Identify the customer's most recent objection, hesitation, or concern in the conversation and address it convincingly and reassuringly.",
      },
    ],
    [t]
  )

  const [localLeads, setLocalLeads] = useState(leads)
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(
    leads[0]?.id ?? null
  )
  const [filter, setFilter] = useState<"ALL" | CommunicationType>("ALL")
  const [content, setContent] = useState("")
  const [sendType, setSendType] = useState<CommunicationType>("EMAIL")
  const [language, setLanguage] = useState<ReplyLanguage>("tr")
  const [isSending, startSending] = useTransition()
  const [isDrafting, setIsDrafting] = useState(false)
  const [analyzingMessageId, setAnalyzingMessageId] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<IncomingAnalysis | null>(null)
  const [activeQuickAction, setActiveQuickAction] = useState<QuickActionKey | null>(null)

  const aiBusy = isDrafting || analyzingMessageId !== null || activeQuickAction !== null

  const conversations = useMemo(() => {
    return localLeads
      .filter((lead) => lead.communications.length > 0)
      .filter((lead) =>
        filter === "ALL"
          ? true
          : lead.communications.some((message) => message.type === filter)
      )
      .map((lead) => {
        const relevant =
          filter === "ALL"
            ? lead.communications
            : lead.communications.filter((message) => message.type === filter)
        const last = relevant[relevant.length - 1]
        return { lead, last }
      })
      .sort((a, b) => b.last.createdAt.getTime() - a.last.createdAt.getTime())
  }, [localLeads, filter])

  const selectedLead = localLeads.find((lead) => lead.id === selectedLeadId) ?? null
  const selectedMessages = selectedLead?.communications ?? []
  const latestAnalysis = selectedLead?.aiAnalyses[0] ?? null

  function handleSelect(leadId: string) {
    setSelectedLeadId(leadId)
    setContent("")
    setAnalysis(null)
  }

  function handleSend() {
    if (!selectedLead || !content.trim()) return

    startSending(async () => {
      const result = await createCommunication({
        leadId: selectedLead.id,
        type: sendType,
        content: content.trim(),
      })

      if (result.error || !result.communication) {
        toast.error(result.error ?? t("toasts.messageSendFailed"))
        return
      }

      const newMessage: InboxMessage = {
        id: result.communication.id,
        type: result.communication.type as CommunicationType,
        direction: "OUTBOUND",
        content: result.communication.content,
        sentiment: result.communication.sentiment as InboxMessage["sentiment"],
        createdAt: new Date(result.communication.createdAt),
      }

      setLocalLeads((current) =>
        current.map((lead) =>
          lead.id === selectedLead.id
            ? { ...lead, communications: [...lead.communications, newMessage] }
            : lead
        )
      )
      setContent("")
      toast.success(t("toasts.messageSent"))
    })
  }

  async function requestDraft(body: Record<string, unknown>, successMessage: string) {
    try {
      const response = await fetch("/api/ai/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? t("toasts.draftFailed"))
      }

      setContent(data.draft)
      toast.success(successMessage)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("toasts.draftFailed"))
    }
  }

  async function handleGenerateDraft() {
    if (!selectedLead) return
    setIsDrafting(true)
    await requestDraft(
      { leadId: selectedLead.id, language },
      t("toasts.draftGenerated")
    )
    setIsDrafting(false)
  }

  async function handleQuickAction(action: QuickAction) {
    if (!selectedLead) return
    setActiveQuickAction(action.key)
    await requestDraft(
      {
        leadId: selectedLead.id,
        language: action.forceLanguage ?? language,
        instruction: action.instruction,
      },
      t("toasts.quickActionGenerated")
    )
    setActiveQuickAction(null)
  }

  async function handleAnalyzeIncoming(message: InboxMessage) {
    if (!selectedLead) return
    setAnalyzingMessageId(message.id)
    try {
      const response = await fetch("/api/ai/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: selectedLead.id, communicationId: message.id }),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error ?? t("toasts.analysisFailed"))
      }

      setLocalLeads((current) =>
        current.map((lead) =>
          lead.id !== selectedLead.id
            ? lead
            : {
                ...lead,
                communications: lead.communications.map((communication) =>
                  communication.id === message.id
                    ? { ...communication, sentiment: data.sentiment }
                    : communication
                ),
              }
        )
      )
      setAnalysis({
        messageId: message.id,
        sentiment: data.sentiment,
        summary: data.summary,
        suggestedNextAction: data.suggestedNextAction,
      })
      setContent(data.suggestedReply)
      toast.success(t("toasts.analysisComplete"))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("toasts.analysisFailed"))
    } finally {
      setAnalyzingMessageId(null)
    }
  }

  return (
    <div className="glass-panel flex h-[calc(100vh-11rem)] min-h-[560px] overflow-hidden rounded-xl ring-1 ring-white/10">
      {/* Left: conversation list */}
      <div className="flex w-72 shrink-0 flex-col border-r border-white/10">
        <div className="flex flex-wrap gap-1 border-b border-white/10 p-2">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-colors",
                filter === tab.value
                  ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-[0_0_10px_rgba(129,92,246,0.4)]"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <ScrollArea className="flex-1">
          {conversations.length === 0 ? (
            <p className="p-4 text-center text-sm text-muted-foreground">
              {t("emptyConversations")}
            </p>
          ) : (
            <div className="flex flex-col">
              {conversations.map(({ lead, last }) => {
                const TypeIcon = typeIcons[last.type]
                const isUnread = last.direction === "INBOUND"
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => handleSelect(lead.id)}
                    className={cn(
                      "flex flex-col gap-1.5 border-b border-white/5 px-3 py-2.5 text-left transition-colors hover:bg-white/5",
                      selectedLeadId === lead.id && "bg-violet-500/10"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate text-sm",
                          isUnread ? "font-semibold text-foreground" : "font-medium text-foreground/90"
                        )}
                      >
                        {lead.firstName} {lead.lastName ?? ""}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {shortDate(last.createdAt)}
                      </span>
                    </div>
                    <span className="truncate text-xs text-muted-foreground">
                      {lead.company.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium",
                          typeBadgeClass[last.type]
                        )}
                      >
                        <TypeIcon className="size-2.5" />
                        {tCommon(`communicationType.${last.type}`)}
                      </span>
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          sentimentDotClass(last.sentiment)
                        )}
                        title={tCommon(`sentiment.${last.sentiment}`)}
                      />
                      <p className="truncate text-xs text-muted-foreground">
                        {last.direction === "OUTBOUND" ? t("sentPrefix") : ""}
                        {last.content}
                      </p>
                      {isUnread && (
                        <span className="ml-auto flex size-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 text-[9px] font-semibold text-white shadow-[0_0_6px_rgba(168,85,247,0.6)]">
                          1
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Center: chat panel */}
      <div className="flex min-w-0 flex-1 flex-col">
        {selectedLead ? (
          <>
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-xs font-semibold text-white shadow-[0_0_10px_rgba(129,92,246,0.5)]">
                {initials(selectedLead.firstName, selectedLead.lastName)}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">
                  {selectedLead.firstName} {selectedLead.lastName ?? ""}
                </h2>
                <p className="truncate text-xs text-muted-foreground">
                  {selectedLead.company.name}
                </p>
              </div>
            </div>

            <ScrollArea className="flex-1">
              <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 p-4">
                {selectedMessages.map((message) => {
                  const TypeIcon = typeIcons[message.type]
                  const isOutbound = message.direction === "OUTBOUND"
                  return (
                    <div
                      key={message.id}
                      className={cn(
                        "flex flex-col gap-1",
                        isOutbound ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[70%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap",
                          isOutbound
                            ? "rounded-br-md bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-[0_0_14px_rgba(99,102,241,0.35)]"
                            : "rounded-bl-md border border-white/10 bg-slate-900/70 text-foreground"
                        )}
                      >
                        {message.content}
                      </div>
                      <div className="flex items-center gap-1.5 px-1 text-xs text-muted-foreground">
                        <TypeIcon className="size-3" />
                        <span
                          className={cn(
                            "size-1.5 rounded-full",
                            sentimentDotClass(message.sentiment)
                          )}
                          title={tCommon(`sentiment.${message.sentiment}`)}
                        />
                        <span>{fullDateTime(message.createdAt)}</span>
                        {!isOutbound && (
                          <button
                            type="button"
                            onClick={() => handleAnalyzeIncoming(message)}
                            disabled={aiBusy}
                            className="ai-glow-ring ml-1 flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-500/10 to-blue-500/10 px-2 py-0.5 text-violet-300 transition-shadow hover:shadow-[0_0_18px_rgba(168,85,247,0.4)] disabled:opacity-50"
                          >
                            {analyzingMessageId === message.id ? (
                              <Loader2 className="size-3 animate-spin" />
                            ) : (
                              <Sparkles className="size-3" />
                            )}
                            {t("analyzeButton")}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>

            {analysis && selectedMessages.some((message) => message.id === analysis.messageId) && (
              <div className="mx-4 mb-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-px shadow-[0_0_20px_rgba(168,85,247,0.25)]">
                <div className="flex flex-col gap-2 rounded-[11px] bg-slate-950/90 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex size-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-pink-500 text-white shadow-[0_0_10px_rgba(168,85,247,0.6)]">
                        <Sparkles className="size-3.5" />
                      </span>
                      <span className="text-sm font-semibold">{t("aiInsightsTitle")}</span>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-medium",
                        sentimentBadgeClass(analysis.sentiment)
                      )}
                    >
                      {tCommon(`sentiment.${analysis.sentiment}`)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{analysis.summary}</p>
                  <div className="flex items-start gap-2 rounded-lg bg-white/5 px-2.5 py-2 text-sm">
                    <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-amber-400" />
                    <span className="font-medium">{analysis.suggestedNextAction}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 border-t border-white/10 p-3">
              <div className="flex flex-wrap gap-1.5">
                {quickActions.map((action) => {
                  const ActionIcon = action.icon
                  const isLoading = activeQuickAction === action.key
                  return (
                    <button
                      key={action.key}
                      type="button"
                      onClick={() => handleQuickAction(action)}
                      disabled={aiBusy}
                      className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-all hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-300 hover:shadow-[0_0_14px_rgba(168,85,247,0.3)] disabled:opacity-50"
                    >
                      {isLoading ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <ActionIcon className="size-3" />
                      )}
                      {action.label}
                    </button>
                  )
                })}
              </div>
              <Textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder={t("composerPlaceholder")}
                className="min-h-20 bg-slate-900/50"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <LabeledSelect
                    id="send-type"
                    name="sendType"
                    value={sendType}
                    placeholder={t("channelPlaceholder")}
                    className="w-28"
                    options={communicationTypes.map((type) => ({
                      value: type,
                      label: tCommon(`communicationType.${type}`),
                    }))}
                    onValueChange={(value) => {
                      if (value) setSendType(value as CommunicationType)
                    }}
                  />
                  <LabeledSelect
                    id="reply-language"
                    name="replyLanguage"
                    value={language}
                    placeholder={t("languagePlaceholder")}
                    className="w-24"
                    options={replyLanguages.map((lang) => ({
                      value: lang,
                      label: tCommon(`replyLanguage.${lang}`),
                    }))}
                    onValueChange={(value) => {
                      if (value) setLanguage(value as ReplyLanguage)
                    }}
                  />
                  <Button
                    size="sm"
                    onClick={handleGenerateDraft}
                    disabled={aiBusy}
                    className="ai-gradient-btn border-0"
                  >
                    {isDrafting ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      <Sparkles />
                    )}
                    {t("generateDraftButton")}
                  </Button>
                </div>
                <Button onClick={handleSend} disabled={isSending || !content.trim()}>
                  {isSending ? <Loader2 className="animate-spin" /> : <Send />}
                  {t("sendButton")}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
            {t("emptySelection")}
          </div>
        )}
      </div>

      {/* Right: AI intelligence & lead profile panel */}
      {selectedLead && (
        <div className="hidden w-80 shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-black/20 xl:flex">
          <div className="flex flex-col gap-4 p-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
              <CircularScoreMeter
                score={latestAnalysis?.score ?? 0}
                size={72}
                strokeWidth={7}
                label={t("profile.b2bScore")}
              />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-sm font-semibold">
                  {selectedLead.firstName} {selectedLead.lastName ?? ""}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {selectedLead.company.name}
                </span>
                {selectedLead.company.country && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    {countryFlags[selectedLead.company.country]}{" "}
                    {tCommon(`country.${selectedLead.company.country}`)}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex flex-col gap-0.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Users className="size-3" /> {t("profile.employeeRange")}
                </span>
                <span className="font-medium">
                  {selectedLead.company.employeeRange ?? "—"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 rounded-lg border border-white/10 bg-white/5 p-2.5">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Building2 className="size-3" /> {t("profile.industry")}
                </span>
                <span className="truncate font-medium">
                  {selectedLead.company.industry ?? "—"}
                </span>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-2.5">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="size-3" /> {t("profile.country")}
                </span>
                <span className="font-medium">
                  {selectedLead.company.country
                    ? `${countryFlags[selectedLead.company.country]} ${tCommon(`country.${selectedLead.company.country}`)}`
                    : "—"}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-px">
              <div className="flex flex-col gap-2 rounded-[11px] bg-slate-950/90 p-3">
                <span className="flex items-center gap-1.5 text-xs font-semibold">
                  <Sparkles className="size-3.5 text-violet-400" /> {t("profile.aiEvaluation")}
                </span>
                {latestAnalysis ? (
                  <>
                    <p className="text-xs text-muted-foreground">{latestAnalysis.summary}</p>
                    <div className="flex items-start gap-1.5 rounded-md bg-white/5 px-2 py-1.5 text-xs">
                      <Lightbulb className="mt-0.5 size-3 shrink-0 text-amber-400" />
                      <span className="font-medium">{latestAnalysis.recommendedAction}</span>
                    </div>
                    <Tabs defaultValue="tr">
                      <TabsList className="h-7 bg-white/5">
                        {summaryLanguages.map((lang) => (
                          <TabsTrigger key={lang.key} value={lang.key} className="text-[11px]">
                            {lang.label}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                      {summaryLanguages.map((lang) => {
                        const text =
                          lang.key === "tr"
                            ? latestAnalysis.outreachMessageTr
                            : lang.key === "de"
                              ? latestAnalysis.outreachMessageDe
                              : latestAnalysis.outreachMessageEn
                        return (
                          <TabsContent key={lang.key} value={lang.key}>
                            <p className="rounded-md border border-white/10 bg-white/5 p-2 text-xs whitespace-pre-wrap text-muted-foreground">
                              {text}
                            </p>
                          </TabsContent>
                        )
                      })}
                    </Tabs>
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground">{t("profile.noAnalysisYet")}</p>
                )}
                <Link
                  href={`/dashboard/leads/${selectedLead.id}/edit`}
                  className="flex items-center gap-1 self-start text-xs font-medium text-violet-300 hover:underline"
                >
                  {t("profile.viewProfile")} <ExternalLink className="size-3" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-lg border border-white/10 bg-white/5 p-3">
              <span className="text-xs font-semibold text-muted-foreground">
                {t("profile.contactDetails")}
              </span>
              <div className="flex items-center gap-2 text-xs">
                <Mail className="size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate">{selectedLead.email ?? "—"}</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Phone className="size-3.5 shrink-0 text-muted-foreground" />
                <span>{selectedLead.phone ?? "—"}</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <a
                  href={selectedLead.email ? `mailto:${selectedLead.email}` : undefined}
                  aria-disabled={!selectedLead.email}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border border-cyan-500/20 bg-cyan-500/10 text-cyan-300 transition-shadow hover:shadow-[0_0_12px_rgba(34,211,238,0.4)]",
                    !selectedLead.email && "pointer-events-none opacity-30"
                  )}
                >
                  <Mail className="size-3.5" />
                </a>
                <a
                  href={selectedLead.phone ? `tel:${selectedLead.phone}` : undefined}
                  aria-disabled={!selectedLead.phone}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-300 transition-shadow hover:shadow-[0_0_12px_rgba(129,92,246,0.4)]",
                    !selectedLead.phone && "pointer-events-none opacity-30"
                  )}
                >
                  <Phone className="size-3.5" />
                </a>
                <a
                  href={selectedLead.phone ? whatsappHref(selectedLead.phone) : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!selectedLead.phone}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-300 transition-shadow hover:shadow-[0_0_12px_rgba(16,185,129,0.4)]",
                    !selectedLead.phone && "pointer-events-none opacity-30"
                  )}
                >
                  <MessageCircle className="size-3.5" />
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <Tag className="size-3.5" /> {t("profile.tags")}
              </span>
              <div className="flex flex-wrap gap-1.5">
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-medium",
                    statusChipClass[selectedLead.status]
                  )}
                >
                  {tCommon(`leadStatus.${selectedLead.status}`)}
                </span>
                {selectedLead.company.industry && (
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-white/10">
                    {selectedLead.company.industry}
                  </span>
                )}
                {selectedLead.company.country && (
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-white/10">
                    {countryFlags[selectedLead.company.country]} {selectedLead.company.country}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
