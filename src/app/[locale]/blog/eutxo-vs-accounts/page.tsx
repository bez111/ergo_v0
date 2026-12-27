import type { Metadata } from "next"
import { EutxoVsAccountsClient } from "./EutxoVsAccountsClient"
import { siteConfig } from "@/config/site-config"
import { createTechArticleSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

const origin = siteConfig.siteUrl
const PATH = "/blog/eutxo-vs-accounts"

// SEO Configuration
const SEO = {
  title: "Two Blockchain Models: Why Ergo Chose Differently",
  description: "Deterministic execution, explicit state transitions, and auditable privacy patterns — how Ergo's eUTXO model differs from Ethereum's account model for secure, scalable DeFi.",
  image: "/og/eutxo-vs-accounts.jpg",
  keywords: [
    "ergo blockchain", "eutxo model", "ethereum accounts",
    "smart contracts", "ergoscript", "blockchain comparison",
    "deterministic execution", "sigma protocols", "defi security"
  ],
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: SEO.title,
    description: SEO.description,
    alternates: getAlternates(PATH, locale),
    openGraph: {
      type: "article",
      url: getCanonicalUrl(PATH, locale),
      siteName: "Ergo Blockchain",
      title: SEO.title,
      description: SEO.description,
      images: [{ url: `${origin}${SEO.image}`, width: 1200, height: 630 }],
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      images: [`${origin}${SEO.image}`],
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
    keywords: SEO.keywords,
  }
}

export default function EutxoVsAccountsPage() {
  const schemas = [
    createTechArticleSchema("/blog/eutxo-vs-accounts", {
      headline: SEO.title,
      description: SEO.description,
      image: SEO.image,
      datePublished: "2024-11-07",
      keywords: SEO.keywords,
      proficiencyLevel: "Intermediate",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <EutxoVsAccountsClient />
    </>
  )
}
