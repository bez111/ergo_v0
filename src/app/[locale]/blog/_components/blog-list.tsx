"use client"

import { useEffect, useMemo, useState } from "react"
import { BookOpen, Brain, Code2, Cog, Coins, Eye, Hammer, Network, Search, Shield } from "lucide-react"
import type { BlogPost } from "../_lib/blog-data"
import { BlogCard } from "./blog-card"

const ICONS: Record<string, typeof BookOpen> = {
  Technology: Cog,
  Developer: Code2,
  DeFi: Coins,
  Privacy: Shield,
  Ecosystem: Network,
  Vision: Eye,
  Philosophy: Brain,
  "Build Log": Hammer,
}

type Sort = "newest" | "shortest"

/** All articles with filters. The first render shows everything, so the page works without JavaScript. */
export function BlogList({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [sort, setSort] = useState<Sort>("newest")

  // Links such as /blog?cat=Technology&q=autolykos stay valid.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setQuery(params.get("q") ?? "")
    setCategory(params.get("cat") ?? "")
    if (params.get("sort") === "shortest") setSort("shortest")
  }, [])

  function update(next: { query?: string; category?: string; sort?: Sort }) {
    const values = { query, category, sort, ...next }
    setQuery(values.query)
    setCategory(values.category)
    setSort(values.sort)

    const url = new URL(window.location.href)
    const params: [string, string][] = [["q", values.query], ["cat", values.category], ["sort", values.sort === "newest" ? "" : values.sort]]
    for (const [name, value] of params) {
      if (value) url.searchParams.set(name, value)
      else url.searchParams.delete(name)
    }
    window.history.replaceState(null, "", url)
  }

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const post of posts) counts.set(post.category, (counts.get(post.category) ?? 0) + 1)
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [posts])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return posts
      .filter((post) => !category || post.category === category)
      .filter((post) => !needle || [post.title, post.excerpt, ...(post.tags ?? [])].some((text) => text.toLowerCase().includes(needle)))
      .sort((a, b) => (sort === "shortest" ? a.readTime - b.readTime : 0) || b.date.localeCompare(a.date))
  }, [posts, query, category, sort])

  const field = "h-9 rounded-xl border border-white/10 bg-black text-sm text-white transition-colors focus:border-orange-400/60 focus:outline-none"

  return (
    <>
      <div className="sticky top-14 z-30 flex flex-col gap-2 bg-black/70 py-2 backdrop-blur-sm sm:flex-row sm:items-center sm:gap-3" role="group" aria-label="Blog filters">
        <ul className="scrollbar-none flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {[["", posts.length] as const, ...categories].map(([name, count]) => {
            const Icon = ICONS[name] ?? BookOpen
            const active = category === name
            return (
              <li key={name} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ category: name })}
                  className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-sm transition-colors ${
                    active ? "border-orange-500 bg-orange-500 text-black" : "border-white/10 bg-black text-white/90 hover:border-orange-400/40"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {name || "All"}
                  <span className={active ? "text-black/80" : "text-neutral-400"}>{count}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-2">
          <select value={sort} onChange={(event) => update({ sort: event.target.value as Sort })} aria-label="Sort articles" className={`${field} px-3`}>
            <option value="newest">Newest</option>
            <option value="shortest">Shortest read</option>
          </select>
          <div className="relative flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/70" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => update({ query: event.target.value })}
              placeholder="Search articles"
              aria-label="Search articles"
              className={`${field} w-full pl-9 pr-3 placeholder:text-white/60 sm:w-56`}
            />
          </div>
        </div>
      </div>

      <section className="mt-8" aria-labelledby="blog-results">
        <div className="mb-8 flex items-baseline gap-4">
          <h2 id="blog-results" className="text-3xl font-bold text-white">
            {query.trim() ? "Search Results" : category ? `${category} Articles` : "Latest Articles"}
          </h2>
          <p role="status" className="text-sm text-neutral-400">
            {visible.length} {visible.length === 1 ? "article" : "articles"}
          </p>
        </div>

        {visible.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((post) => <BlogCard key={post.id} post={post} />)}
          </div>
        ) : (
          <div className="py-12 text-center">
            <BookOpen className="mx-auto mb-4 h-16 w-16 text-neutral-500" aria-hidden="true" />
            <p className="mb-4 text-xl font-semibold text-neutral-300">No articles found</p>
            <button type="button" onClick={() => update({ query: "", category: "" })} className="text-orange-400 transition-colors hover:text-orange-300">
              Clear all filters
            </button>
          </div>
        )}
      </section>
    </>
  )
}
