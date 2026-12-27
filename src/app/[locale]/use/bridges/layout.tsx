import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { createTechArticleSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "bridges",
  ogImage: "/og/use/og-bridges.jpg",
  canonicalPath: "/use/bridges",
}

// i18n Metadata
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'use.bridges.seo' })
  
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
export default function BridgesLayout({ children }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const schemas = [
    createTechArticleSchema(`/use/${SEO.slug}`, {
      headline: "Cross-Chain Bridges on Ergo",
      description: "How Rosen Bridge moves assets between Ergo and other blockchains, who confirms the transfers, and which risks remain.",
      image: SEO.ogImage,
      datePublished: "2024-01-01",
      keywords: ["Rosen Bridge", "cross-chain", "NIPoPoWs", "interoperability"],
      about: [
        { name: "Cross-chain bridges" },
        { name: "NIPoPoWs" },
        { name: "Blockchain interoperability" },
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
