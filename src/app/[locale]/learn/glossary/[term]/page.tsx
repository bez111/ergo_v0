import { ClientMessages } from "@/components/i18n/client-messages"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getMessages } from 'next-intl/server'
import { siteConfig } from "@/config/site-config"
import { glossaryCategories,glossaryTerms,getTermBySlug } from "@/data/glossary"
import { topics } from "@/data/topics"
import { rankByTags } from "@/lib/rank-by-tags"
import { questionsForTerm,relatedInfographics,relatedPosts } from "@/lib/related-content"
import { getLocalizedGlossaryTerm,type GlossaryTermsTranslations } from "@/data/glossary-i18n"
import { GlossaryTermClient } from "./GlossaryTermClient"
import { createTechArticleSchema,getCanonicalUrl,getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { selectPrebuildParams } from "@/lib/build-surface"

interface Props {
  params: Promise<{ term: string; locale: string }>
}

// Generate static params for all glossary terms
export async function generateStaticParams() {
  return selectPrebuildParams("glossary", glossaryTerms, (term) => ({ term: term.slug }))
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const baseTerm = getTermBySlug(params.term)

  if (!baseTerm) {
    return { title: "Term Not Found", description: "The requested glossary term could not be found." }
  }

  // Get translations for non-English locales
  let term = baseTerm
  if (params.locale !== 'en') {
    try {
      const messages = await getMessages({ locale: params.locale }) as { glossaryTerms?: GlossaryTermsTranslations }
      term = getLocalizedGlossaryTerm(baseTerm, messages?.glossaryTerms)
    } catch {
      // Fallback to English
    }
  }

  const origin = siteConfig.siteUrl
  const path = `/learn/glossary/${term.slug}`
  const contentLocale = term === baseTerm ? "en" : params.locale
  const url = getCanonicalUrl(path, contentLocale)
  const title = term.seoTitle || `What is ${term.term}? | Ergo Glossary`
  const description = term.seoDescription || term.shortDefinition

  return {
    title,
    description,
    keywords: term.keywords,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Ergo Blockchain",
      title,
      description,
      images: [{ url: `${origin}/og/glossary.jpg`, width: 1200, height: 630, alt: `${term.term} - Ergo Glossary` }],
      locale: getOgLocale(contentLocale),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${origin}/og/glossary.jpg`],
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
  }
}

export default async function GlossaryTermPage(props: Props) {
  const params = await props.params
  const baseTerm = getTermBySlug(params.term)

  if (!baseTerm) {
    notFound()
  }

  // Get translations for non-English locales
  let term = baseTerm
  if (params.locale !== 'en') {
    try {
      const messages = await getMessages({ locale: params.locale }) as { glossaryTerms?: GlossaryTermsTranslations }
      term = getLocalizedGlossaryTerm(baseTerm, messages?.glossaryTerms)
    } catch {
      // Fallback to English
    }
  }

  const origin = siteConfig.siteUrl
  const url = `/learn/glossary/${term.slug}`

  // DefinedTerm schema (special type, kept structured)
  const definedTermSchema = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    "@id": `${origin}${url}#term`,
    name: term.term,
    description: term.definition,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      "@id": `${origin}/learn/glossary#glossary`,
      name: "Ergo Blockchain Glossary",
    },
  }

  const schemas = [
    definedTermSchema,
    createTechArticleSchema(url, {
      headline: `What is ${term.term}?`,
      description: term.shortDefinition,
      datePublished: term.publishDate,
      dateModified: term.updatedDate || term.publishDate,
      keywords: term.keywords,
      proficiencyLevel: term.difficulty === 'beginner' ? 'Beginner' : 
                        term.difficulty === 'intermediate' ? 'Intermediate' : 'Advanced',
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={params.locale} pick={["glossaryTermPage"]}>
        <GlossaryTermClient
          term={term}
          category={glossaryCategories[term.category]}
          infographics={await relatedInfographics(term.relatedTags, 4, params.locale)}
          posts={relatedPosts(term.relatedTags, 4)}
          questions={questionsForTerm(term, 4)}
          topics={rankByTags(topics, term.relatedTags, (topic) => topic.relatedTags, () => 0)
            .slice(0, 3)
            .map(({ slug, title, subtitle }) => ({ slug, title, subtitle }))}
          otherTerms={glossaryTerms
            .filter((item) => item.slug !== term.slug)
            .sort((a, b) => Number(b.category === term.category) - Number(a.category === term.category))
            .slice(0, 6)
            .map(({ slug, term: name }) => ({ slug, term: name }))}
        />
      </ClientMessages>
    </>
  )
}
