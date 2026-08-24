import { cookies } from "next/headers"
import { getRequestConfig } from "next-intl/server"

import { defaultLocale, isLocale, localeCookieName } from "./locales"

export default getRequestConfig(async () => {
  const store = await cookies()
  const cookieValue = store.get(localeCookieName)?.value
  const locale = cookieValue && isLocale(cookieValue) ? cookieValue : defaultLocale

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  }
})
