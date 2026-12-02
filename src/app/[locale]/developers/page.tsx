import { getTranslations } from "next-intl/server"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo/metadata"
import type { Metadata } from 'next'
import { DevelopersClient } from './DevelopersClient'
import {
  createHubMetadata,
  createBreadcrumbSchema,
  createFAQSchema,
  createTechArticleSchema,
  createItemListSchema,
  createHowToSchema,
} from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

const PATH = "/developers"
const IMAGE = "/og/hubs/developers.jpg"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "developersPage.seo" })
  const metadata = createHubMetadata(PATH, t("title"), t("description"), IMAGE, t.raw("keywords"))
  const alternates = getAlternates(PATH, locale)
  return { ...metadata, title: { absolute: t("title") }, alternates,
    openGraph: { ...metadata.openGraph, url: alternates.canonical, locale: getOgLocale(locale) } }
}

export default async function DevelopersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "developersPage" })
  const inLanguage = Intl.getCanonicalLocales(locale)[0]
  const localUrl = (path: string) => path.startsWith("/") ? getCanonicalUrl(path, locale) : path
  const technologies = t.raw("technologyIndex.items") as Array<{ slug: string; title: string; description: string }>
  const steps = t.raw("schema.howTo.steps") as Array<{ name: string; text: string; url: string }>
  const schemas = [
    createBreadcrumbSchema([
      { name: t("breadcrumbs.home"), href: locale === "en" ? "/" : `/${locale}` },
      { name: t("breadcrumbs.developers"), href: localUrl(PATH) },
    ], false),
    createTechArticleSchema(new URL(localUrl(PATH)).pathname, {
      inLanguage,
      headline: t("schema.techArticle.headline"),
      description: t("schema.techArticle.description"),
      image: IMAGE,
      keywords: t.raw("schema.techArticle.keywords"),
      proficiencyLevel: "Beginner",
      technicalAudience: t("schema.techArticle.technicalAudience"),
      about: t.raw("schema.techArticle.about"),
    }),
    createItemListSchema({
      name: t("schema.itemList.name"),
      description: t("schema.itemList.description"),
      items: technologies.map(item => ({ name: item.title, description: item.description, url: localUrl(`/technology/${item.slug}`) })),
    }),
    { ...createHowToSchema({
      name: t("schema.howTo.name"),
      description: t("schema.howTo.description"),
      totalTime: "PT15M",
      steps: steps.map(step => ({ ...step, url: localUrl(step.url) })),
    }), inLanguage },
    { ...createFAQSchema(t.raw("faq.items")), inLanguage },
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <DevelopersClient />
    </>
  )
}
