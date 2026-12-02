import { NextIntlClientProvider } from "next-intl"
import { getTranslations } from "next-intl/server"
import type { ReactNode } from "react"

type PanelProps = {
  panel: "lookup" | "widget"
  locale: string
  children: ReactNode
}

export async function DeveloperPanelMessages({ panel, locale, children }: PanelProps) {
  const t = await getTranslations({ locale, namespace: "developerTools" })
  return (
    <NextIntlClientProvider locale={locale} messages={{ developerTools: { [panel]: t.raw(panel) } }}>
      {children}
    </NextIntlClientProvider>
  )
}
