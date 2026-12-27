// Centralized Metadata Generation for Next.js
// Single source of truth for all page metadata

import { isDocsPath } from "@/i18n/docs-path"
import { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import { locales, localeConfig, type Locale } from "@/lib/i18n-seo"
import type { PageSEOConfig } from "./types"

const BASE_URL = siteConfig.siteUrl

// Open Graph locale codes (ISO 639-1 + ISO 3166-1) per Facebook/OG spec
const OG_LOCALES: Record<string, string> = {
  en: 'en_US',
  ru: 'ru_RU',
  'zh-cn': 'zh_CN',
  'zh-tw': 'zh_TW',
  tr: 'tr_TR',
  'ko-kr': 'ko_KR',
  es: 'es_ES',
  'pt-br': 'pt_BR',
  ja: 'ja_JP',
  de: 'de_DE',
  fr: 'fr_FR',
  it: 'it_IT',
}

/**
 * Get OG locale string for a given app locale.
 * Falls back to en_US for unknown locales.
 */
export function getOgLocale(locale: string): string {
  return OG_LOCALES[locale] || 'en_US'
}

// These tools publish complete translations across the supported locales.
const translatedDeveloperRoutes: ReadonlySet<string> = new Set([
  "/developers", "/build", "/build/playground", "/build/services", "/build/quickstart",
  "/build/ergo-connect", "/build/agent-payments", "/build/agent-payments/quickstart",
  "/build/agent-payments/policy-playground", "/build/agent-payments/wallet-agent-runner",
  "/agents/registry", "/agent-economy/proofs",
])

// Everything a visitor reads on these pages exists in every language.
const translatedPages: ReadonlySet<string> = new Set([
  ...translatedDeveloperRoutes,
  "/", "/agent-economy", "/agent-economy/architecture", "/agent-economy/projects", "/agent-economy/status", "/agent-economy/vs", "/compare", "/demos", "/ecosystem", "/faq", "/hodlers", "/infographics", "/learn", "/learn/ergoscript", "/miners",
  "/start", "/start/community", "/start/comparison", "/start/introduction", "/technology", "/topics", "/use", "/wallet",
])
const partlyTranslated: ReadonlySet<string> = new Set(["/ecosystem/grants", "/topics/agent-economy"])

/** The language versions of these pages are canonical, so the sitemaps list each of them. */
export function isTranslated(path: string): boolean {
  if (partlyTranslated.has(path)) return false
  return translatedPages.has(path) || /^\/(?:compare|ecosystem|technology|topics|use)\/[\w-]+$/.test(path)
}

function isEnglishOnly(path: string): boolean {
  if (translatedPages.has(path)) return false
  return isDocsPath(path) || /^\/(?:legal|agents|jobs)(?:\/|$)|^\/agent-economy\//.test(path)
}

/**
 * Generate locale-aware canonical URL
 */
export function getCanonicalUrl(path: string, locale: string): string {
  if (locale === 'en' || isEnglishOnly(path)) {
    return `${BASE_URL}${path}`
  }
  return `${BASE_URL}/${locale}${path === "/" ? "" : path}`
}

/** Only publish equivalents that render translated content. */
export function getAlternates(path: string, locale: string, translated: readonly Locale[] = locales) {
  const available = isEnglishOnly(path) ? ["en"] as const : translated
  const localized = available.some(language => language === locale)
  const canonical = getCanonicalUrl(path, localized ? locale : "en")
  if (!localized || available.length === 1) return { canonical }

  const languages: Record<string, string> = {}
  for (const language of available) {
    languages[localeConfig[language].hreflang] = getCanonicalUrl(path, language)
  }
  languages["x-default"] = getCanonicalUrl(path, "en")
  return { canonical, languages }
}

/**
 * Creates standardized Next.js Metadata object
 * Use this in all page.tsx files for consistent SEO
 */
function createMetadata(config: PageSEOConfig): Metadata {
  const {
    title,
    description,
    path,
    ogImage,
    keywords = [],
    noIndex = false,
    locale = "en_US",
    type = "website",
    publishedTime,
    modifiedTime,
    authors = ["Ergo Blockchain"],
    section,
  } = config

  const url = `${BASE_URL}${path}`
  const imageUrl = ogImage 
    ? (ogImage.startsWith("http") ? ogImage : `${BASE_URL}${ogImage.startsWith("/") ? "" : "/"}${ogImage}`)
    : `${BASE_URL}/og/general.jpg`

  const metadata: Metadata = {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    authors: authors.map(name => ({ name })),
    creator: "Ergo Blockchain",
    publisher: "Ergo Blockchain",
    
    alternates: {
      canonical: url,
    },
    
    openGraph: {
      title,
      description,
      url,
      siteName: "Ergo Blockchain",
      locale,
      type: type as "website" | "article",
      images: [{
        url: imageUrl,
        width: 1200,
        height: 630,
        alt: title,
      }],
      ...(type === "article" && {
        publishedTime,
        modifiedTime,
        authors,
        section,
      }),
    },
    
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    
    robots: noIndex 
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
  }

  return metadata
}

/** The beginning of a text as a page description: whole sentences if they fit, otherwise whole words. */
export function describe(text: string, limit = 160): string {
  const flat = text.replace(/\s+/g, " ").trim()
  if (flat.length <= limit) return flat
  const start = flat.slice(0, limit)
  const sentence = Math.max(...[". ", "! ", "? "].map((end) => start.lastIndexOf(end)), ...["。", "！", "？"].map((end) => start.lastIndexOf(end)))
  if (sentence >= limit / 2) return start.slice(0, sentence + 1)
  const word = start.slice(0, limit - 1).lastIndexOf(" ")
  return `${start.slice(0, word >= limit / 2 ? word : limit - 1)}…`
}

/**
 * Creates metadata for blog articles
 */
export function createBlogMetadata(
  slug: string,
  title: string,
  description: string,
  ogImage?: string,
  publishedTime?: string,
  keywords: string[] = []
): Metadata {
  return createMetadata({
    title,
    description,
    path: `/blog/${slug}`,
    ogImage: ogImage || `/og/${slug}.jpg`,
    keywords,
    type: "article",
    ...(publishedTime && { publishedTime }),
    section: "Technology",
  })
}

/**
 * Creates metadata for hub/collection pages.
 * Pass the locale only when the page text is translated: the page then gets its own
 * canonical address and language versions. Without it the English page is canonical.
 */
export function createHubMetadata(
  path: string,
  title: string,
  description: string,
  ogImage?: string,
  keywords: string[] = [],
  locale?: string
): Metadata {
  const metadata = createMetadata({
    title,
    description,
    path,
    ...(ogImage && { ogImage }),
    keywords,
    type: "website",
  })
  if (!locale) return metadata

  const alternates = getAlternates(path, locale)
  return {
    ...metadata,
    alternates,
    openGraph: { ...metadata.openGraph, url: alternates.canonical, locale: getOgLocale(locale) },
  }
}
