import { ArrowRight } from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { AgentPage } from "@/components/agents/parts"
import { Link } from "@/i18n/navigation"
import { mainNavItems } from "@/lib/navigation-data"
import { createHubMetadata } from "@/lib/seo/metadata"

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "buildHub" })
  return createHubMetadata("/build", t("title"), t("description"), "/og/homepage.jpg", [], locale)
}

const tools = mainNavItems.flatMap((item) => ("children" in item && item.label === "build" ? item.children : []))

export default async function BuildPage({ params }: Params) {
  setRequestLocale((await params).locale)
  const t = await getTranslations("buildHub")
  const menu = await getTranslations("navigation.menu")

  return (
    <AgentPage crumb={t("breadcrumb")} path="/build" title={t("title")} intro={t("intro")}>
      <div className="px-4 py-12 sm:px-6 lg:px-8">
        <ul className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2 md:gap-6">
          {tools.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full gap-4 rounded-2xl border border-white/10 bg-black/80 p-5 transition-colors hover:border-orange-500/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 sm:p-6">
                <Icon className="mt-1 size-5 shrink-0 text-orange-300" aria-hidden="true" />
                <span>
                  <span className="flex items-center gap-2 text-lg font-bold text-white group-hover:text-orange-100">
                    {menu(label)}
                    <ArrowRight className="size-4 text-orange-300 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                  </span>
                  <span className="mt-1 block leading-relaxed text-neutral-300">{t(label)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </AgentPage>
  )
}
