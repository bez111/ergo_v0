"use client"

import { NextIntlClientProvider, useLocale, useMessages } from "next-intl"
import { useMemo } from "react"

export function AddMessages({ messages, children }: { messages: Record<string, unknown>; children: React.ReactNode }) {
  const locale = useLocale()
  const shared = useMessages()
  const all = useMemo(() => ({ ...shared, ...messages }), [shared, messages])
  return <NextIntlClientProvider locale={locale} messages={all}>{children}</NextIntlClientProvider>
}
