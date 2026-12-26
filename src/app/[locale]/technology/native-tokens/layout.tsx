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
  slug: "native-tokens",
  ogImage: "/og/technology/native-tokens.jpg",
  keywords: [
    "native tokens", "NFTs", "Ergo tokens", "EIP-4", "token creation",
    "digital assets", "NFT minting", "first-class tokens",
    "protocol-level tokens", "no smart contract tokens"
  ],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'technology.nativeTokens' })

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

export default async function NativeTokensLayout({ children, params }: Props) {
  const { locale } = await params
  const schemas = [
    createTechArticleSchema(`/technology/${SEO.slug}`, {
      headline: "Native Tokens & NFTs on Ergo Blockchain",
      description: "How to create first-class tokens and NFTs without smart contracts on Ergo",
      image: SEO.ogImage,
      datePublished: "2025-08-15",
      dateModified: "2026-04-27",
      proficiencyLevel: "Beginner",
      technicalAudience: "Token creators and NFT artists",
      about: [
        { name: "Digital tokens" },
        { name: "NFT" },
        { name: "Token creation" },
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
