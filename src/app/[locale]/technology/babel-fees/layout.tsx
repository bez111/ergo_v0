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
  slug: "babel-fees",
  ogImage: "/og/technology/babel-fees.jpg",
  keywords: [
    "Babel fees", "gas abstraction", "transaction fees", "DeFi UX",
    "token payment", "stablecoin fees", "Ergo DeFi", "fee abstraction",
    "EIP-31", "gasless transactions", "crypto UX", "token economics"
  ],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'babelFees' })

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

export default async function BabelFeesLayout({ children, params }: Props) {
  const { locale } = await params
  const schemas = [
    createTechArticleSchema(`/technology/${SEO.slug}`, {
      headline: "Babel Fees: Supported Token Fee Paths",
      description: "How Ergo's Babel Fees enable fee abstraction through supported token-to-ERG paths",
      image: SEO.ogImage,
      datePublished: "2025-08-15",
      dateModified: "2026-12-26",
      proficiencyLevel: "Beginner",
      technicalAudience: "DeFi users and developers",
      about: [
        { name: "Fee abstraction" },
        { name: "DeFi UX" },
        { name: "Token economics" },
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
