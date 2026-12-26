import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { createTechArticleSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "nfts",
  ogImage: "/og/use/og-nfts.jpg",
  canonicalPath: "/use/nfts",
}

// i18n Metadata
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'use.nfts.seo' })
  
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      images: [SEO.ogImage],
      type: "website",
      url: getCanonicalUrl(SEO.canonicalPath, locale),
    },
    twitter: {
      card: "summary_large_image",
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      images: [SEO.ogImage],
    },
    alternates: getAlternates(SEO.canonicalPath, locale),
  }
}

// Layout with Schemas
export default function NFTsLayout({ children }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const schemas = [
    createTechArticleSchema(`/use/${SEO.slug}`, {
      headline: "NFTs on Ergo: Native Digital Assets",
      description: "Create and trade NFTs as first-class native tokens on Ergo. Low fees, instant minting, full ownership.",
      image: SEO.ogImage,
      datePublished: "2024-01-01",
      keywords: ["Ergo NFT", "NFT marketplace", "digital collectibles", "native tokens", "SkyHarbor"],
      about: [
        { name: "NFT" },
        { name: "Digital collectibles" },
        { name: "Native tokens" },
      ],
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      {children}
    </>
  )
}
