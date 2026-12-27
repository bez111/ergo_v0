import type { Metadata } from "next"
import { AlertTriangle, ArrowRight } from "lucide-react"
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server"

import { EcosystemRegistryCards } from "@/components/ecosystem-registry-cards"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/config/site-config"
import { Link } from "@/i18n/navigation"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"

import { ECOSYSTEM_LAST_VERIFIED, projects, sortProjectsForListing, type EcosystemProject } from "../../ecosystem/_data"

type Status = EcosystemProject["status"]

/** The page groups projects by what a visitor can do with them today. */
const groups: { key: "working" | "testing" | "closed"; statuses: Status[] }[] = [
  { key: "working", statuses: ["OPERATIONAL"] },
  { key: "testing", statuses: ["TESTING", "PROTOTYPE"] },
  { key: "closed", statuses: ["NOT_OPERATING", "SUNSET"] },
]

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "use.defi" })
  const title = t("seo.title")
  const description = t("seo.description")
  const image = "https://www.ergoblockchain.org/og/defi.jpg"

  return {
    title,
    description,
    alternates: getAlternates("/use/defi", locale),
    openGraph: {
      title,
      description,
      url: getCanonicalUrl("/use/defi", locale),
      siteName: "Ergo Blockchain",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      type: "website",
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
  }
}

export default async function DefiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("use.defi")
  const tUse = await getTranslations("use")
  const format = await getFormatter()

  const defiProjects = sortProjectsForListing(projects.filter((project) => project.category === "DEFI"))
  const checkedOn = format.dateTime(new Date(`${ECOSYSTEM_LAST_VERIFIED}T00:00:00Z`), {
    dateStyle: "long",
    timeZone: "UTC",
  })

  return (
    <BackgroundWrapper>
      <Breadcrumbs
        items={[
          { name: tUse("title"), href: "/use" },
          { name: t("title"), href: "/use/defi" },
        ]}
        variant="hidden"
      />
      <div className="container mx-auto px-4 pb-16 pt-28">
        <header className="mx-auto max-w-4xl text-center">
          <h1 className="mb-6 text-4xl font-bold text-white md:text-6xl">{t("title")}</h1>
          <p className="text-lg text-gray-300 md:text-xl">{t("intro")}</p>
          <p className="mt-4 text-sm text-gray-400">{t("checked", { date: checkedOn })}</p>
        </header>

        <p className="mx-auto mt-10 flex max-w-4xl items-start gap-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4 text-yellow-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-400" aria-hidden="true" />
          <span>{t("risk")}</span>
        </p>

        {groups.map((group) => {
          const items = defiProjects.filter((project) => group.statuses.includes(project.status))
          if (items.length === 0) return null
          return (
            <section key={group.key} aria-labelledby={`defi-${group.key}`} className="mx-auto mt-14 max-w-6xl">
              <h2 id={`defi-${group.key}`} className="mb-6 text-2xl font-bold text-white md:text-3xl">
                {t(group.key)}
              </h2>
              <EcosystemRegistryCards items={items} />
            </section>
          )
        })}

        <div className="mt-14 flex flex-col justify-center gap-4 sm:flex-row">
          <Button asChild className="bg-orange-500 text-black hover:bg-orange-600">
            <Link href="/ecosystem">
              {t("all")}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="border-white/30 text-white hover:border-orange-400/50 hover:bg-white/10">
            <Link href="/wallet">{t("wallet")}</Link>
          </Button>
        </div>
      </div>
      <FinalCTASimple />
    </BackgroundWrapper>
  )
}
