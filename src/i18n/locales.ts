export const locales = ["tr", "de", "en"] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = "tr"
export const localeCookieName = "locale"

export const localeLabels: Record<Locale, string> = {
  tr: "Türkçe",
  de: "Deutsch",
  en: "English",
}

export const localeFlags: Record<Locale, string> = {
  tr: "🇹🇷",
  de: "🇩🇪",
  en: "🇬🇧",
}

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}
