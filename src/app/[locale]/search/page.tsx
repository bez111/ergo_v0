import type { Metadata } from "next"
import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { getPathname } from "@/i18n/navigation"
import { getAllBlogPostsWithUploaded } from "@/app/[locale]/blog/_lib/uploaded-posts"
import { getCanonicalUrl } from "@/lib/seo/metadata"
import { buildSiteSearchIndex } from "@/lib/site-search"
import { searchSite } from "@/lib/site-search/match"

type SearchParams = Promise<{ q?: string | string[] }>
type LocaleParams = Promise<{ locale: string }>

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "common" })
  return {
    title: t("search"),
    alternates: { canonical: getCanonicalUrl("/search", locale) },
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage({ params, searchParams }: {
  params: LocaleParams
  searchParams: SearchParams
}) {
  const [{ locale }, { q }] = await Promise.all([params, searchParams])
  const t = await getTranslations({ locale })
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 200) || ""
  const matches = query
    ? searchSite(query, buildSiteSearchIndex(t, locale, await getAllBlogPostsWithUploaded())).slice(0, 100)
    : []

  return (
    <section className="mx-auto w-full max-w-3xl px-5 pb-24 pt-28 text-white sm:px-8">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{t("common.search")}</h1>
      <form action={getPathname({ locale, href: "/search" })} method="get" role="search" className="mt-8 flex gap-2">
        <label htmlFor="site-query" className="sr-only">{t("common.search")}</label>
        <input id="site-query" type="search" name="q" defaultValue={query}
          placeholder={t("common.searchPlaceholder")}
          className="min-w-0 flex-1 rounded-md border border-neutral-600 bg-neutral-950 px-4 py-3 text-white focus-visible:outline-orange-400" />
        <button className="shrink-0 rounded-md bg-orange-400 px-4 font-semibold text-black hover:bg-orange-300 focus-visible:outline-white" type="submit">
          {t("common.search")}
        </button>
      </form>
      {query && (matches.length ? (
        <ul className="mt-8 divide-y divide-neutral-800 border-y border-neutral-800">
          {matches.map((item) => (
            <li key={item.href + item.title}>
              <Link href={getPathname({ locale, href: item.href })} className="block py-4 text-lg font-medium text-white hover:text-orange-300 focus-visible:outline-orange-400">
                {item.title}
                {item.excerpt && <span className="mt-1 line-clamp-2 text-sm font-normal text-neutral-300">{item.excerpt}</span>}
                <span className="mt-1 block break-words text-sm font-normal text-neutral-400">{item.section}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="mt-8 text-neutral-300">{t("search.noResults")}</p>)}
    </section>
  )
}
