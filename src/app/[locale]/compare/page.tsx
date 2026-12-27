import type { Metadata } from "next"
import { getMessages, getTranslations } from "next-intl/server"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { comparisons } from "@/data/comparisons"
import { getLocalizedComparison, type ComparisonTranslations } from "@/data/comparisons-i18n"
import { infographics } from "@/data/infographics"
import { getLocalizedInfographic, type InfographicTranslations } from "@/data/infographics-i18n"
import { filterInfographics } from "@/lib/infographics"
import { createBreadcrumbSchema, createCollectionSchema, createHubMetadata } from "@/lib/seo"
import { CompareHubClient } from "./CompareHubClient"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "compare.page.seo" })
  return createHubMetadata("/compare", t("title"), t("description"), "/og/hubs/compare.jpg", [], locale)
}

export default async function ComparePage({ params }: Props) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "compare.page.schema" })
  const messages = (await getMessages({ locale })) as {
    comparisonItems: ComparisonTranslations
    infographicItems: InfographicTranslations
  }
  const pictures = filterInfographics(infographics, { category: "comparisons-matrices", sort: "popular" }).slice(0, 6)

  return (
    <>
      {renderSchemaScripts([
        createBreadcrumbSchema([{ name: t("breadcrumbs.compare"), href: "/compare" }]),
        createCollectionSchema({ name: t("collection.name"), description: t("collection.description"), url: "/compare" }),
      ])}
      <CompareHubClient
        comparisons={comparisons.map((item) => getLocalizedComparison(item, messages.comparisonItems))}
        infographics={pictures.map((item) => getLocalizedInfographic(item, messages.infographicItems))}
      />
      <FaqSection items={Object.values(t.raw("faq.items") as Record<string, { question: string; answer: string }>)} />
    </>
  )
}
