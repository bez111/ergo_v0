import { ClientMessages } from "@/components/i18n/client-messages"
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { postsBySlug } from '@/lib/related-content'
import { TopicPageClient } from './TopicPageClient'
import { getTopicBySlug,getAllTopicSlugs,getRelatedTopics,type TopicHub,type TopicResource } from '@/data/topics'
import { type TopicsTranslations } from '@/data/topics-i18n'
import { siteConfig } from '@/config/site-config'
import { createTechArticleSchema,describe,getAlternates,getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { getMessages, getTranslations } from 'next-intl/server'
import { locales } from '@/i18n/locales'
import { selectPrebuildParams } from '@/lib/build-surface'
import { buildSiteSearchIndex } from '@/lib/site-search'

interface Props {
  params: Promise<{ slug: string; locale: string }>
}

// Helper to apply translations to a topic
function applyTranslation(topic: TopicHub, translations?: TopicsTranslations): TopicHub {
  if (!translations) return topic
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
    keyTerms: topic.keyTerms.map((term, index) => ({ ...term, ...tr.keyTerms?.[index] })),
  }
}

/** Links to pages that exist in the reader's language get the name that the site search uses there. */
async function translateResources(topic: TopicHub, locale: string): Promise<TopicHub> {
  const t = await getTranslations({ locale })
  const pages = new Map(
    buildSiteSearchIndex(t, locale)
      .filter(({ type }) => type === 'page' || type === 'infographic' || type === 'topic' || type === 'project')
      .map((page) => [page.href, page]),
  )
  const translate = (resource: TopicResource): TopicResource => {
    const page = pages.get(resource.url)
    return {
      ...resource,
      badge: undefined, // English words only
      ...(page && { title: page.title, description: page.excerpt ?? resource.description }),
    }
  }

  return {
    ...topic,
    startHere: topic.startHere.map(translate),
    buildWithIt: topic.buildWithIt.map(translate),
    philosophy: topic.philosophy.map(translate),
    visuals: topic.visuals.map(translate),
  }
}

export function generateStaticParams() {
  return selectPrebuildParams("topics", getAllTopicSlugs(), (slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params
  const baseTopic = getTopicBySlug(slug)

  if (!baseTopic) {
    return { title: 'Topic Not Found', description: 'The requested topic could not be found.' }
  }

  const { topicsData } = await getMessages({ locale }) as { topicsData: TopicsTranslations }
  const isTranslated = Boolean(topicsData[slug])
  const topic = applyTranslation(baseTopic, locale === 'en' ? undefined : topicsData)
  const alternates = getAlternates(`/topics/${slug}`, locale, isTranslated ? locales : ['en'])
  // Only the English texts have a title and a description written for search engines.
  const english = locale === 'en' || !isTranslated
  const title = english ? topic.seoTitle : `${topic.title} — ${topic.subtitle}`
  const description = english ? topic.seoDescription : describe(topic.introduction)

  return {
    title,
    description,
    keywords: topic.keywords.join(', '),
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: 'Ergo Blockchain',
      type: 'article',
      locale: getOgLocale(locale),
      images: [{ url: `${siteConfig.siteUrl}/og/hubs/topics.jpg`, width: 1200, height: 630, alt: topic.title }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${siteConfig.siteUrl}/og/hubs/topics.jpg`]
    },
    alternates,
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' } }
  }
}

export default async function TopicPage({ params }: Props) {
  const { slug, locale } = await params
  const baseTopic = getTopicBySlug(slug)

  if (!baseTopic) {
    notFound()
  }

  const translations = locale === 'en'
    ? undefined
    : (await getMessages({ locale }) as { topicsData: TopicsTranslations }).topicsData
  const topic = translations?.[slug]
    ? await translateResources(applyTranslation(baseTopic, translations), locale)
    : baseTopic

  // Apply translations to related topics too
  const baseRelatedTopics = baseTopic.relatedTopics ? getRelatedTopics(baseTopic.relatedTopics) : []
  const relatedTopicsList = baseRelatedTopics.map(t => applyTranslation(t, translations))
  const baseUrl = siteConfig.siteUrl

  // DefinedTermSet schema (complex, kept structured)
  const definedTermSetSchema = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "name": `${topic.title} Key Terms`,
    "description": `Essential terminology for understanding ${topic.title}`,
    "hasDefinedTerm": topic.keyTerms.map(term => ({
      "@type": "DefinedTerm",
      "name": term.term,
      "description": term.shortDefinition,
      ...(term.slug && { "url": `${baseUrl}/learn/glossary/${term.slug}` })
    }))
  }

  // ItemList schema for resources (complex, kept structured)
  const allResources = [
    ...topic.startHere.map(r => ({ ...r, section: 'Start Here' })),
    ...topic.buildWithIt.map(r => ({ ...r, section: 'Build With It' })),
    ...topic.philosophy.map(r => ({ ...r, section: 'Philosophy' })),
    ...topic.visuals.map(r => ({ ...r, section: 'Visuals' }))
  ]

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": `${topic.title} Resources`,
    "description": `Comprehensive resources for ${topic.title}`,
    "numberOfItems": allResources.length,
    "itemListElement": allResources.map((resource, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": resource.title,
      "url": resource.url.startsWith('http') ? resource.url : `${baseUrl}${resource.url}`,
      "description": resource.description || ''
    }))
  }

  // Enhanced WebPage schema with mainEntity, about, mentions, hasPart
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${baseUrl}/topics/${slug}#webpage`,
    "url": `${baseUrl}/topics/${slug}`,
    "name": topic.seoTitle,
    "description": topic.seoDescription,
    "isPartOf": {
      "@type": "WebSite",
      "@id": `${baseUrl}#website`
    },
    "primaryImageOfPage": {
      "@type": "ImageObject",
      "url": `${baseUrl}/og/hubs/topics.jpg`
    },
    "datePublished": topic.publishDate,
    "dateModified": topic.updatedDate || topic.publishDate,
    // What this page is about (keyTerms as concepts)
    "about": topic.keyTerms.slice(0, 5).map(term => ({
      "@type": "DefinedTerm",
      "name": term.term,
      "description": term.shortDefinition,
      ...(term.slug && { "url": `${baseUrl}/learn/glossary/${term.slug}` })
    })),
    // Entities mentioned on this page
    "mentions": [
      ...topic.keyTerms.map(term => ({
        "@type": "DefinedTerm",
        "name": term.term,
        ...(term.slug && { "url": `${baseUrl}/learn/glossary/${term.slug}` })
      })),
      ...relatedTopicsList.map(rt => ({
        "@type": "Thing",
        "name": rt.title,
        "url": `${baseUrl}/topics/${rt.slug}`
      }))
    ],
    // Content sections as parts
    "hasPart": [
      {
        "@type": "WebPageElement",
        "name": "Start Here",
        "description": "Essential resources to understand the fundamentals",
        "position": 1
      },
      {
        "@type": "WebPageElement",
        "name": "Build With It",
        "description": "Developer documentation, patterns, and guides",
        "position": 2
      },
      {
        "@type": "WebPageElement",
        "name": "Philosophy & Narrative",
        "description": "Cypherpunk perspective and guiding principles",
        "position": 3
      },
      {
        "@type": "WebPageElement",
        "name": "Visual Resources",
        "description": "Infographics and visual explanations",
        "position": 4
      }
    ],
    // Related topics as sibling pages
    "relatedLink": relatedTopicsList.map(rt => `${baseUrl}/topics/${rt.slug}`)
  }

  const schemas = [
    webPageSchema,
    createTechArticleSchema(`/topics/${slug}`, {
      headline: topic.title,
      description: topic.seoDescription,
      datePublished: topic.publishDate,
      dateModified: topic.updatedDate || topic.publishDate,
      keywords: topic.keywords,
      about: topic.keyTerms.slice(0, 5).map(t => ({ name: t.term })),
    }),
    definedTermSetSchema,
    itemListSchema,
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["topicPage"]}>
        <TopicPageClient
          topic={topic}
          relatedTopics={relatedTopicsList}
          posts={postsBySlug(allResources
            .filter((resource) => resource.type === "blog" && resource.url.startsWith("/blog/"))
            .map((resource) => resource.url.slice("/blog/".length))
            .slice(0, 3))}
        />
      </ClientMessages>
    </>
  )
}
