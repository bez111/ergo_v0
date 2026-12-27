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
  slug: "privacy-features",
  ogImage: "/og/technology/sigma-protocols-explained.jpg",
  keywords: [
    "Sigma protocols", "zero knowledge proofs", "ZKP", "ring signatures",
    "ErgoMixer", "blockchain privacy", "stealth addresses",
    "privacy coins", "optional privacy", "cryptographic privacy"
  ],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'technology.privacyFeatures' })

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

export default async function PrivacyFeaturesLayout({ children, params }: Props) {
  const { locale } = await params
  const schemas = [
    createTechArticleSchema(`/technology/${SEO.slug}`, {
      headline: "Sigma Protocols: Zero-Knowledge Privacy on Ergo",
      description: "Comprehensive guide to Ergo's privacy features including Sigma protocols and ErgoMixer",
      image: SEO.ogImage,
      datePublished: "2025-08-15",
      dateModified: "2026-04-27",
      proficiencyLevel: "Intermediate",
      technicalAudience: "Privacy advocates and cryptographers",
      about: [
        { name: "Zero-knowledge proof" },
        { name: "Cryptographic privacy" },
        { name: "Ring signatures" },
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
