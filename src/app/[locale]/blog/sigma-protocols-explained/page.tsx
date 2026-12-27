import type { Metadata } from "next"
import { SigmaProtocolsExplainedClient } from "./SigmaProtocolsExplainedClient"
import { siteConfig } from "@/config/site-config"
import { createTechArticleSchema, createHowToSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

const origin = siteConfig.siteUrl
const PATH = "/blog/sigma-protocols-explained"

// SEO Configuration
const SEO = {
  title: "Sigma Protocols Explained: Zero-Knowledge Privacy Made Simple",
  description: "Learn Sigma Protocols through simple analogies and real-world examples. No advanced mathematics required! Discover how Ergo's composable zero-knowledge proofs enable programmable privacy.",
  image: "/og/sigma-protocols-explained.jpg",
  keywords: [
    "sigma protocols explained", "zero knowledge proofs tutorial",
    "blockchain privacy guide", "ergo cryptography beginner",
    "zkp without phd", "accessible cryptography",
    "programmable privacy", "composable zero knowledge",
    "sigma protocols vs zksnark", "ergo privacy features"
  ],
}

// HowTo Steps
const HOWTO_STEPS = [
  { name: "Learn the basics", text: "Start with simple analogies like bike locks and phone PINs to understand zero-knowledge proofs" },
  { name: "Understand composability", text: "Learn how Sigma Protocols work like Lego blocks that can be combined using AND/OR logic" },
  { name: "Compare technologies", text: "See how Sigma Protocols differ from other privacy technologies like ZCash and Monero" }
]

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: SEO.title,
    description: SEO.description,
    keywords: SEO.keywords,
    authors: [{ name: "Privacy Team" }],
    creator: "Privacy Team",
    publisher: "Ergo Blockchain",
    alternates: getAlternates(PATH, locale),
    openGraph: {
      type: "article",
      url: getCanonicalUrl(PATH, locale),
      siteName: "Ergo Blockchain",
      title: SEO.title,
      description: SEO.description,
      images: [{ url: `${origin}${SEO.image}`, width: 1200, height: 630, alt: "Sigma Protocols Explained - Zero-Knowledge Privacy Made Simple" }],
      locale: getOgLocale(locale),
      publishedTime: "2024-11-14T00:00:00Z",
      authors: ["Privacy Team"],
      tags: ["Sigma Protocols", "Zero Knowledge", "Privacy", "Cryptography", "Beginner Guide"]
    },
    twitter: {
      card: "summary_large_image",
      title: SEO.title,
      description: SEO.description,
      images: [`${origin}${SEO.image}`],
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 } },
  }
}

export default function SigmaProtocolsExplainedPage() {
  const schemas = [
    createTechArticleSchema("/blog/sigma-protocols-explained", {
      headline: "Sigma Protocols Explained (Without A PhD)",
      description: SEO.description,
      image: SEO.image,
      datePublished: "2024-11-14",
      keywords: SEO.keywords,
      proficiencyLevel: "Beginner",
    }),
    createHowToSchema({
      name: "How to Understand Sigma Protocols Without Advanced Mathematics",
      description: "Step-by-step guide to learning Sigma Protocols through simple analogies and examples",
      steps: HOWTO_STEPS,
      totalTime: "PT10M",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <SigmaProtocolsExplainedClient />
    </>
  )
}
