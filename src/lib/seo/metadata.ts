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
export const translatedDeveloperRoutes: ReadonlySet<string> = new Set([
  "/developers", "/build", "/build/playground", "/build/services", "/build/quickstart",
  "/build/ergo-connect", "/build/agent-payments", "/build/agent-payments/quickstart",
  "/build/agent-payments/policy-playground", "/build/agent-payments/wallet-agent-runner",
  "/agents/registry", "/agent-economy/proofs",
])

function isEnglishOnly(path: string): boolean {
  if (translatedDeveloperRoutes.has(path)) return false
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
export function createMetadata(config: PageSEOConfig): Metadata {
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
    authors = ["Ergo Platform"],
    section,
  } = config

  const url = `${BASE_URL}${path}`
  const imageUrl = ogImage 
    ? (ogImage.startsWith("http") ? ogImage : `${BASE_URL}${ogImage.startsWith("/") ? "" : "/"}${ogImage}`)
    : `${BASE_URL}/og/homepage.jpg`

  const metadata: Metadata = {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    authors: authors.map(name => ({ name })),
    creator: "Ergo Platform",
    publisher: "Ergo Platform",
    
    alternates: {
      canonical: url,
    },
    
    openGraph: {
      title,
      description,
      url,
      siteName: "Ergo Platform",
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
      creator: "@ergoplatform",
      site: "@ergoplatform",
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

/**
 * Creates metadata for technology pages
 */
export function createTechnologyMetadata(
  slug: string,
  title: string,
  description: string,
  ogImage?: string,
  keywords: string[] = []
): Metadata {
  return createMetadata({
    title: `${title} | Ergo`,
    description,
    path: `/technology/${slug}`,
    ogImage: ogImage || `/og/technology.jpg`,
    keywords: ["Ergo", "blockchain", ...keywords],
    type: "article",
  })
}

/**
 * Creates metadata for use case pages
 */
export function createUseCaseMetadata(
  slug: string,
  title: string,
  description: string,
  ogImage?: string,
  keywords: string[] = []
): Metadata {
  return createMetadata({
    title: `${title} | Ergo`,
    description,
    path: `/use/${slug}`,
    ogImage: ogImage || `/og-${slug}.png`,
    keywords: ["Ergo", "use case", ...keywords],
    type: "website",
  })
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
 * Creates metadata for hub/collection pages
 */
export function createHubMetadata(
  path: string,
  title: string,
  description: string,
  ogImage?: string,
  keywords: string[] = []
): Metadata {
  return createMetadata({
    title,
    description,
    path,
    ...(ogImage && { ogImage }),
    keywords,
    type: "website",
  })
}

export default createMetadata
