import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Undo2 } from "lucide-react"
import { ActionLink, AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import { cn } from "@/lib/utils"

const PATH = "/agent-economy/architecture"

/** The stations of a job that the contract of the home page takes care of: money locked, check, payment. */
const IN_CONTRACT = [2, 4, 5]

const STATES = {
  works: "border-green-500/50 text-green-400",
  test: "border-orange-500/60 text-orange-300",
  draft: "border-white/25 text-neutral-300",
  research: "border-dashed border-white/25 text-neutral-300",
}

const PARTS = [
  ["agreement", "draft", "https://accordprotocol.ai/"],
  ["money", "test", "/agent-economy"],
  ["check", "test", "/agent-economy#reviewers"],
  ["receipt", "test", "/agent-economy/proofs"],
  ["limits", "draft", "/build/agent-payments/policy-playground"],
  ["access", "works", "/agents/mcp"],
  ["credit", "research", "https://github.com/BetterMoneyLabs/basis-tracker"],
  ["reputation", "draft", "https://github.com/reputation-systems/sigma-reputation-system"],
] as const

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "architecturePage.seo" })
  return agentPageMetadata({ path: PATH, locale, title: t("title"), description: t("description") })
}

export default async function ArchitecturePage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "architecturePage" })
  const next = await getTranslations({ locale, namespace: "agentEconomy.next" })

  return (
    <AgentPage crumb={t("crumb")} path={PATH} title={t("title")} intro={t("intro")}>
      <Section title={t("path.title")} text={t("path.text")}>
        <ol className="rounded-2xl border border-white/10 bg-black/80 p-5 sm:p-7 lg:grid lg:grid-cols-7">
          {[0, 1, 2, 3, 4, 5, 6].map((station) => {
            const inContract = IN_CONTRACT.includes(station)
            return (
              <li key={station} className="relative flex gap-4 pb-6 last:pb-0 lg:block lg:pb-0 lg:pr-4">
                {/* The road to the next station. */}
                {station < 6 && <span aria-hidden="true" className="absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5 bg-white/20 lg:left-7 lg:top-[13px] lg:h-0.5 lg:w-[calc(100%-1.75rem)]" />}
                <span aria-hidden="true" className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 font-mono text-xs font-bold", inContract ? "border-orange-500 bg-orange-500 text-black" : "border-white/40 bg-black text-neutral-200")}>{station + 1}</span>
                <p className="lg:mt-4">
                  <span className="block font-bold leading-snug text-white">{t(`path.stations.${station}`)}</span>
                  {inContract && <span className="text-sm text-orange-300">{t("path.contract")}</span>}
                </p>
              </li>
            )
          })}
        </ol>
        <p className="mt-6 flex max-w-3xl gap-3 text-lg leading-relaxed text-neutral-300">
          <Undo2 className="mt-1.5 size-5 shrink-0 text-orange-300" aria-hidden="true" />
          {t("path.after")}
        </p>
      </Section>

      <Section title={t("parts.title")}>
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          {PARTS.map(([part, state, href]) => (
            <li key={part}>
              <Panel className="h-full" title={t(`parts.${part}.name`)}>
                <p className={cn("mb-3 inline-block rounded-full border px-3 py-1 text-sm", STATES[state])}>{t(`parts.states.${state}`)}</p>
                <p className="text-neutral-100">{t(`parts.${part}.text`)}</p>
                <p className="mt-3 text-neutral-400">{t(`parts.${part}.now`)}</p>
                <MoreLink href={href} className="mt-1">{t(`parts.${part}.link`)}</MoreLink>
              </Panel>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t("steps.title")}>
        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          {[0, 1, 2].map((step) => (
            <li key={step}><Panel className="h-full" title={t(`steps.items.${step}.title`)}>{t(`steps.items.${step}.text`)}</Panel></li>
          ))}
        </ol>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ActionLink href="/#try" primary>{next("try")}</ActionLink>
          <ActionLink href="/build/quickstart">{next("code")}</ActionLink>
        </div>
      </Section>

      <Section title={t("join.title")} text={t("join.text")}>
        <p className="flex flex-wrap gap-x-8">
          <MoreLink href="https://t.me/ergoplatform">Telegram</MoreLink>
          <MoreLink href="https://github.com/bez111/ergo_v0/issues">GitHub</MoreLink>
        </p>
      </Section>
    </AgentPage>
  )
}
