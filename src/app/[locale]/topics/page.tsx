import { Metadata } from 'next'
import { TopicsHubClient } from './TopicsHubClient'
import { topics, type TopicHub } from '@/data/topics'
import { type TopicsTranslations } from '@/data/topics-i18n'
import { siteConfig } from '@/config/site-config'
import { getMessages, getTranslations } from 'next-intl/server'
import { createBreadcrumbSchema, createCollectionSchema, getAlternates, getOgLocale } from "@/lib/seo"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { ClientMessages } from "@/components/i18n/client-messages"

interface Props {
  params: Promise<{ locale: string }>
}

// Helper to apply translations to topics
function applyTranslations(ts: TopicHub[], translations?: TopicsTranslations): TopicHub[] {
  if (!translations) return ts
  return ts.map(topic => {
    const tr = translations[topic.slug]
    if (!tr) return topic
    return {
      ...topic,
      title: tr.title ?? topic.title,
      subtitle: tr.subtitle ?? topic.subtitle,
      heroStatement: tr.heroStatement ?? topic.heroStatement,
      introduction: tr.introduction ?? topic.introduction,
      whatMakesUnique: tr.whatMakesUnique ?? topic.whatMakesUnique,
      keyDifferentiators: tr.keyDifferentiators ?? topic.keyDifferentiators,
    }
  })
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'topicsPage.seo' })

  const title = t('title')
  const description = t('description')
  const path = '/topics'

  return {
    title,
    description,
    keywords: ["Ergo topics", "Ergo DeFi", "Ergo privacy", "Ergo mining", "eUTXO guide", "blockchain topics", "cryptocurrency knowledge hub"],
    openGraph: {
      title,
      description,
      url: `${siteConfig.siteUrl}${locale === 'en' ? '' : `/${locale}`}${path}`,
      type: "website",
      locale: getOgLocale(locale),
      images: [{ url: `${siteConfig.siteUrl}/og/hubs/topics.jpg`, width: 1200, height: 630 }]
    },
    twitter: {
      card: "summary_large_image",
      title,
      description
    },
    alternates: getAlternates(path, locale)
  }
}

export default async function TopicsPage({ params }: Props) {
  const { locale } = await params
  
  // Get translations for non-English locales
  let localizedTopics = topics
  if (locale !== 'en') {
    try {
      const messages = await getMessages({ locale }) as { topicsData?: TopicsTranslations }
      localizedTopics = applyTranslations(topics, messages?.topicsData)
    } catch {
      // Fallback to English if translations fail
    }
  }

  const t = await getTranslations({ locale, namespace: "topicsPage.schema" })
  const faqItems = [
    { question: t("faq.items.0.question"), answer: `${localizedTopics.map((topic) => topic.title).join(", ")}.` },
    { question: t("faq.items.1.question"), answer: t("faq.items.1.answer") },
    { question: t("faq.items.2.question"), answer: t("faq.items.2.answer") },
  ]

  const schemas = [
    // ItemList schema
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${siteConfig.siteUrl}/topics#list`,
      name: t("itemList.name"),
      description: t("itemList.description"),
      numberOfItems: localizedTopics.length,
      itemListElement: localizedTopics.map((topic, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Article",
          name: topic.title,
          url: `${siteConfig.siteUrl}/topics/${topic.slug}`,
          description: topic.seoDescription
        }
      }))
    },
    // CollectionPage
    createCollectionSchema({
      name: t("collection.name"),
      description: t("collection.description"),
      url: "/topics",
      about: localizedTopics.map(t => ({ name: t.title })),
    }),
    // Breadcrumbs
    createBreadcrumbSchema([
      { name: t("breadcrumbs.topics"), href: "/topics" },
    ]),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["topicsHub"]}>
        <TopicsHubClient topics={localizedTopics} />
      </ClientMessages>
      <FaqSection items={faqItems} />
    </>
  )
}
