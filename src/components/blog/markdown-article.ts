import "server-only"
import { cache } from "react"
import fs from "node:fs/promises"
import path from "node:path"
import matter from "gray-matter"

/**
 * Front-matter shape we expect from articles in src/content/blog/<slug>.md.
 * Anything missing falls back to a sensible default — fields are tolerant
 * because the markdown drafts come from outside the codebase.
 */
export interface ArticleFrontMatter {
  title?: string
  slug?: string
  seo_title?: string
  meta_description?: string
  excerpt?: string
  author?: string
  date_published?: string
  date_modified?: string
  status?: string
  tags?: string[]
  target_keywords?: string[]
  /** What the article rests on. Without it the article shows the general links about agent payments. */
  sources?: { title: string; url: string }[]
}

const CONTENT_DIR = path.join(process.cwd(), "src", "content", "blog")

/**
 * Resolve the markdown source for a post in the user's locale.
 *
 *   src/content/blog/<locale>/<slug>.md  ← preferred
 *   src/content/blog/<slug>.md           ← English fallback
 *
 * Translated files preserve the original frontmatter shape; only the
 * `title` / `excerpt` / `meta_description` and body text get localized.
 * Code blocks, URLs, technical terms (Reserve / Note / Tracker / etc.)
 * stay verbatim per the translation script.
 */
export const loadArticle = cache(async (slug: string, locale: string) => {
  const localized = path.join(CONTENT_DIR, locale, `${slug}.md`)
  const fallback = path.join(CONTENT_DIR, `${slug}.md`)
  const fallbackArticle = await readArticleFile(fallback, "en")

  if (locale === "en" || !(await fileExists(localized))) {
    return fallbackArticle
  }

  const localizedArticle = await readArticleFile(localized, locale)
  if (articleTimestamp(fallbackArticle.frontMatter) > articleTimestamp(localizedArticle.frontMatter)) {
    return fallbackArticle
  }

  return localizedArticle
})

const readArticleFile = cache(async (filePath: string, locale: string) => {
  const raw = await fs.readFile(filePath, "utf-8")
  const { data, content } = matter(raw)
  return { frontMatter: data as ArticleFrontMatter, body: content, locale }
})

function articleTimestamp(frontMatter: ArticleFrontMatter): number {
  const raw = frontMatter.date_modified ?? frontMatter.date_published
  if (!raw) return 0

  const parsed = Date.parse(raw)
  return Number.isFinite(parsed) ? parsed : 0
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}
