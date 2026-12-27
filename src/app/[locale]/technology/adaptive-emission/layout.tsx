import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { createTechArticleSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { TechnologyFrame } from "@/components/technology/TechnologyFrame"

interface Props {
  params: Promise<{ locale: string }>
  children: React.ReactNode
}

const SEO = {
  slug: "adaptive-emission",
  ogImage: "/og/technology/adaptive-emission.jpg",
  keywords: [
    "adaptive emission", "Ergo tokenomics", "miner governance",
    "emission schedule", "cryptocurrency governance", "EIP-27",
    "soft fork voting", "monetary policy", "sustainable blockchain",
    "re-emission"
  ],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'technology.adaptiveEmission' })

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

export default async function AdaptiveEmissionLayout({ children, params }: Props) {
  const { locale } = await params
  const schemas = [
    createTechArticleSchema(`/technology/${SEO.slug}`, {
      headline: "Adaptive Emission: how ERG is issued and what miners vote on",
      description: "A fixed supply of about 97.7 million ERG, rewards until about 2045, and network parameters that miners change by vote",
      image: SEO.ogImage,
      datePublished: "2025-08-15",
      dateModified: "2026-12-26",
      proficiencyLevel: "Intermediate",
      technicalAudience: "Economists and governance researchers",
      about: [
        { name: "Cryptocurrency economics" },
        { name: "Blockchain governance" },
        { name: "Token emission" },
      ],
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <TechnologyFrame locale={locale} slug={SEO.slug}>{children}</TechnologyFrame>
    </>
  )
}
