import { Building2, Globe2, Sparkles } from "lucide-react"

import { Footer } from "@/components/landing/footer"
import { Navbar } from "@/components/landing/navbar"

const values = [
  {
    icon: Globe2,
    title: "Sınır Ötesi Odak",
    description:
      "Türkiye ve Almanya arasındaki B2B ticaret ve yatırım ilişkilerini kolaylaştırmak için kuruldu.",
  },
  {
    icon: Sparkles,
    title: "AI Destekli Süreçler",
    description:
      "Lead skorlama, yatırım eşleştirme ve çok dilli iletişim gibi zaman alan işleri AI ile otomatikleştiriyoruz.",
  },
  {
    icon: Building2,
    title: "Danışmanlık Deneyimi",
    description:
      "Ekibimiz, gerçek TR-DE ihracat ve gayrimenkul yatırımı danışmanlığı deneyiminden doğdu.",
  },
]

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-1/4 size-[520px] rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute top-24 right-0 size-[460px] rounded-full bg-indigo-600/20 blur-[120px]" />
      </div>

      <Navbar />

      <section className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          FOREM{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Hakkında
          </span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          FOREM CrossBorder, Türkiye ve Almanya arasındaki B2B ticaret ve
          yatırım süreçlerini AI ile hızlandırmak için kurulmuş bir
          cross-border platformdur. Lead skorlamadan yatırım eşleştirmeye,
          gayrimenkul analizinden çok dilli iletişime kadar ihracatçıların ve
          yatırım danışmanlarının ihtiyaç duyduğu tüm araçları tek bir yerde
          topluyoruz.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-5 sm:grid-cols-3">
          {values.map((value) => (
            <div
              key={value.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 text-violet-300 shadow-[0_0_18px_rgba(139,92,246,0.35)]">
                <value.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{value.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
