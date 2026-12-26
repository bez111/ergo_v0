import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ResearchClient from "./ResearchClient"
import { getAlternates, getCanonicalUrl } from "@/lib/seo"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

interface Props {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'learnResearch' })

  const title = `${t('title')}`
  const description = t('description')

  return {
    title,
    description,
    keywords: ["blockchain research", "ergo papers", "academic publications", "cryptography research", "consensus algorithms", "distributed systems", "peer reviewed", "scientific papers"],
    alternates: getAlternates('/learn/research', locale),
    openGraph: {
      title,
      description,
      url: getCanonicalUrl('/learn/research', locale),
      siteName: "Ergo Blockchain",
      images: [{ url: "https://www.ergoblockchain.org/og/research.jpg", width: 1200, height: 630, alt: "Ergo Research Papers" }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://www.ergoblockchain.org/og/research.jpg"]
    }
  }
}

export default async function ResearchPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const tFaq = await getTranslations({ locale, namespace: "learn.researchPage.faq" })

  // ScholarlyArticle schema (special type, kept structured)
  const scholarlyArticleSchema = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    "@id": "https://www.ergoblockchain.org/learn/research",
    name: "Ergo Research Collection",
    description: "Academic research collection on Ergo blockchain technology",
    author: { "@type": "Organization", name: "Ergo Research Team" },
    about: [
      { "@type": "Thing", name: "Blockchain" },
      { "@type": "Thing", name: "Cryptography" },
      { "@type": "Thing", name: "Consensus Algorithms" },
      { "@type": "Thing", name: "Smart Contracts" }
    ]
  }

  const schemas = [
    scholarlyArticleSchema,
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ResearchClient />
      <FaqSection items={tFaq.raw("items") as { question: string; answer: string }[]} />
    </>
  )
}
