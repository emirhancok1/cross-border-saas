import { Footer } from "@/components/landing/footer"
import { Navbar } from "@/components/landing/navbar"

const sections = [
  {
    title: "1. Topladığımız Veriler",
    body: "Demo talebi veya hesap oluşturma sırasında ad soyad, şirket adı, kurumsal e-posta ve telefon numarası gibi iletişim bilgilerini topluyoruz. Platform kullanımı sırasında oluşturduğunuz lead, şirket ve iletişim kayıtları da workspace'inize özel olarak saklanır.",
  },
  {
    title: "2. Verilerin Kullanımı",
    body: "Topladığımız veriler yalnızca demo randevusu planlamak, hesabınızı yönetmek ve platform içindeki AI destekli özellikleri (lead skorlama, yatırım eşleştirme, çok dilli iletişim taslakları) çalıştırmak için kullanılır.",
  },
  {
    title: "3. Veri Paylaşımı",
    body: "Verileriniz, açık rızanız olmadan üçüncü taraflarla pazarlama amacıyla paylaşılmaz. AI destekli özellikler için kullanılan dil modeli sağlayıcılarına yalnızca ilgili analiz işlemini gerçekleştirmek için gerekli veri iletilir.",
  },
  {
    title: "4. Çerezler",
    body: "Platform, oturum tercihlerinizi (ör. dil seçimi) hatırlamak için gerekli minimum çerezleri kullanır. Pazarlama veya izleme amaçlı üçüncü taraf çerezleri kullanılmaz.",
  },
  {
    title: "5. İletişim",
    body: "Gizlilikle ilgili sorularınız için merhaba@forem.ai adresinden bize ulaşabilirsiniz.",
  },
]

export default function PrivacyPage() {
  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 left-1/4 size-[420px] rounded-full bg-purple-600/15 blur-[120px]" />
      </div>

      <Navbar />

      <section className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Gizlilik{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Politikası
          </span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">Son güncelleme: 2026</p>

        <div className="mt-10 flex flex-col gap-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-semibold">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
