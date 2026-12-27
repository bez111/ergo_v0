import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getMessages } from 'next-intl/server'
import { siteConfig } from "@/config/site-config"
import { comparisons, getComparisonBySlug, type ComparisonData } from "@/data/comparisons"
import { infographics } from "@/data/infographics"
import { getLocalizedComparison, type ComparisonTranslations } from "@/data/comparisons-i18n"
import { createTermLinker } from "@/components/glossary/link-terms"
import { relatedInfographics, relatedPosts } from "@/lib/related-content"
import { ComparePageClient } from "./ComparePageClient"
import { createTechArticleSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { shareImage } from "@/lib/seo/share-image"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { selectPrebuildParams } from "@/lib/build-surface"

interface Props {
  params: Promise<{ competitor: string; locale: string }>
}

// Generate static params for all comparison pages
export async function generateStaticParams() {
  return selectPrebuildParams("compare", comparisons, (comparison) => ({
    competitor: `ergo-vs-${comparison.slug}`,
  }))
}

/** The infographic about this pair, or a generated card with the title. */
function comparisonImage({ slug, name, seoDescription }: Pick<ComparisonData, "slug" | "name" | "seoDescription">): string {
  const infographic = infographics.find((item) => item.slug.startsWith(`ergo-vs-${slug}-`))
  return infographic
    ? shareImage(infographic.fullImageUrl)
    : `/api/og?${new URLSearchParams({ title: `Ergo vs ${name}`, description: seoDescription, category: "Comparison" })}`
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const slug = params.competitor.replace("ergo-vs-", "")
  const baseComparison = getComparisonBySlug(slug)

  if (!baseComparison) {
    return { title: "Comparison Not Found", description: "The requested comparison could not be found." }
  }

  // Get translations for non-English locales
  let comparison = baseComparison
  if (params.locale !== 'en') {
    try {
      const messages = await getMessages({ locale: params.locale }) as { comparisonItems?: ComparisonTranslations }
      comparison = getLocalizedComparison(baseComparison, messages?.comparisonItems)
    } catch {
      // Fallback to English
    }
  }

  const image = comparisonImage(comparison)
  const path = `/compare/ergo-vs-${comparison.slug}`
  const url = getCanonicalUrl(path, params.locale)

  return {
    title: comparison.seoTitle,
    description: comparison.seoDescription,
    keywords: comparison.keywords,
    alternates: getAlternates(path, params.locale),
    openGraph: {
      type: "article",
      url,
      siteName: "Ergo Blockchain",
      title: comparison.seoTitle,
      description: comparison.seoDescription,
      images: [{ url: image, alt: `Ergo vs ${comparison.name} Comparison` }],
      locale: getOgLocale(params.locale),
    },
    twitter: {
      card: "summary_large_image",
      title: comparison.seoTitle,
      description: comparison.seoDescription,
      images: [image],
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
  }
}

export default async function CompareDetailPage(props: Props) {
  const params = await props.params
  const slug = params.competitor.replace("ergo-vs-", "")
  const baseComparison = getComparisonBySlug(slug)

  if (!baseComparison) {
    notFound()
  }

  // Get translations for non-English locales
  let comparison = baseComparison
  if (params.locale !== 'en') {
    try {
      const messages = await getMessages({ locale: params.locale }) as { comparisonItems?: ComparisonTranslations }
      comparison = getLocalizedComparison(baseComparison, messages?.comparisonItems)
    } catch {
      // Fallback to English
    }
  }

  const url = `/compare/ergo-vs-${comparison.slug}`

  const schemas = [
    createTechArticleSchema(url, {
      headline: comparison.seoTitle,
      description: comparison.seoDescription,
      image: comparisonImage(comparison),
      datePublished: comparison.publishDate,
      dateModified: comparison.updatedDate || comparison.publishDate,
      keywords: comparison.keywords,
    }),
  ]

  const { sections, ...summary } = comparison
  const linkTerms = createTermLinker()

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ComparePageClient
        comparison={summary}
        sections={sections.map((section) => ({
          title: section.title,
          content: linkTerms(section.content),
          ergoAdvantage: linkTerms(section.ergoAdvantage),
        }))}
        infographics={await relatedInfographics(comparison.relatedTags, 4, params.locale)}
        posts={relatedPosts(comparison.relatedTags, 4)}
        otherComparisons={comparisons
          .filter((item) => item.slug !== comparison.slug)
          .map(({ slug, name, color }) => ({ slug, name, color }))}
      />
    </>
  )
}
