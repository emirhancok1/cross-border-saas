#!/usr/bin/env node
// Prints a Vercel + Supabase go-live checklist to the console. Runs a handful
// of automated checks against the repo, then lists the manual steps that
// can't be verified by static inspection (dashboard env vars, prod migrations).
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")

function readJSON(path) {
  return JSON.parse(readFileSync(path, "utf8"))
}

function findRouteFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true })
  return entries.flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return findRouteFiles(full)
    return entry.name === "route.ts" ? [full] : []
  })
}

const checks = []

function check(label, fn) {
  try {
    const result = fn()
    checks.push({ label, passed: !!result, detail: typeof result === "string" ? result : "" })
  } catch (error) {
    checks.push({ label, passed: false, detail: error instanceof Error ? error.message : String(error) })
  }
}

check(".env.example mevcut ve DATABASE_URL / ANTHROPIC_API_KEY değişkenlerini listeliyor", () => {
  const path = join(root, ".env.example")
  if (!existsSync(path)) return false
  const content = readFileSync(path, "utf8")
  return ["DATABASE_URL", "ANTHROPIC_API_KEY"].every((key) => content.includes(key))
})

check("package.json 'build' komutu 'prisma generate' içeriyor", () => {
  const pkg = readJSON(join(root, "package.json"))
  return typeof pkg.scripts?.build === "string" && pkg.scripts.build.includes("prisma generate")
})

check("'postinstall' script 'prisma generate' çalıştırıyor (Vercel node_modules cache güvenliği)", () => {
  const pkg = readJSON(join(root, "package.json"))
  return typeof pkg.scripts?.postinstall === "string" && pkg.scripts.postinstall.includes("prisma generate")
})

check(".gitignore, .env ve üretilen Prisma client'ı (src/generated/prisma) dışlıyor", () => {
  const content = readFileSync(join(root, ".gitignore"), "utf8")
  return content.includes(".env") && content.includes("src/generated/prisma")
})

check("Prisma generator, driver adapter uyumlu 'prisma-client' provider'ını kullanıyor", () => {
  const content = readFileSync(join(root, "prisma/schema.prisma"), "utf8")
  return /generator\s+client\s*{[^}]*provider\s*=\s*"prisma-client"/.test(content)
})

check("Tüm /api/ai/* route'ları 'nodejs' runtime deklare ediyor (Anthropic SDK + Prisma Edge'de çalışmaz)", () => {
  const apiDir = join(root, "src/app/api")
  if (!existsSync(apiDir)) return false
  const routes = findRouteFiles(apiDir)
  if (routes.length === 0) return false
  return routes.every((file) => readFileSync(file, "utf8").includes('export const runtime = "nodejs"'))
})

check("prisma/migrations dizininde en az bir migration var", () => {
  const migrationsDir = join(root, "prisma/migrations")
  if (!existsSync(migrationsDir)) return false
  return readdirSync(migrationsDir, { withFileTypes: true }).some((entry) => entry.isDirectory())
})

const failed = checks.filter((c) => !c.passed)

console.log("")
console.log("=".repeat(70))
console.log("  CANLIYA ALMA KONTROL LİSTESİ — Vercel + Supabase")
console.log("=".repeat(70))
console.log("")
console.log("Otomatik Kontroller")
console.log("-".repeat(70))
for (const c of checks) {
  console.log(`  ${c.passed ? "✓" : "✗"} ${c.label}`)
  if (!c.passed && c.detail) console.log(`      ↳ ${c.detail}`)
}

console.log("")
console.log("Manuel Adımlar (Vercel / Supabase panelinde yapılmalı)")
console.log("-".repeat(70))
const manualSteps = [
  "Vercel proje ayarlarına DATABASE_URL ve ANTHROPIC_API_KEY değişkenlerini ekle (Production + Preview ortamları için ayrı ayrı gir).",
  "DATABASE_URL için Supabase'in 'Transaction pooler' (pgbouncer, port 6543) bağlantı dizesini kullan — Vercel'in serverless fonksiyonları eşzamanlı doğrudan bağlantıda Postgres bağlantı limitini hızla tüketir.",
  "Auth henüz uygulamaya bağlanmadı; NEXTAUTH_SECRET şimdilik boş bırakılabilir, ileride auth eklenirse doldurulmalı.",
  "Production veritabanına karşı 'npx prisma migrate deploy' komutunu çalıştır — Vercel build adımı migration uygulamaz, bunu ayrıca yapman gerekir.",
  "Seed verisini (prisma/seed.ts) yalnızca demo/staging ortamında çalıştır, gerçek production verisine karıştırma.",
  "Vercel projesinde Node.js sürümünün Prisma 7 ile uyumlu olduğunu doğrula (Project Settings → Node.js Version, 18.18+ önerilir).",
  "İlk deploy sonrası canlıda gez: /dashboard, /dashboard/inbox ve en az bir AI özelliğini (ör. Lead AI Analizi) gerçek ANTHROPIC_API_KEY ile test et.",
  "'git status' ile .env dosyasının repoya commit edilmediğini doğrula.",
]
manualSteps.forEach((step, i) => console.log(`  ${i + 1}. ${step}`))

console.log("")
console.log("=".repeat(70))
console.log(
  failed.length === 0
    ? `  Tüm otomatik kontroller (${checks.length}/${checks.length}) geçti. Manuel adımları tamamladıktan sonra deploy edebilirsin.`
    : `  ${failed.length}/${checks.length} otomatik kontrol başarısız. Deploy etmeden önce yukarıdaki ✗ maddelerini düzelt.`
)
console.log("=".repeat(70))
console.log("")

process.exit(failed.length === 0 ? 0 : 1)
