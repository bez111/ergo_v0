import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { createTechArticleSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "daos",
  ogImage: "/og/use/og-daos.jpg",
  canonicalPath: "/use/daos",
}

// i18n Metadata
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'use.daos.seo' })
  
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
export default function DAOsLayout({ children }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const schemas = [
    createTechArticleSchema(`/use/${SEO.slug}`, {
      headline: "DAOs on Ergo: Decentralized Governance",
      description: "Build and participate in DAOs on Ergo with on-chain voting, treasury management, and transparent governance.",
      image: SEO.ogImage,
      datePublished: "2024-01-01",
      keywords: ["DAO", "decentralized governance", "on-chain voting", "treasury management"],
      about: [
        { name: "Decentralized governance" },
        { name: "Smart contracts" },
        { name: "Treasury management" },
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
