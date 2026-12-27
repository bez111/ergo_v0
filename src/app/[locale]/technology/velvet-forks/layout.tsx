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
  slug: "velvet-forks",
  ogImage: "/og/technology/velvet-forks.jpg",
  keywords: [
    "velvet forks", "protocol upgrades", "backward compatibility",
    "soft forks", "blockchain evolution", "seamless upgrades",
    "no hard forks", "network consensus", "Ergo upgrades",
    "protocol evolution"
  ],
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'technology.velvetForks' })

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

export default async function VelvetForksLayout({ children, params }: Props) {
  const { locale } = await params
  const schemas = [
    createTechArticleSchema(`/technology/${SEO.slug}`, {
      headline: "Velvet Forks: Seamless Protocol Upgrades",
      description: "How Ergo enables backward-compatible protocol upgrades without hard forks",
      image: SEO.ogImage,
      datePublished: "2025-08-15",
      dateModified: "2026-04-27",
      proficiencyLevel: "Advanced",
      technicalAudience: "Protocol developers and researchers",
      about: [
        { name: "Protocol upgrades" },
        { name: "Blockchain governance" },
        { name: "Soft forks" },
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
