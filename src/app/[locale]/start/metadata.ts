import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { getAlternates, getOgLocale } from "@/lib/seo/metadata"

export async function getMetadata(locale: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "start.seo" })
  const title = t("title")
  const description = t("description")
  const alternates = getAlternates("/start", locale)
  const images = [{ url: "/og/start.jpg", width: 1200, height: 630, alt: title }]
  return {
    title: { absolute: title }, description, keywords: t("keywords"), alternates,
    openGraph: { title, description, url: alternates.canonical, locale: getOgLocale(locale), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  }
}
