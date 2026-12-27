import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import {
  createTechArticleSchema,
  createSoftwareAppSchema,
  getAlternates,
  getCanonicalUrl
} from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { TechnologyFrame } from "@/components/technology/TechnologyFrame"

interface Props {
  params: Promise<{ locale: string }>
  children: React.ReactNode
}

const SEO = {
  slug: "eutxo-model",
  ogImage: "/og/technology/eutxo-vs-accounts.jpg",
  keywords: [
    "eUTXO", "Extended UTXO", "UTXO model", "parallel execution",
    "autonomous work settlement", "eUTXO autonomous agents", "autonomous work clearing",
    "blockchain for autonomous work", "agent settlement receipts eUTXO",
    "agentic blockchain", "eUTXO AI agents", "agentic blockchain eUTXO",
    "blockchain for AI agents", "autonomous agent payments eUTXO",
    "smart contracts", "MEV resistance", "composability",
    "Ergo blockchain", "DeFi security", "box model",
    "no reentrancy", "ethereum comparison"
  ],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'technology.eutxo' })

  const title = t('title')
  const description = t('description')

  return {
    title,
    description,
    keywords: SEO.keywords,
    alternates: getAlternates(`/technology/${SEO.slug}`, locale),
    openGraph: {
      type: "article",
      url: getCanonicalUrl(`/technology/${SEO.slug}`, locale),
      title,
      description,
      images: [{ url: SEO.ogImage, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function EUTXOModelLayout({ children, params }: Props) {
  const { locale } = await params
  const schemas = [
    createTechArticleSchema(`/technology/${SEO.slug}`, {
      headline: "Extended UTXO Model on Ergo Blockchain",
      description: "Comprehensive guide to Ergo's eUTXO model for parallel smart contract execution",
      image: SEO.ogImage,
      datePublished: "2025-08-15",
      dateModified: "2026-04-27",
      proficiencyLevel: "Intermediate",
      technicalAudience: "Developers and blockchain researchers",
      about: [
        { name: "UTXO" },
        { name: "Smart contracts" },
        { name: "Blockchain scalability" },
      ],
    }),
    createSoftwareAppSchema({
      name: "Ergo eUTXO Smart Contracts",
      description: "Extended UTXO model for parallel, composable smart contracts",
      applicationCategory: "Blockchain Platform",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <TechnologyFrame locale={locale} slug={SEO.slug} messages={["technologyPages.eutxoModel"]}>{children}</TechnologyFrame>
    </>
  )
}
