// Sitemap utilities for multilingual support
import { isDocsPath } from '@/i18n/docs-path'
import { locales, type Locale } from '@/i18n/locales'
import { siteConfig } from '@/config/site-config'
import { isTranslated } from '@/lib/seo/metadata'
import { shouldNoIndex } from '@/lib/seo/noindex-config'

export type SitemapLocale = Locale

const BASE_URL = siteConfig.siteUrl

interface PageConfig {
  url: string
  priority?: number
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never'
  lastmod?: string
}

/**
 * Get full URL with locale prefix
 */
function getLocalizedUrl(path: string, locale: SitemapLocale): string {
  if (locale === 'en' || isDocsPath(path)) {
    return `${BASE_URL}${path}`
  }
  return `${BASE_URL}/${locale}${path === "/" ? "" : path}`
}

/**
 * Generate xhtml:link elements for hreflang
 */
function generateHreflangLinks(path: string): string {
  if (isDocsPath(path)) return ''
  const links = locales.map(locale => {
    const href = getLocalizedUrl(path, locale)
    const hreflang = Intl.getCanonicalLocales(locale)[0]
    return `      <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`
  })
  
  // Add x-default pointing to English version
  links.push(`      <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}${path}"/>`)
  
  return links.join('\n')
}

/**
 * Generate a single URL entry with all localized versions
 */
function generateMultilingualUrlEntry(page: PageConfig): string {
  if (isDocsPath(page.url)) return generateCanonicalUrlEntry(page)
  const entries: string[] = []
  const priority = page.priority ?? 0.8
  const changefreq = page.changefreq ?? 'weekly'
  
  for (const locale of locales) {
    const loc = getLocalizedUrl(page.url, locale)
    entries.push(`  <url>
    <loc>${loc}</loc>${page.lastmod ? `
    <lastmod>${escapeXml(page.lastmod)}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
${generateHreflangLinks(page.url)}
  </url>`)
  }
  
  return entries.join('\n')
}

function normalizePath(path: string): string {
  return path.startsWith('/') ? path : `/${path}`
}

function canonicalLoc(path: string): string {
  return `${BASE_URL}${normalizePath(path)}`
}

function absoluteLoc(path: string): string {
  return /^https?:\/\//.test(path) ? path : `${BASE_URL}${normalizePath(path)}`
}

/**
 * Generate a single canonical URL entry. Use this for submitted sitemaps:
 * localized pages may still expose hreflang in page metadata, but the sitemap
 * should only submit self-canonical, indexable URLs.
 */
function generateCanonicalUrlEntry(page: PageConfig): string {
  const priority = page.priority ?? 0.8
  const changefreq = page.changefreq ?? 'weekly'

  return `  <url>
    <loc>${escapeXml(canonicalLoc(page.url))}</loc>${page.lastmod ? `
    <lastmod>${escapeXml(page.lastmod)}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
}

/** Submit localized URLs only for routes with verified, self-canonical translations. */
export function generateCanonicalSitemap(pages: PageConfig[]): string {
  const urlEntries = pages.map(page => isTranslated(page.url)
    ? generateMultilingualUrlEntry(page)
    : generateCanonicalUrlEntry(page)).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${pages.some(page => isTranslated(page.url)) ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}>
${urlEntries}
</urlset>`
}

/**
 * Standard headers for sitemap responses
 */
export const sitemapHeaders = {
  'Content-Type': 'application/xml',
  'Cache-Control': 'public, max-age=3600, s-maxage=3600'
}

/**
 * Escape XML special characters
 */
export function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

interface ImageConfig {
  loc: string
  title: string
  caption?: string
}

interface PageWithImage extends PageConfig {
  image?: ImageConfig
}

/**
 * Generate image sitemap with canonical page URLs only.
 */
export function generateCanonicalImageSitemap(pages: PageWithImage[]): string {
  const urlEntries = pages.map(page => {
      const priority = page.priority ?? 0.8
    const changefreq = page.changefreq ?? 'weekly'
    const imageTag = page.image ? `
    <image:image>
      <image:loc>${escapeXml(absoluteLoc(page.image.loc))}</image:loc>
      <image:title>${escapeXml(page.image.title)}</image:title>${page.image.caption ? `
      <image:caption>${escapeXml(page.image.caption)}</image:caption>` : ''}
    </image:image>` : ''

    return `  <url>
    <loc>${escapeXml(canonicalLoc(page.url))}</loc>${page.lastmod ? `
    <lastmod>${escapeXml(page.lastmod)}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${imageTag}
  </url>`
  }).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries}
</urlset>`
}

interface BlogPostConfig {
  url: string
  title: string
  date: string
  lastmod?: string
  priority?: number
}

/**
 * Generate canonical blog sitemap. The blog article pages currently canonicalize
 * to the root English slug, so the submitted sitemap should do the same.
 */
export function generateCanonicalBlogSitemap(posts: BlogPostConfig[]): string {
  const entries = posts.map(post => `  <url>
    <loc>${escapeXml(canonicalLoc(post.url))}</loc>
    <lastmod>${post.lastmod || post.date}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${post.priority ?? 0.8}</priority>
    <news:news>
      <news:publication>
        <news:name>Ergo Platform</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${post.date}</news:publication_date>
      <news:title>${escapeXml(post.title)}</news:title>
    </news:news>
  </url>`).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${entries}
</urlset>`
}

/**
 * Filter out pages that should not be indexed (noindex)
 * Use this before generating sitemaps to exclude deep/technical pages
 */
export function filterIndexablePages<T extends { url: string }>(pages: T[]): T[] {
  return pages.filter(page => !shouldNoIndex(page.url))
}
