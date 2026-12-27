import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { PublicRuns } from "@/components/agents/public-runs"
import { EXAMPLE_AUDIT, EXAMPLE_CODE } from "@/config/example"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import recorded from "../../../../../examples/pay-on-acceptance/recorded.json"

const PATH = "/agent-economy/status"
const BASIS_REVIEW = "https://github.com/BetterMoneyLabs/basis-tracker/blob/master/specs/PRODUCTION_READINESS_AUDIT.md"

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "statusPage.seo" })
  return agentPageMetadata({ path: PATH, locale, title: t("title"), description: t("description") })
}

/** The contract of the home page and Sage are two things, each with its own evidence: keep them apart. */
export default async function StatusPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "statusPage" })
  const menu = await getTranslations({ locale, namespace: "navigation.menu" })

  return (
    <AgentPage crumb={menu("status")} path={PATH} title={t("title")} intro={t("intro")}>
      <Section title={t("contract.title")} text={t("contract.text")}>
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          <li>
            <Panel className="h-full" title={t("contract.code.title")}>
              <p>{t("contract.code.text", { lines: recorded.source.split("\n").length })}</p>
              <MoreLink href={EXAMPLE_CODE} event="example_source">{t("contract.code.link")}</MoreLink>
            </Panel>
          </li>
          <li>
            <Panel className="h-full" title={t("contract.demo.title")}>
              <p>{t("contract.demo.text")}</p>
              <MoreLink href="/#try">{t("contract.demo.link")}</MoreLink>
            </Panel>
          </li>
          <li>
            <Panel className="h-full" title={t("contract.version.title")}>
              <p>{t("contract.version.text")}</p>
              <p className="mt-3 break-all font-mono text-sm text-neutral-100">{recorded.fingerprint}</p>
            </Panel>
          </li>
          <li>
            <Panel className="h-full" title={t("contract.audit.title")}>
              <p>{t("contract.audit.text")}</p>
              <MoreLink href={EXAMPLE_AUDIT} event="example_audit">{t("contract.audit.link")}</MoreLink>
            </Panel>
          </li>
        </ul>
        <PublicRuns className="mt-10" invite />
      </Section>

      <Section title={t("before.title")}>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          {[0, 1, 2].map((step) => (
            <li key={step}><Panel className="h-full" title={`${step + 1}. ${t(`before.items.${step}.title`)}`}>{t(`before.items.${step}.text`)}</Panel></li>
          ))}
        </ol>
      </Section>

      <Section title={t("sage.title")} text={t("sage.text")}>
        <p className="flex flex-col items-start gap-x-8 gap-y-1 sm:flex-row sm:flex-wrap">
          <MoreLink href="/agent-economy/live">{t("sage.live")}</MoreLink>
          <MoreLink href="/agent-economy/trust">{t("sage.trust")}</MoreLink>
          <MoreLink href="/agent-economy/review-pack">{t("sage.review")}</MoreLink>
        </p>
      </Section>

      <Section title={t("notReady.title")}>
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          {([["credit", BASIS_REVIEW], ["register", "/agents/registry"]] as const).map(([item, href]) => (
            <li key={item}>
              <Panel className="h-full" title={t(`notReady.${item}.title`)}>
                <p>{t(`notReady.${item}.text`)}</p>
                <MoreLink href={href}>{t(`notReady.${item}.link`)}</MoreLink>
              </Panel>
            </li>
          ))}
        </ul>
      </Section>
    </AgentPage>
  )
}
