import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { ActionLink, AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { agentPageMetadata } from "@/lib/seo/agent-page"

const PATH = "/agent-economy"

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "agentEconomy.seo" })
  return agentPageMetadata({ path: PATH, locale, title: t("title"), description: t("description") })
}

export default async function HowItWorksPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "agentEconomy" })
  const beyond = await getTranslations({ locale, namespace: "architecturePage" })

  return (
    <AgentPage
      crumb={t("breadcrumb")}
      path={PATH}
      title={t("title")}
      intro={t("intro")}
      actions={<><ActionLink href="/#try" primary>{t("next.try")}</ActionLink><ActionLink href="/build/quickstart">{t("next.code")}</ActionLink></>}
    >
      <Section title={t("steps.title")}>
        <ol className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((step) => (
            <li key={step}>
              <Panel className="h-full" title={<><span className="mr-2 font-mono text-orange-400">{step + 1}.</span>{t(`steps.items.${step}.title`)}</>}>
                {t(`steps.items.${step}.text`)}
              </Panel>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={t("roles.title")}>
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-6">
          {[0, 1, 2, 3].map((role) => (
            <li key={role}>
              <Panel className="h-full" title={t(`roles.items.${role}.name`)}>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-semibold text-green-400">{t("roles.can")}</dt>
                    <dd>{t(`roles.items.${role}.can`)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-semibold text-orange-300">{t("roles.cannot")}</dt>
                    <dd>{t(`roles.items.${role}.cannot`)}</dd>
                  </div>
                </dl>
              </Panel>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="reviewers" title={t("reviewers.title")}>
        <ul className="max-w-3xl space-y-4 text-lg leading-relaxed text-neutral-200">
          {[0, 1, 2, 3].map((item) => <li key={item} className="border-l-2 border-orange-500/60 pl-5">{t(`reviewers.items.${item}`)}</li>)}
        </ul>
      </Section>

      <Section title={t("limits.title")}>
        <ul className="grid gap-4 sm:grid-cols-2 md:gap-6">
          {[0, 1, 2, 3].map((item) => (
            <li key={item}><Panel className="h-full" title={t(`limits.items.${item}.title`)}>{t(`limits.items.${item}.text`)}</Panel></li>
          ))}
        </ul>
      </Section>

      <Section title={t("public.title")} text={t("public.text")}>
        <p className="flex flex-col items-start gap-x-8 gap-y-1 sm:flex-row sm:flex-wrap">
          <MoreLink href="/build/quickstart">{t("next.code")}</MoreLink>
          <MoreLink href="/agent-economy/vs">{t("next.compare")}</MoreLink>
          <MoreLink href="/agent-economy/architecture">{beyond("title")}</MoreLink>
        </p>
      </Section>
    </AgentPage>
  )
}
