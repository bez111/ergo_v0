import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { TechnologyHub } from './TechnologyHub'
import { siteConfig } from '@/config/site-config'
import { technologyTopics, categoryLabels } from '@/data/technology-topics'
import { createFAQSchema, createTechArticleSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'technology.seo' })

  return {
    title: t('title'),
    description: t('description'),
    alternates: getAlternates('/technology', locale),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      url: getCanonicalUrl('/technology', locale),
      siteName: "Ergo Blockchain",
      images: [{ url: 'https://www.ergoblockchain.org/og/technology.jpg', width: 1200, height: 630, alt: t('ogImageAlt') }],
      type: 'website',
      locale: 'en_US'
    },
    twitter: {
      card: 'summary_large_image',
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      images: ['https://www.ergoblockchain.org/og/technology.jpg'],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle
    },
    robots: {
      index: true, follow: true,
      googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 }
    }
  }
}

export default async function TechnologyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'technology.schema' })
  
  const answers = ["eutxo-model", "ergoscript", "secure-pow", "storage-rent", "privacy-features", "nipopows", "oracle-pools", "subblocks", "native-tokens"]
  const faq = answers.map((slug, index) => ({
    question: t(`faq.${index}.question`),
    answer: t(`faq.${index}.answer`),
    href: `/technology/${slug}`,
  }))

  // Technology ItemList (complex, kept structured)
  const techItemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': 'https://www.ergoblockchain.org/technology#itemlist',
    name: 'Ergo Blockchain Technology Features',
    description: 'Comprehensive list of Ergo blockchain technology features including eUTXO, ErgoScript, Autolykos PoW, and more.',
    numberOfItems: technologyTopics.length,
    itemListElement: technologyTopics.map((topic, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'TechArticle',
        '@id': `https://www.ergoblockchain.org/technology/${topic.slug}`,
        name: topic.title,
        description: topic.description,
        url: `https://www.ergoblockchain.org/technology/${topic.slug}`,
        keywords: topic.keywords.join(', '),
        articleSection: categoryLabels[topic.category],
      },
    })),
  }

  const schemas = [
    createTechArticleSchema("/technology", {
      headline: t('headline'),
      description: t('description'),
      image: "/og/technology.jpg",
      datePublished: "2024-01-01",
      dateModified: "2024-12-15",
    }),
    createFAQSchema(faq),
    techItemListSchema,
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <TechnologyHub locale={locale} faq={faq} />
    </>
  )
}
