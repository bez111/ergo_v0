import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { agentProjects, projectsChecked } from "@/data/agent-projects"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import { longDate } from "@/lib/long-date"

const PATH = "/agent-economy/projects"

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "projectsPage.seo" })
  return agentPageMetadata({ path: PATH, locale, title: t("title"), description: t("description") })
}

export default async function ProjectsPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "projectsPage" })
  const menu = await getTranslations({ locale, namespace: "navigation.menu" })

  return (
    <AgentPage crumb={menu("projects")} path={PATH} title={t("title")} intro={t("intro", { date: longDate(projectsChecked, locale) })}>
      <Section title={t("list")}>
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          {agentProjects.map(({ slug, name, stage, url, code, ours, payment }) => {
            const links = [
              ...(url === code ? [] : [["about", url]]),
              ["code", code],
              ...(payment ? [["payment", payment]] : []),
            ]
            return (
              <li key={slug}>
                <Panel className="flex h-full flex-col" title={name}>
                  <p className="text-sm text-orange-300">{t(`stages.${stage}`)}{ours && <> · {t("ours")}</>}</p>
                  <p className="mt-3 text-neutral-100">{t(`items.${slug}.what`)}</p>
                  <p className="mt-3 text-neutral-400">{t(`items.${slug}.state`)}</p>
                  <p className="mt-3 flex flex-wrap gap-x-6">
                    {links.map(([label, href]) => <MoreLink key={label} href={href}>{t(`links.${label}`)}<span className="sr-only">: {name}</span></MoreLink>)}
                  </p>
                </Panel>
              </li>
            )
          })}
        </ul>
      </Section>
      <Section title={t("missing.title")} text={t("missing.text")}>
        <p className="flex flex-wrap gap-x-8">
          <MoreLink href="https://t.me/ergoplatform">Telegram</MoreLink>
          <MoreLink href="https://github.com/bez111/ergo_v0/issues">GitHub</MoreLink>
        </p>
      </Section>
    </AgentPage>
  )
}
