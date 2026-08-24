import type { Locale } from "./locales"

const intlLocales: Record<Locale, string> = {
  tr: "tr-TR",
  de: "de-DE",
  en: "en-US",
}

export function toIntlLocale(locale: Locale): string {
  return intlLocales[locale]
}
