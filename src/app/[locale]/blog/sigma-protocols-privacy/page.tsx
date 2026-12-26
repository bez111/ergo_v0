import type { Metadata } from "next"
import { SigmaProtocolsClient } from "./SigmaProtocolsClient"
import { siteConfig } from "@/config/site-config"
import { createTechArticleSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

const origin = siteConfig.siteUrl
const PATH = "/blog/sigma-protocols-privacy"

// SEO Configuration
const SEO = {
  title: "Ergo And Sigma Protocols: The Next Step In Blockchain Privacy",
  description: "As first-gen privacy coins see a resurgence of activity, Ergo's composable zero-knowledge signatures offer new options for selective-disclosure confidentiality.",
  image: "/og/sigma-protocols-privacy.jpg",
  keywords: [
    "sigma protocols", "blockchain privacy", "zero knowledge proofs",
    "ergo privacy", "privacy coins", "confidential transactions",
    "zkp", "monero zcash comparison", "selective disclosure privacy"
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

export default function SigmaProtocolsPage() {
  const schemas = [
    createTechArticleSchema("/blog/sigma-protocols-privacy", {
      headline: SEO.title,
      description: SEO.description,
      image: SEO.image,
      datePublished: "2024-11-14",
      keywords: SEO.keywords,
      proficiencyLevel: "Intermediate",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <SigmaProtocolsClient />
    </>
  )
}
