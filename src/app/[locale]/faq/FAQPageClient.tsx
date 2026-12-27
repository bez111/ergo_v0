"use client"

import { useEffect, useMemo, useState } from "react"
import { useTranslations } from "next-intl"
import {
  ArrowRight, BookOpen, Bot, ChevronDown, Code, Coins, Cpu, Globe, GraduationCap, HelpCircle, Pickaxe, Search, Users, Zap,
} from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { siteConfig } from "@/config/site-config"
import type { FAQItem, FAQLevel } from "@/data/faq"
import { Link } from "@/i18n/navigation"

const ICONS = {
  basics: HelpCircle,
  technology: Cpu,
  gettingStarted: Zap,
  ecosystem: Globe,
  community: Users,
  general: BookOpen,
  economics: Coins,
  wallets: Zap,
  mining: Pickaxe,
} as const

type Category = keyof typeof ICONS

/** "Getting Started" and "technology" are stored as text. The translations use camelCase keys. */
function categoryKey(name: string): Category {
  return name.toLowerCase().replace(/ (\w)/g, (_, letter: string) => letter.toUpperCase()) as Category
}

const chip = (active: boolean) => `inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors ${
  active ? "border-orange-500 bg-orange-500 text-black" : "border-white/15 bg-black/60 text-neutral-300 hover:border-orange-500/50"
}`

export function FAQPageClient({ items }: { items: FAQItem[] }) {
  const t = useTranslations("faqPage")
  const [level, setLevel] = useState<FAQLevel>("beginner")
  const [category, setCategory] = useState<Category | null>(null)
  const [query, setQuery] = useState("")
  const [linked, setLinked] = useState<string | null>(null)

  // Old addresses such as /learn/faq lead here with ?level=technical.
  // The site search leads to one question: /faq#tech-sigmausd.
  useEffect(() => {
    const followAddress = () => {
      const item = items.find(({ id }) => `#${id}` === window.location.hash)
      if (item) {
        setLevel(item.level)
        setCategory(null)
        setQuery("")
        setLinked(item.id)
      } else if (new URLSearchParams(window.location.search).get("level") === "technical") {
        setLevel("technical")
      }
    }
    followAddress()
    window.addEventListener("hashchange", followAddress)
    return () => window.removeEventListener("hashchange", followAddress)
  }, [items])

  useEffect(() => {
    const question = linked && document.getElementById(linked)
    if (!(question instanceof HTMLDetailsElement)) return
    question.open = true
    question.scrollIntoView()
  }, [linked])

  const categories = useMemo(
    () => [...new Set(items.filter((item) => item.level === level).map((item) => categoryKey(item.category)))],
    [items, level],
  )
  const needle = query.trim().toLowerCase()
  const matches = (item: FAQItem) =>
    item.level === level &&
    (!category || categoryKey(item.category) === category) &&
    (!needle || `${item.question}\n${item.answer}`.toLowerCase().includes(needle))
  const found = items.filter(matches).length

  return (
    <BackgroundWrapper>
      <div className="mx-auto max-w-5xl px-4 py-24 text-white sm:px-6 sm:py-32 lg:px-8">
        <div className="mb-10 rounded-2xl border border-white/10 bg-black/60 px-6 py-5 shadow-lg shadow-black/40 backdrop-blur-md md:px-8 md:py-6">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white md:text-4xl">
                {t("title")} <span className="text-orange-400">{t("titleHighlight")}</span>
              </h1>
              <p className="mt-1 text-sm text-neutral-400 md:text-base">{t("subtitle")}</p>
            </div>
            <p className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-black/70 px-3 py-1 text-xs text-neutral-300 md:text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" aria-hidden="true" />
              {t("questionsCount", { count: items.length })}
            </p>
          </div>

          <div className="mb-4 flex gap-2">
            {([["beginner", GraduationCap], ["technical", Code]] as const).map(([name, Icon]) => (
              <button
                key={name}
                type="button"
                aria-pressed={level === name}
                onClick={() => { setLevel(name); setCategory(null) }}
                className={`${chip(level === name)} flex-1 py-3 md:flex-none`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {t(`tabs.${name}`)}
                <span className="text-xs opacity-80">{items.filter((item) => item.level === name).length}</span>
              </button>
            ))}
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
            <input
              type="search"
              placeholder={t("search.placeholder")}
              aria-label={t("search.ariaLabel")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/60 py-3 pl-12 pr-4 text-white transition-colors placeholder:text-neutral-400 focus:border-orange-500/50 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!category} onClick={() => setCategory(null)} className={chip(!category)}>{t("filters.all")}</button>
            {categories.map((name) => {
              const Icon = ICONS[name]
              return (
                <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={chip(category === name)}>
                  <Icon className="h-3 w-3" aria-hidden="true" /> {t(`categories.${name}`)}
                </button>
              )
            })}
          </div>
        </div>

        {/* Every answer is part of the HTML. Filters only hide what does not match. */}
        <noscript><style>{"#faq-answers [hidden]{display:block!important}"}</style></noscript>
        <div id="faq-answers" className="space-y-3">
          {items.map((item) => {
            const key = categoryKey(item.category)
            const Icon = ICONS[key]
            return (
              <details key={item.id} id={item.id} hidden={!matches(item)} className="group scroll-mt-24 rounded-lg border border-white/10 bg-black/80 transition-colors hover:border-orange-500/30">
                <summary className="flex cursor-pointer list-none items-start gap-3 p-5 [&::-webkit-details-marker]:hidden">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/20">
                    <Icon className="h-4 w-4 text-orange-400" aria-hidden="true" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium text-white transition-colors group-hover:text-orange-400">{item.question}</span>
                    <span className="mt-1 block text-xs uppercase tracking-wider text-neutral-400">{t(`categories.${key}`)}</span>
                  </span>
                  <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-neutral-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mx-5 mb-5 whitespace-pre-line border-t border-white/10 pt-3 leading-relaxed text-neutral-300 sm:ml-16">{item.answer}</p>
              </details>
            )
          })}
        </div>
        <div role="status">
          {found === 0 && (
            <div className="rounded-lg border border-white/10 bg-black/80 py-12 text-center">
              <Search className="mx-auto mb-4 h-12 w-12 text-neutral-500" aria-hidden="true" />
              <p className="text-lg text-neutral-300">{t("noResults.title")}</p>
              <p className="mt-1 text-sm text-neutral-400">{t("noResults.subtitle")}</p>
            </div>
          )}
        </div>

        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-white">{t("relatedResources.title")}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {([
              ["qaHub", "/questions", HelpCircle],
              ["glossary", "/learn/glossary", BookOpen],
              ["askCommunity", siteConfig.discordLink, Users],
            ] as const).map(([name, href, Icon]) => (
              <Link
                key={name}
                href={href}
                {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                className="group rounded-lg border border-white/10 bg-black/80 p-5 transition-colors hover:border-orange-500/40"
              >
                <span className="mb-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500/20">
                  <Icon className="h-5 w-5 text-orange-400" aria-hidden="true" />
                </span>
                <span className="font-semibold text-white transition-colors group-hover:text-orange-400">{t(`relatedResources.${name}.title`)}</span>
                <span className="mt-1 block text-sm text-neutral-400">{t(`relatedResources.${name}.description`)}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-8 flex flex-col items-center justify-between gap-5 rounded-3xl border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-orange-600/5 p-6 md:flex-row">
          <div className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/25 bg-orange-500/15">
              <Bot className="h-5 w-5 text-orange-400" aria-hidden="true" />
            </span>
            <div>
              <p className="mb-0.5 text-sm font-semibold text-white">Questions about autonomous agent payments?</p>
              <p className="text-sm text-neutral-400">See how Ergo&apos;s Notes, Reserves, and Acceptance Predicates work together — with working demos on testnet.</p>
            </div>
          </div>
          <Link href="/build/agent-payments" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-orange-400">
            Architecture <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <FinalCTASimple title={t("cta.title")} description={t("cta.description")} />
      </div>
    </BackgroundWrapper>
  )
}
