import type { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import GetErgClient from "./GetErgClient"
import { generateKnowledgeGraph } from "@/lib/entity-knowledge-graph"
import { getTranslations } from "next-intl/server"
import { createItemListSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'use.getErg.seo' });
  
  return {
    title: t('title'),
    description: t('description'),
    alternates: getAlternates('/use/get-erg', locale),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      url: getCanonicalUrl('/use/get-erg', locale),
      siteName: "Ergo Blockchain",
      images: [{
        url: "https://www.ergoblockchain.org/og/get-erg.jpg",
        width: 1200,
        height: 630,
        alt: "Buy ERG Guide"
      }],
      type: "website",
      locale: getOgLocale(locale)
    },
    twitter: {
      card: "summary_large_image",
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      images: ["https://www.ergoblockchain.org/og/get-erg.jpg"],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true
      }
    }
  }
}

export default async function GetErgPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "use.getErg.schema.faq" })
  const faqItems = (["whereToBuy", "bestExchange", "buyWithFiat", "storage"] as const).map((key) => ({
    question: t(`${key}.question`),
    answer: t(`${key}.answer`),
  }))

  // Centralized SEO schemas
  const exchangeListSchema = createItemListSchema({
    name: "ERG Exchange Directory",
    description: "Complete list of exchanges where you can buy ERG tokens",
    items: [
      { name: "KuCoin", url: "https://www.kucoin.com", description: "Major exchange with high ERG liquidity" },
      { name: "Gate.io", url: "https://www.gate.io", description: "Popular exchange supporting ERG" },
      { name: "CoinEx", url: "https://www.coinex.com", description: "Exchange with ERG trading pairs" },
    ],
  })


  const knowledgeGraph = generateKnowledgeGraph("exchanges")

  return (
    <>
      {renderSchemaScripts([exchangeListSchema, knowledgeGraph])}
      <GetErgClient />
      <FaqSection items={faqItems} />
    </>
  )
} 