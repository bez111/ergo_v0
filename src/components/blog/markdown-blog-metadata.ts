import "server-only"
import { locales } from "@/lib/i18n-seo"
import { loadArticle } from "./markdown-article"
import type { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import { getAlternates, getOgLocale } from "@/lib/seo"

const ORIGIN = siteConfig.siteUrl

/**
 * Build Next.js Metadata for a blog post sourced from src/content/blog/<slug>.md.
 * Pulls SEO title, meta description, OG tags, dates and keywords from the
 * article front-matter so the page.tsx for a route stays a one-liner.
 *
 * Pass a `fallbackImage` for OpenGraph if the route has a curated cover.
 */
export async function buildBlogMetadata(opts: {
  slug: string
  locale: string
  fallbackImage?: string
}): Promise<Metadata> {
  const versions = await Promise.all(locales.map(async language => {
    const article = await loadArticle(opts.slug, language)
    return { language, article }
  }))
  const available = versions.filter(({ language, article }) => article.locale === language).map(({ language }) => language)
  const { frontMatter: fm, locale } = versions.find(({ language }) => language === opts.locale)?.article ?? versions[0]!.article
  const path = `/blog/${opts.slug}`
  const title = fm.seo_title ?? fm.title ?? opts.slug
  const description = fm.meta_description ?? fm.excerpt ?? ""
  const image = opts.fallbackImage ?? `/og/blog/${opts.slug}.jpg`
  const datePublished = fm.date_published

  const alternates = getAlternates(path, opts.locale, available)
  return {
    title,
    description,
    alternates,
    keywords: fm.target_keywords ?? fm.tags,
    openGraph: {
      type: "article",
      url: alternates.canonical,
      siteName: "Ergo Blockchain",
      title,
      description,
      images: [{ url: `${ORIGIN}${image}`, width: 1200, height: 630, alt: title }],
      locale: getOgLocale(locale),
      publishedTime: datePublished ? `${datePublished}T00:00:00Z` : undefined,
      modifiedTime: fm.date_modified ? `${fm.date_modified}T00:00:00Z` : undefined,
      authors: fm.author ? [fm.author] : undefined,
      tags: fm.tags,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`${ORIGIN}${image}`],
      site: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
  }
}
