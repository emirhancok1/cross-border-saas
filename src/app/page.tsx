import Link from "next/link"
import {
  ArrowRight,
  Building2,
  Check,
  KanbanSquare,
  MessageCircle,
  Sparkles,
  Target,
} from "lucide-react"

import { CircularScoreMeter } from "@/components/dashboard/circular-score-meter"
import { DemoRequestDialog } from "@/components/landing/demo-request-dialog"
import { Footer } from "@/components/landing/footer"
import { Navbar } from "@/components/landing/navbar"
import { cn } from "@/lib/utils"

const trustedNames = [
  "Bayerische Maschinenbau GmbH",
  "Anadolu Makine Sanayi A.Ş.",
  "Rheinland Kapitalanlage GmbH",
  "İstanbul Gayrimenkul Geliştirme A.Ş.",
  "TR-DE Trade Consulting",
]

const features = [
  {
    id: "ai-lead-scoring",
    icon: Sparkles,
    title: "AI B2B Lead Scoring",
    description:
      "Potansiyel müşterileri saniyeler içinde B2B uyumluluk skoruna göre analiz edin, en yüksek dönüşüm potansiyeline sahip lead'lere odaklanın.",
  },
  {
    id: "investment-matching",
    icon: Target,
    title: "Cross-Border Investment Matching",
    description:
      "Şirket ihtiyaçlarını Türkiye ve Almanya'daki uygun yatırım ve gayrimenkul fırsatlarıyla AI destekli olarak otomatik eşleştirin.",
  },
  {
    id: "outreach",
    icon: MessageCircle,
    title: "3-Language Automated Outreach (TR/DE/EN)",
    description:
      "Türkçe, Almanca ve İngilizce dillerinde kişiselleştirilmiş ilk temas mesajları ve yanıt taslakları otomatik oluşturulsun.",
  },
]

const steps = [
  {
    number: "01",
    icon: Building2,
    title: "Şirket & İhtiyaç Kaydı",
    description:
      "Şirketinizi, hedef pazarınızı ve ihtiyacınızı (ihracat, yatırım, gayrimenkul) platforma kaydedin.",
  },
  {
    number: "02",
    icon: Sparkles,
    title: "AI Veri Analizi ve Skorlama",
    description:
      "AI, lead'lerinizi ve fırsatlarınızı analiz ederek B2B uyumluluk skoru ve önerilen aksiyonu belirler.",
  },
  {
    number: "03",
    icon: KanbanSquare,
    title: "Doğrudan İletişim & Pipeline Takibi",
    description:
      "3 dilde otomatik oluşturulan mesajlarla iletişime geçin, süreci pipeline üzerinde uçtan uca takip edin.",
  },
]

const pricingPlans = [
  {
    name: "Starter",
    tag: "İhracatçılar İçin",
    price: "₺0",
    period: "/ay",
    perks: ["B2B Lead Arama", "AI Destekli İletişim"],
    highlighted: false,
  },
  {
    name: "Growth",
    tag: "En Popüler",
    price: "₺2.490",
    period: "/ay",
    perks: [
      "B2B Lead Arama",
      "AI Destekli İletişim",
      "Gayrimenkul & Yatırım Eşleştirme",
    ],
    highlighted: true,
  },
  {
    name: "Enterprise",
    tag: "FOREM Özel Danışmanlık",
    price: "Özel",
    period: "",
    perks: ["Birebir Almanya Danışmanlığı", "Tam Platform Erişimi"],
    highlighted: false,
  },
]

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden bg-background">
      {/* Neon glow blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-1/4 size-[520px] rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute top-24 right-0 size-[460px] rounded-full bg-indigo-600/20 blur-[120px]" />
        <div className="absolute top-[420px] left-0 size-[380px] rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <Navbar />

      {/* Hero */}
      <section className="relative mx-auto flex max-w-7xl flex-col gap-16 px-6 pt-20 pb-24 lg:flex-row lg:items-center lg:gap-10 lg:pt-28">
        {/* Left: headline & CTAs */}
        <div className="flex flex-1 flex-col gap-6">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium backdrop-blur-sm">
            <span className="tracking-tight text-amber-400">★★★★★</span>
            <span className="text-muted-foreground">
              5/5 Türkiye-Almanya Cross-Border AI Platformu
            </span>
          </div>

          <h1 className="text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Türkiye ve Almanya Arasındaki B2B Ticaret ve Yatırımı{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI
            </span>{" "}
            İle{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Ölçekleyin
            </span>
          </h1>

          <p className="max-w-xl text-lg text-muted-foreground">
            AI destekli potansiyel müşteri skorlama, 3 dilli kişiselleştirilmiş
            iletişim, gayrimenkul ve yatırım eşleştirme süreçlerini tek bir
            platformdan yönetin.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="ai-gradient-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
            >
              Ücretsiz Deneyin
              <ArrowRight className="size-4" />
            </Link>
            <DemoRequestDialog triggerClassName="glass-panel inline-flex items-center gap-2 rounded-xl border border-slate-800/80 px-6 py-3 text-sm font-semibold transition-colors hover:border-violet-500/40">
              Demo Randevusu Al
            </DemoRequestDialog>
          </div>
        </div>

        {/* Right: interactive-style product card */}
        <div className="relative flex-1">
          <div className="glass-panel relative mx-auto max-w-md rounded-2xl border border-slate-800/80 p-6 shadow-2xl shadow-purple-950/40">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm font-semibold">B2B Lead Analizi</span>
              <span className="ai-glow-ring rounded-full px-2 py-0.5 text-[10px] font-medium text-violet-300">
                Canlı Önizleme
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                <div className="flex items-center gap-2.5 text-sm">
                  <span className="size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
                  <span className="text-muted-foreground">Company Profile</span>
                </div>
                <span className="text-sm font-medium">
                  🇩🇪 Almanya <span className="mx-0.5 text-muted-foreground">/</span> 🇹🇷 Türkiye
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                <div className="flex items-center gap-2.5 text-sm">
                  <Building2 className="size-4 shrink-0 text-violet-400" />
                  <span className="text-muted-foreground">Industry</span>
                </div>
                <span className="text-sm font-medium">Makine, Tekstil, Gayrimenkul</span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-violet-500/20 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 text-sm">
                  <Target className="size-4 shrink-0 text-violet-400" />
                  <span className="text-muted-foreground">AI Match Score</span>
                </div>
                <div className="flex items-center gap-2">
                  <CircularScoreMeter score={94} size={44} strokeWidth={5} label="" />
                  <span className="text-sm font-semibold text-emerald-400">
                    %94 Uyumlu
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                <div className="flex items-center gap-2.5 text-sm">
                  <MessageCircle className="size-4 shrink-0 text-violet-400" />
                  <span className="text-muted-foreground">Multi-Language Outreach</span>
                </div>
                <div className="flex gap-1">
                  {["TR", "DE", "EN"].map((lang) => (
                    <span
                      key={lang}
                      className="rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] font-medium"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <p className="mb-6 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">
          İhracatçılar ve Yatırım Danışmanları Tarafından Tercih Ediliyor
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {trustedNames.map((name) => (
            <span
              key={name}
              className="text-sm font-semibold tracking-tight text-muted-foreground/70"
            >
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-6 pb-24">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Tek Platformda{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Uçtan Uca
            </span>{" "}
            Cross-Border Büyüme
          </h2>
          <p className="mt-3 text-muted-foreground">
            Lead skorlamadan yatırım eşleştirmeye, gayrimenkul analizinden çok
            dilli iletişime kadar Türkiye-Almanya B2B sürecinizin tamamı.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.id}
              id={feature.id}
              className="scroll-mt-24 rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-violet-300 shadow-[0_0_18px_rgba(139,92,246,0.35)]">
                <feature.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="matching" className="mx-auto max-w-7xl scroll-mt-24 px-6 pb-24">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Nasıl{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Çalışır
            </span>
            ?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Üç basit adımda kayıttan pipeline takibine, uçtan uca AI destekli
            süreç.
          </p>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          {steps.flatMap((step, index) => {
            const card = (
              <div
                key={step.title}
                className="flex-1 rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-violet-300 shadow-[0_0_18px_rgba(139,92,246,0.35)]">
                    <step.icon className="size-5" />
                  </span>
                  <span className="text-xs font-semibold tracking-widest text-violet-400">
                    ADIM {step.number}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {step.description}
                </p>
              </div>
            )
            if (index === steps.length - 1) return [card]
            return [
              card,
              <ArrowRight
                key={`${step.title}-arrow`}
                className="hidden size-5 shrink-0 self-center text-violet-500/40 lg:block"
              />,
            ]
          })}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl scroll-mt-24 px-6 pb-28">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            İhtiyacınıza Uygun{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Paket
            </span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            Küçük ekiplerden kurumsal yatırım danışmanlıklarına kadar her
            ölçekte esnek fiyatlandırma.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "relative flex flex-col rounded-2xl border p-6",
                plan.highlighted
                  ? "border-violet-500/40 bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-slate-900/50 shadow-[0_0_40px_rgba(139,92,246,0.25)]"
                  : "border-slate-800 bg-slate-900/50"
              )}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-3 py-1 text-[11px] font-semibold text-white shadow-[0_0_15px_rgba(139,92,246,0.5)]">
                  {plan.tag}
                </span>
              )}
              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className="mt-1 text-sm text-violet-300">{plan.tag}</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-sm text-muted-foreground">
                    {plan.period}
                  </span>
                )}
              </div>

              <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                    <span className="text-muted-foreground">{perk}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/dashboard"
                className={cn(
                  "mt-6 flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                  plan.highlighted
                    ? "ai-gradient-btn"
                    : "border border-slate-800 hover:border-violet-500/40"
                )}
              >
                Planı Seç
              </Link>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
