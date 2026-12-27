import type { InfographicCategory, InfographicLevel, InfographicMeta } from "@/types/infographic"

/** The part of an infographic that a gallery needs. The full texts stay on the detail pages. */
export type InfographicCard = Pick<
  InfographicMeta,
  "slug" | "title" | "shortDescription" | "category" | "level" | "tags" | "previewImageUrl" | "fullImageUrl" | "imageAlt" | "publishDate"
>

export type InfographicSort = "newest" | "popular" | "alphabetical"

export function toInfographicCard(item: InfographicMeta): InfographicCard {
  const { slug, title, shortDescription, category, level, tags, previewImageUrl, fullImageUrl, imageAlt, publishDate } = item
  return { slug, title, shortDescription, category, level, tags, previewImageUrl, fullImageUrl, imageAlt, publishDate }
}

// "Popular" is a curated order: introductions first, then narratives, comparisons and single technologies.
const CATEGORY_RANK: Partial<Record<InfographicCategory, number>> = {
  "ergo-overview": 3,
  "vc-chains-narratives": 2,
  "comparisons-matrices": 1,
}
const LEVEL_RANK: Record<InfographicLevel, number> = { beginner: 2, intermediate: 1, advanced: 0 }

export function filterInfographics<T extends InfographicCard>(
  items: readonly T[],
  { category = "all", search = "", sort = "newest" }: { category?: string; search?: string; sort?: InfographicSort },
): T[] {
  const needle = search.trim().toLowerCase()
  const newestFirst = (a: T, b: T) => b.publishDate.localeCompare(a.publishDate)
  return items
    .filter((item) => category === "all" || item.category === category)
    .filter((item) => !needle || [item.title, item.shortDescription, ...item.tags].some((text) => text.toLowerCase().includes(needle)))
    .sort((a, b) => {
      if (sort === "alphabetical") return a.title.localeCompare(b.title)
      if (sort === "newest") return newestFirst(a, b)
      return (CATEGORY_RANK[b.category] ?? 0) - (CATEGORY_RANK[a.category] ?? 0) || LEVEL_RANK[b.level] - LEVEL_RANK[a.level] || newestFirst(a, b)
    })
}

const SITE = "https://www.ergoblockchain.org"

/** Snippets for other sites. Addresses are absolute and point back to the page of the infographic. */
export function infographicEmbed({ slug, imageAlt, fullImageUrl }: Pick<InfographicMeta, "slug" | "imageAlt" | "fullImageUrl">) {
  const page = `${SITE}/infographics/${slug}?utm_source=embed&utm_medium=referral`
  const image = `${SITE}${fullImageUrl}`
  const alt = imageAlt.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")
  return {
    html: `<a href="${page.replace(/&/g, "&amp;")}" target="_blank" rel="noopener noreferrer">
  <img
    src="${image}"
    alt="${alt}"
    style="max-width:100%; height:auto; border:0;"
    loading="lazy"
  />
</a>
<p style="font-size:12px; color:#888;">
  Source: <a href="${page.replace(/&/g, "&amp;")}" target="_blank" rel="noopener noreferrer">ergoblockchain.org</a>
</p>`,
    markdown: `[![${imageAlt.replace(/[[\]]/g, "")}](${image})](${page})

_Source: [ergoblockchain.org](${page})_`,
  }
}
