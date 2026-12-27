import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { createHubMetadata } from "@/lib/seo/metadata"
import { DemosClient } from "./DemosClient"
import { ClientMessages } from "@/components/i18n/client-messages"

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "demosPage" })
  return createHubMetadata("/demos", t("meta.title"), t("hero.description"), "/og/demos.jpg", [], locale)
}

export default async function DemosPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <BackgroundWrapper>
      <DemoNotice />
      <ClientMessages locale={locale} pick={["demosPage"]}>
        <DemosClient />
      </ClientMessages>
    </BackgroundWrapper>
  )
}
