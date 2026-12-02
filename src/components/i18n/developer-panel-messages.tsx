import { NextIntlClientProvider } from "next-intl"
import { getTranslations } from "next-intl/server"
import type { ReactNode } from "react"

export async function DeveloperPanelMessages({ panel, children }: { panel: "lookup" | "widget"; children: ReactNode }) {
  const t = await getTranslations("developerTools")
  return (
    <NextIntlClientProvider messages={{ developerTools: { [panel]: t.raw(panel) } }}>
      {children}
    </NextIntlClientProvider>
  )
}
