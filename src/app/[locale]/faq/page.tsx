import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { siteConfig } from "@/config/site-config"
import { faqData } from "@/data/faq"
import { FAQPageClient } from "./FAQPageClient"
import { createBreadcrumbSchema, createFAQSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { ClientMessages } from "@/components/i18n/client-messages"

const PATH = "/faq"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "faq" })
  const title = t("title")
  const description = t("subtitle")
  const url = getCanonicalUrl(PATH, locale)
  return {
    title,
    description,
    alternates: getAlternates(PATH, locale),
    openGraph: {
      type: "website",
      url,
      siteName: "Ergo",
      title,
      description,
      images: [{ url: `${siteConfig.siteUrl}/og/faq.jpg`, width: 1200, height: 630 }],
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${siteConfig.siteUrl}/og/faq.jpg`],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle
    },
    robots: { index: true, follow: true },
  }
}

export default async function FAQPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "faqData" })
  const translations = t.raw as (id: string) => { question: string; answer: string }
  const items = faqData.map(({ id, level, category }) => ({ id, level, category, ...translations(id) }))

  return (
    <>
      {renderSchemaScripts([
        createFAQSchema(items),
        createBreadcrumbSchema([{ name: "FAQ", href: PATH }]),
      ])}
      <ClientMessages locale={locale} pick={["faqPage"]}>
        <FAQPageClient items={items} />
      </ClientMessages>
    </>
  )
}
