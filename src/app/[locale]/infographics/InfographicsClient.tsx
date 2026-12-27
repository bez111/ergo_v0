"use client"

import Image from "next/image"
import { useTranslations } from "next-intl"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowRight, BookOpen, Copy, Download, ExternalLink, Grid, HelpCircle, Link2, Linkedin, MessageCircle, Search, Share2, Twitter,
} from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Link } from "@/i18n/navigation"
import { downloadAsPng } from "@/lib/download-image"
import { filterInfographics, infographicEmbed, type InfographicCard, type InfographicSort } from "@/lib/infographics"
import { CATEGORY_LABELS } from "@/types/infographic"

const ITEMS_PER_PAGE = 12

const SHORT_CATEGORY: Record<string, string> = {
  "consensus-mining": "Mining",
  "eutxo-smart-contracts": "eUTXO",
  "storage-rent-economics": "Storage Rent",
  "privacy-sigma": "Privacy",
  "nipopows-light-clients": "NiPoPoWs",
  "dev-tooling": "Dev Tools",
  "vc-chains-narratives": "VC Chains",
}

const RedditIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
    <circle cx="9.5" cy="11" r="0.9" fill="currentColor" />
    <circle cx="14.5" cy="11" r="0.9" fill="currentColor" />
    <path d="M9.5 14c.7.6 1.5.9 2.5.9s1.8-.3 2.5-.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M15.5 8.5 17 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="17.7" cy="7.2" r="0.9" stroke="currentColor" strokeWidth="1.2" fill="none" />
    <path d="M13.5 7 14 5l2 0.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

const FIELD = "rounded-xl border border-white/20 bg-black/60 px-4 py-3 text-white focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
const OPTION = "flex w-full items-center justify-between rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-left text-sm text-slate-100 transition-colors hover:border-orange-400 hover:bg-orange-400/10 hover:text-orange-300 disabled:cursor-wait disabled:opacity-50"

/** Keep ?page= shareable without making the first render depend on it: the server renders page one for everyone. */
function pageFromUrl(): number {
  const page = Number.parseInt(new URLSearchParams(window.location.search).get("page") ?? "", 10)
  return Number.isInteger(page) && page > 0 ? page : 1
}

export function InfographicsClient({ items }: { items: InfographicCard[] }) {
  const t = useTranslations("infographicsPage")
  const common = useTranslations("common")
  const [category, setCategory] = useState("all")
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<InfographicSort>("popular")
  const [page, setPage] = useState(1)
  const grid = useRef<HTMLElement>(null)

  useEffect(() => {
    const follow = () => setPage(pageFromUrl())
    follow()
    window.addEventListener("popstate", follow)
    return () => window.removeEventListener("popstate", follow)
  }, [])

  const matches = useMemo(() => filterInfographics(items, { category, search, sort }), [items, category, search, sort])
  const totalPages = Math.max(1, Math.ceil(matches.length / ITEMS_PER_PAGE))
  const current = Math.min(page, totalPages)
  const visible = matches.slice((current - 1) * ITEMS_PER_PAGE, current * ITEMS_PER_PAGE)

  function goTo(next: number) {
    setPage(next)
    const url = new URL(window.location.href)
    if (next > 1) url.searchParams.set("page", String(next))
    else url.searchParams.delete("page")
    window.history.pushState(null, "", url)
    grid.current?.scrollIntoView({ block: "start" })
  }

  function change(update: () => void) {
    update()
    if (page !== 1) {
      setPage(1)
      window.history.replaceState(null, "", window.location.pathname)
    }
  }

  return (
    <BackgroundWrapper>
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <Breadcrumbs items={[{ name: t("breadcrumbs.infographics"), href: "/infographics" }]} className="mb-8" />

          <section className="mb-16 text-center">
            <h1 className="mb-6 text-3xl font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl">
              {t("hero.title")} <span className="text-orange-400">{t("hero.titleHighlight")}</span>
            </h1>
            <p className="mx-auto mb-6 max-w-4xl text-xl text-neutral-300 md:text-2xl">
              {t("hero.subtitle")}
              <br />
              {t("hero.subtitleSecondLine")}
            </p>
            <p className="mx-auto mb-8 max-w-3xl text-lg text-neutral-400">{t("hero.description")}</p>
            <Button variant="outline" size="lg" className="border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-black" asChild>
              <Link href="/start/introduction">{t("hero.learnBasics")} <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </section>

          <section className="mb-12 rounded-2xl border border-white/10 bg-black/40 p-6 backdrop-blur-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="relative flex-1 lg:max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
                <input
                  type="search"
                  placeholder={t("filters.searchPlaceholder")}
                  aria-label={t("filters.searchPlaceholder")}
                  value={search}
                  onChange={(event) => change(() => setSearch(event.target.value))}
                  className={`${FIELD} w-full pl-10 placeholder:text-neutral-400`}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:ml-auto">
                <select value={category} onChange={(event) => change(() => setCategory(event.target.value))} aria-label={common("category")} className={FIELD}>
                  {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                    <option key={value} value={value} className="bg-black">{label}</option>
                  ))}
                </select>
                <select value={sort} onChange={(event) => change(() => setSort(event.target.value as InfographicSort))} aria-label={common("sort")} className={FIELD}>
                  <option value="newest" className="bg-black">{t("filters.sortNewest")}</option>
                  <option value="popular" className="bg-black">{t("filters.sortPopular")}</option>
                  <option value="alphabetical" className="bg-black">{t("filters.sortAZ")}</option>
                </select>
              </div>
            </div>
          </section>

          <section ref={grid} className="mb-16 scroll-mt-24">
            {visible.length === 0 ? (
              <div className="py-16 text-center" role="status">
                <Grid className="mx-auto mb-4 h-16 w-16 text-neutral-500" aria-hidden="true" />
                <h2 className="mb-2 text-xl font-semibold text-white">{t("grid.noResults")}</h2>
                <p className="mb-4 text-neutral-400">{t("grid.noResultsDescription")}</p>
                <Button
                  variant="outline"
                  onClick={() => change(() => { setCategory("all"); setSearch(""); setSort("popular") })}
                  className="border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-black"
                >
                  {t("grid.resetFilters")}
                </Button>
              </div>
            ) : (
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visible.map((item, i) => <GalleryCard key={item.slug} item={item} priority={i === 0} />)}
              </ul>
            )}
          </section>

          {totalPages > 1 && (
            <nav className="mb-16 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
              <Button variant="outline" disabled={current === 1} onClick={() => goTo(current - 1)} className="border-white/20 text-white">
                {t("pagination.previous")}
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                <Button
                  key={number}
                  variant={number === current ? "default" : "outline"}
                  onClick={() => goTo(number)}
                  aria-current={number === current ? "page" : undefined}
                  className={number === current ? "bg-orange-400 text-black hover:bg-orange-500" : "border-white/20 text-white"}
                >
                  {number}
                </Button>
              ))}
              <Button variant="outline" disabled={current === totalPages} onClick={() => goTo(current + 1)} className="border-white/20 text-white">
                {t("pagination.next")}
              </Button>
            </nav>
          )}

          <section className="mb-16 rounded-3xl border border-white/10 bg-black p-8">
            <h2 className="mb-6 text-center text-3xl font-bold text-white">{t("howToUse.title")}</h2>
            <div className="mb-8 grid gap-6 md:grid-cols-3">
              {([["reuse", Download], ["credit", ExternalLink], ["branding", Share2]] as const).map(([key, Icon]) => (
                <div key={key} className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-orange-400/20">
                    <Icon className="h-6 w-6 text-orange-400" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-white">{t(`howToUse.${key}.title`)}</h3>
                  <p className="text-neutral-400">{t(`howToUse.${key}.description`)}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Button variant="outline" size="lg" asChild className="border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-black">
                <Link href="/start/introduction">{t("howToUse.learnMore")}</Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="border-white/20 text-white hover:bg-white hover:text-black">
                <Link href="/start/community">{t("howToUse.joinCommunity")}</Link>
              </Button>
            </div>
          </section>

          <section className="mb-16 rounded-3xl border border-white/10 bg-black/40 p-8 backdrop-blur-sm">
            <h2 className="mb-6 text-center text-2xl font-bold text-white">{t("relatedResources.title")}</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {([["questions", HelpCircle], ["playbooks", BookOpen]] as const).map(([key, Icon]) => (
                <div key={key} className="rounded-2xl border border-white/10 bg-black/60 p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-400/20">
                      <Icon className="h-5 w-5 text-orange-400" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">{t(`relatedResources.${key}.title`)}</h3>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {[0, 1, 2, 3].map((i) => (
                      <li key={i}>
                        <Link href={t(`relatedResources.${key}.items.${i}.href`)} className="flex items-center gap-2 text-neutral-300 transition-colors hover:text-orange-400">
                          <span className="text-orange-400" aria-hidden="true">→</span> {t(`relatedResources.${key}.items.${i}.text`)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/${key}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-orange-400 hover:text-orange-300">
                    {t(`relatedResources.${key}.viewAll`)} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </section>

          <FinalCTASimple title={t("emailCapture.title")} description={t("emailCapture.description")} />
        </div>
      </div>
    </BackgroundWrapper>
  )
}

function GalleryCard({ item, priority }: { item: InfographicCard; priority: boolean }) {
  const t = useTranslations("infographicsPage")
  const label = SHORT_CATEGORY[item.category] ?? CATEGORY_LABELS[item.category]
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-lg border border-white/10 bg-black/60 transition-all duration-300 focus-within:border-orange-400/60 hover:-translate-y-1 hover:border-orange-400/40 hover:shadow-xl">
      <div className="relative aspect-[16/9] overflow-hidden bg-neutral-950">
        <Image
          src={item.previewImageUrl}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-col-reverse items-start gap-3">
          <h2 className="text-lg font-semibold leading-tight text-white">
            {/* The link covers the card. The buttons below stay on top of it. */}
            <Link href={`/infographics/${item.slug}`} className="line-clamp-2 after:absolute after:inset-0 focus-visible:text-orange-300 focus-visible:outline-none">
              {item.title}
            </Link>
          </h2>
          <Badge variant="outline" className="border-white/15 bg-white/5 text-xs text-neutral-200">{label}</Badge>
        </div>
        <p className="mb-6 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-400">{item.shortDescription}</p>
        <div className="relative z-10 flex gap-2 border-t border-white/10 pt-4">
          <ShareButton item={item} />
          <DownloadButton item={item} />
        </div>
        <span className="sr-only">{t("card.visualGuide")}</span>
      </div>
    </li>
  )
}

const ACTION = "flex h-9 flex-1 items-center justify-center gap-2 rounded-[14px] border border-white/20 bg-white/5 px-3 font-mono text-xs uppercase tracking-wider text-neutral-100 hover:border-orange-400 hover:bg-orange-400/10 hover:text-orange-300"

/** Copies text and reports for two seconds that it worked. */
function useCopied(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false)
  return [copied, (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }, () => {})
  }]
}

function ShareButton({ item }: { item: InfographicCard }) {
  const t = useTranslations("infographicsPage.shareMenu")
  const [open, setOpen] = useState(false)
  const [copied, copy] = useCopied()
  const page = `https://www.ergoblockchain.org/infographics/${item.slug}`
  const url = encodeURIComponent(page)
  const title = encodeURIComponent(`${item.title} - Ergo Infographics`)
  const networks = [
    { name: "X", icon: Twitter, href: `https://twitter.com/intent/tweet?text=${title}&url=${url}&via=BuildOnErgo` },
    { name: "Telegram", icon: MessageCircle, href: `https://t.me/share/url?url=${url}&text=${title}` },
    { name: "Reddit", icon: RedditIcon, href: `https://www.reddit.com/submit?url=${url}&title=${title}` },
    { name: "LinkedIn", icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
  ]
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button type="button" className={ACTION} onClick={() => setOpen(true)}>
        <Share2 className="h-4 w-4" aria-hidden="true" /> {t("share")}
      </button>
      <DialogContent className="max-w-sm rounded-2xl border-white/10 bg-neutral-900 p-4">
        <DialogTitle className="text-sm font-medium text-white">{t("shareTitle")}</DialogTitle>
        <DialogDescription className="text-xs text-neutral-400">{t("shareDescription")}</DialogDescription>
        <div className="space-y-2">
          {networks.map(({ name, icon: Icon, href }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className={OPTION}>
              {t("shareOn")} {name} <Icon className="h-4 w-4" aria-hidden="true" />
            </a>
          ))}
          <button type="button" onClick={() => copy(page)} className={OPTION}>
            <span role="status">{copied ? t("linkCopied") : t("copyLink")}</span> <Link2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function DownloadButton({ item }: { item: InfographicCard }) {
  const t = useTranslations("infographicsPage.shareMenu")
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [copied, copy] = useCopied()

  async function download() {
    setBusy(true)
    try {
      await downloadAsPng(item.fullImageUrl, item.slug)
      setOpen(false)
    } catch {
      window.open(item.fullImageUrl, "_blank", "noopener")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button type="button" className={ACTION} onClick={() => setOpen(true)}>
        <Download className="h-4 w-4" aria-hidden="true" /> {t("download")}
      </button>
      <DialogContent className="max-w-sm rounded-2xl border-white/10 bg-neutral-900 p-4">
        <DialogTitle className="text-sm font-medium text-white">{t("downloadTitle")}</DialogTitle>
        <DialogDescription className="text-xs text-neutral-400">{t("downloadDescription")}</DialogDescription>
        <div className="space-y-2">
          <button type="button" onClick={download} disabled={busy} aria-busy={busy} className={OPTION}>
            <span>{t("pngStandard")}<span className="block text-xs text-neutral-400">{t("pngStandardDesc")}</span></span>
            <Download className={`h-4 w-4 ${busy ? "animate-pulse" : ""}`} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => copy(infographicEmbed(item).html)} className={OPTION}>
            <span>{t("embedCode")}<span role="status" className="block text-xs text-neutral-400">{copied ? t("embedCopied") : t("embedCodeDesc")}</span></span>
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
