import "server-only"
import { getTranslations } from "next-intl/server"
import { blogPosts, type BlogPost } from "@/app/[locale]/blog/_lib/blog-data"
import type { PostCard } from "@/components/related-cards"
import type { RelatedQuestion } from "@/components/seo/RelatedQuestions"
import { devPatterns } from "@/data/dev-patterns"
import type { GlossaryTerm } from "@/data/glossary"
import { infographics } from "@/data/infographics"
import { questions } from "@/data/questions"
import { getTechnologyBySlug } from "@/data/technology-topics"
import { toInfographicCard, type InfographicCard } from "@/lib/infographics"
import { rankByTags } from "@/lib/rank-by-tags"

// These lookups read every content file, so they run on the server. Pages pass the few results on to the browser.

const newestFirst = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date)

function toPostCard({ slug, title, excerpt, date, readTime, image }: BlogPost): PostCard {
  return { slug, title, excerpt, date, readTime, image }
}

export function relatedPosts(tags: readonly string[], limit: number): PostCard[] {
  return rankByTags(blogPosts, tags, (post) => post.tags ?? [], newestFirst).slice(0, limit).map(toPostCard)
}

export function postsBySlug(slugs: readonly string[]): PostCard[] {
  return slugs.flatMap((slug) => blogPosts.find((post) => post.slug === slug) ?? []).map(toPostCard)
}

export async function relatedInfographics(tags: readonly string[], limit: number, locale: string): Promise<InfographicCard[]> {
  const t = await getTranslations({ locale, namespace: "infographicItems" })
  return rankByTags(infographics, tags, (item) => item.tags, (a, b) => b.publishDate.localeCompare(a.publishDate))
    .slice(0, limit)
    .map((item) => ({
      ...toInfographicCard(item),
      title: t(`${item.slug}.title`),
      shortDescription: t(`${item.slug}.shortDescription`),
    }))
}

export function questionsForTerm(term: GlossaryTerm, limit: number): RelatedQuestion[] {
  return rankByTags(questions, [term.term, ...term.keywords, ...term.relatedTags], (item) => [item.query, ...(item.keyPoints ?? [])], (a, b) => a.priority - b.priority)
    .slice(0, limit)
    .map(({ slug, query, shortAnswer, category, intent }) => ({ slug, query, shortAnswer, category, intent }))
}

export function postsForTechnology(slug: string, limit: number): PostCard[] {
  const topic = getTechnologyBySlug(slug)
  return topic ? relatedPosts([topic.title, topic.shortTitle ?? "", topic.slug, ...topic.keywords], limit) : []
}

export function patternsForTechnology(slug: string, limit: number) {
  const wanted = getTechnologyBySlug(slug)?.relatedPatterns ?? []
  return wanted.flatMap((name) => devPatterns.find((pattern) => pattern.slug === name) ?? []).slice(0, limit)
}
