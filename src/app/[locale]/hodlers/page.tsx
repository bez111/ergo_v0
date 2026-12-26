import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { HoldersClient } from "./HoldersClient"
import { createHubMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "holdersPage.seo" })
  return createHubMetadata("/hodlers", t("title"), t("description"), "/og/hubs/hodlers.jpg", t.raw("keywords"), locale)
}

export default function HodlersPage() {
  return <HoldersClient />
}
