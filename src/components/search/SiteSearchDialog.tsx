"use client"

import { useLocale, useTranslations } from "next-intl"
import { useRouter } from "next/navigation"
import { type FormEvent, type KeyboardEvent, type ReactNode, useDeferredValue, useEffect, useMemo, useRef, useState } from "react"
import {
  Blocks, BookOpen, Clock, Code, FileText, Globe, HelpCircle, Image as ImageIcon, Layers, Lightbulb, Map as MapIcon, Search, Trash2, X,
  type LucideIcon,
} from "lucide-react"
import { useSearchHistory } from "@/hooks/use-search-history"
import { Link, getPathname } from "@/i18n/navigation"
import { searchSite, type SearchItem, type SearchItemType } from "@/lib/site-search/match"

const TYPE_STYLE: Record<SearchItemType, { icon: LucideIcon; color: string }> = {
  page: { icon: Globe, color: "text-slate-300" },
  docs: { icon: FileText, color: "text-blue-400" },
  blog: { icon: BookOpen, color: "text-green-400" },
  glossary: { icon: Lightbulb, color: "text-yellow-400" },
  playbook: { icon: MapIcon, color: "text-emerald-400" },
  pattern: { icon: Code, color: "text-violet-400" },
  topic: { icon: Layers, color: "text-sky-400" },
  question: { icon: HelpCircle, color: "text-pink-400" },
  infographic: { icon: ImageIcon, color: "text-amber-400" },
  project: { icon: Blocks, color: "text-orange-300" },
}

const MAX_RESULTS = 50

const indexes = new Map<string, Promise<SearchItem[]>>()

function loadIndex(locale: string): Promise<SearchItem[]> {
  let index = indexes.get(locale)
  if (!index) {
    index = fetch(`/api/site-search/${locale}`).then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return ((await response.json()) as { items: SearchItem[] }).items
    })
    index.catch(() => indexes.delete(locale))
    indexes.set(locale, index)
  }
  return index
}

function highlight(text: string, query: string): ReactNode {
  const words = query.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  if (!words.length) return text
  const pattern = new RegExp(`(${words.join("|")})`, "giu")
  // A capture group puts every match at an odd position.
  return text.split(pattern).map((part, i) =>
    i % 2 ? <mark key={i} className="rounded bg-orange-400/40 px-0.5 text-orange-200">{part}</mark> : part,
  )
}

export default function SiteSearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const locale = useLocale()
  const t = useTranslations()
  const labels = useTranslations("interfaceLabels")
  const popular = labels("popularSearches").split(", ")
  const typeNames: Record<SearchItemType, string> = {
    page: labels("pages"),
    docs: t("navigation.docs"),
    blog: t("navigation.blog"),
    glossary: t("navigation.glossary"),
    playbook: t("navigation.playbooks"),
    pattern: t("footer.patterns"),
    topic: t("navigation.topics"),
    question: t("navigation.q&a hub"),
    infographic: t("navigation.infographics"),
    project: t("navigation.ecosystem"),
  }
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const [type, setType] = useState<SearchItemType | null>(null)
  const [index, setIndex] = useState<SearchItem[] | "loading" | "failed">("loading")
  const { searchHistory, addToHistory, clearHistory } = useSearchHistory()
  const deferredQuery = useDeferredValue(query.trim())
  const resultsPage = `${getPathname({ locale, href: "/search" })}?q=${encodeURIComponent(query.trim())}`

  useEffect(() => {
    const dialog = dialogRef.current
    const trigger = document.activeElement
    dialog?.showModal()
    inputRef.current?.focus()
    return () => {
      dialog?.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus()
    }
  }, [])

  useEffect(() => {
    let current = true
    loadIndex(locale).then(
      (items) => { if (current) setIndex(items) },
      () => { if (current) setIndex("failed") },
    )
    return () => { current = false }
  }, [locale])

  const matches = useMemo(
    () => (Array.isArray(index) && deferredQuery ? searchSite(deferredQuery, index) : []),
    [index, deferredQuery],
  )
  const types = useMemo(() => [...new Set(matches.map((item) => item.type))], [matches])
  const results = (type && types.includes(type) ? matches.filter((item) => item.type === type) : matches).slice(0, MAX_RESULTS)
  const active = Math.min(selected, results.length - 1)

  function search(next: string) {
    setQuery(next)
    setSelected(0)
    setType(null)
    inputRef.current?.focus()
  }

  function select(next: number) {
    const bounded = Math.max(0, Math.min(next, results.length - 1))
    setSelected(bounded)
    listRef.current?.children[bounded]?.scrollIntoView({ block: "nearest" })
  }

  function onKeyDown(event: KeyboardEvent) {
    // The browser's own Escape in a search field only clears the text.
    if (event.key === "Escape") {
      event.preventDefault()
      onClose()
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    select(active + (event.key === "ArrowDown" ? 1 : -1))
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!query.trim()) return
    addToHistory(query.trim())
    const chosen = results[active]
    // Without an index the results page still answers: it searches on the server.
    const target = chosen ? getPathname({ locale, href: chosen.href }) : resultsPage
    onClose()
    // The router does not tell the page that only the part after # has changed.
    if (target.includes("#")) window.location.assign(target)
    else router.push(target)
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
      aria-label={t("common.search")}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto border-0 bg-transparent p-3 text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="mx-auto mt-12 flex max-h-[calc(100dvh-5rem)] w-full max-w-3xl flex-col rounded-2xl border border-neutral-800 bg-[#101217] shadow-2xl sm:mt-24 sm:max-h-[75dvh]">
        <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b border-neutral-700 p-4 sm:px-6">
          <Search className="size-5 shrink-0 text-gray-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setSelected(0) }}
            onKeyDown={onKeyDown}
            aria-label={t("common.search")}
            placeholder={t("common.searchPlaceholder")}
            className="min-w-0 flex-1 border-none bg-transparent text-lg font-medium text-gray-200 outline-none placeholder:text-gray-400 [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-white/5 hover:text-orange-400"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </form>

        <div className="overflow-y-auto overscroll-contain">
          {!query.trim() ? (
            <div className="space-y-6 p-4 sm:p-6">
              {searchHistory.length > 0 && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-300">
                      <Clock className="size-4" aria-hidden="true" /> {labels("recent")}
                    </h2>
                    <button type="button" onClick={clearHistory} className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-300">
                      <Trash2 className="size-3" aria-hidden="true" /> {labels("clear")}
                    </button>
                  </div>
                  <Suggestions items={searchHistory} onPick={search} />
                </section>
              )}
              <section>
                <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-300">
                  <Search className="size-4" aria-hidden="true" /> {labels("popular")}
                </h2>
                <Suggestions items={popular} onPick={search} />
              </section>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2 border-b border-neutral-700 px-4 py-3 text-sm text-gray-400 sm:px-6">
                <span role="status">
                  {index === "loading" ? t("common.loading")
                    : index === "failed" ? t("common.error")
                    : matches.length ? `${labels("matches")} · ${matches.length}` : t("search.noResults")}
                </span>
                {types.length > 1 && types.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={type === name}
                    onClick={() => { setType(type === name ? null : name); setSelected(0) }}
                    className={`rounded-full px-3 py-1 text-xs transition-colors ${type === name ? "bg-orange-400 font-semibold text-black" : "bg-neutral-800 text-gray-300 hover:bg-neutral-700"}`}
                  >
                    {typeNames[name]}
                  </button>
                ))}
              </div>
              {Array.isArray(index) && !matches.length && (
                <div className="p-6"><Suggestions items={popular} onPick={search} /></div>
              )}
              <ul ref={listRef}>
                {results.map((item, i) => {
                  const { icon: Icon, color } = TYPE_STYLE[item.type]
                  const Anchor = item.href.includes("#") ? "a" : Link
                  return (
                    <li key={item.href + item.title}>
                      <Anchor
                        href={Anchor === "a" ? getPathname({ locale, href: item.href }) : item.href}
                        onClick={() => { addToHistory(query.trim()); onClose() }}
                        onMouseEnter={() => setSelected(i)}
                        onFocus={() => setSelected(i)}
                        className={`flex gap-3 border-l-2 px-4 py-3 sm:px-6 ${i === active ? "border-orange-400 bg-orange-400/10" : "border-transparent"}`}
                      >
                        <Icon className={`mt-1 size-4 shrink-0 ${color}`} aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block font-semibold text-gray-100">{highlight(item.title, deferredQuery)}</span>
                          {item.excerpt && (
                            <span className="mt-0.5 line-clamp-2 text-sm text-gray-300">{highlight(item.excerpt, deferredQuery)}</span>
                          )}
                          <span className="mt-1 block truncate text-xs text-gray-400">{item.section} · {item.href}</span>
                        </span>
                      </Anchor>
                    </li>
                  )
                })}
              </ul>
              {(index === "failed" || matches.length > MAX_RESULTS) && (
                <a href={resultsPage} className="block px-6 py-4 text-sm font-semibold text-orange-300 underline">
                  {t("common.search")}: {query.trim()}
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}

function Suggestions({ items, onPick }: { items: readonly string[]; onPick: (query: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPick(item)}
          className="rounded-full bg-neutral-800 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:bg-neutral-700"
        >
          {item}
        </button>
      ))}
    </div>
  )
}
