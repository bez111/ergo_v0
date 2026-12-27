import type { Metadata } from "next"
import { ErgoIn5MinutesClient } from "./ErgoIn5MinutesClient"
import { siteConfig } from "@/config/site-config"
import { createTechArticleSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

const origin = siteConfig.siteUrl
const PATH = "/blog/ergo-in-5-minutes"

// SEO Configuration
const SEO = {
  title: "Ergo in 5 Minutes: Why It Matters & How It Works",
  description: "Proof-of-Work blockchain with eUTXO and Sigma protocols: fair launch (no ICO), privacy, Storage Rent, and the Ergo DeFi ecosystem.",
  image: "/og/ergo-in-five-minutes.jpg",
  keywords: [
    "ergo blockchain", "proof of work", "eutxo model",
    "sigma protocols", "ergoscript", "storage rent",
    "fair launch", "privacy blockchain", "defi ergo"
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
      images: [{ url: `${origin}${SEO.image}`, width: 1200, height: 630, alt: SEO.title }],
      locale: getOgLocale(locale),
      publishedTime: "2024-01-01T00:00:00Z",
      authors: ["Ergo Team"],
      tags: ["Ergo", "Blockchain", "eUTXO", "Sigma Protocols", "DeFi"]
    },
    twitter: {
      card: "summary_large_image",
      title: SEO.title,
      description: SEO.description,
      images: [`${origin}${SEO.image}`],
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
    keywords: SEO.keywords,
  }
}

export default function ErgoIn5MinutesPage() {
  const schemas = [
    createTechArticleSchema("/blog/ergo-in-5-minutes", {
      headline: SEO.title,
      description: SEO.description,
      image: SEO.image,
      datePublished: "2024-01-01",
      keywords: SEO.keywords,
      proficiencyLevel: "Beginner",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ErgoIn5MinutesClient />
    </>
  )
}
