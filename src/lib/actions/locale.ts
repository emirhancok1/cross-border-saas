"use server"

import { cookies } from "next/headers"

import { isLocale, localeCookieName, type Locale } from "@/i18n/locales"

export async function setLocale(locale: string) {
  if (!isLocale(locale)) return { error: "Invalid locale" }

  const store = await cookies()
  store.set(localeCookieName, locale satisfies Locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  })

  return { locale }
}
