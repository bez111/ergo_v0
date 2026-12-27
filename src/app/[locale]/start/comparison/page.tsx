import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ComparisonClient from "./ComparisonClient"
import { createBreadcrumbSchema, createTechArticleSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'start.comparison.seo' })
  
  return {
    title: t('title'),
    description: t('description'),
    alternates: getAlternates('/start/comparison', locale),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      url: getCanonicalUrl('/start/comparison', locale),
      siteName: "Ergo Blockchain",
      images: [{ url: "https://www.ergoblockchain.org/og/comparison.jpg", width: 1200, height: 630, alt: t('ogAlt') }],
      type: "website",
      locale: getOgLocale(locale)
    },
    twitter: {
      card: "summary_large_image",
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      images: ["https://www.ergoblockchain.org/og/comparison.jpg"]
    }
  }
}

export default function ComparisonPage() {
  const schemas = [
    createBreadcrumbSchema([
      { name: "Start", href: "/start" },
      { name: "Comparison", href: "/start/comparison" },
    ]),
    createTechArticleSchema("/start/comparison", {
      headline: "Ergo vs Others — Practical Comparison",
      description: "Comparison of eUTXO vs account models, PoW vs PoS, privacy and fees: Ergo, Ethereum, Bitcoin, Cardano.",
      image: "/og/comparison.jpg",
      datePublished: "2026-05-19",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ComparisonClient />
    </>
  )
}
