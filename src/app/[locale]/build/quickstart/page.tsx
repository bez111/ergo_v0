import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { AgentPage, Code, MoreLink, Section } from "@/components/agents/parts"
import { PublicRuns } from "@/components/agents/public-runs"
import { CONTRACT_IN_PLAYGROUND, ContractCode } from "@/components/job-demo/contract-code"
import { EXAMPLE_CODE } from "@/config/example"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import recorded from "../../../../../examples/pay-on-acceptance/recorded.json"

const PATH = "/build/quickstart"

const RUN = `npx degit bez111/ergo_v0/examples/pay-on-acceptance pay-on-acceptance
cd pay-on-acceptance
npm install
npm start`

const LOCK = `import { lock, problems, pay, refund } from "./job.mjs"

const terms = {
  task: "Translate the release notes into Spanish", // only its hash goes on the blockchain
  price: 1_000_000_000n, // 1 ERG
  tokens: [], // or a stablecoin: [{ tokenId, amount }]
  deadline: height + 720, // about a day: a block takes two minutes on average
  client: clientPublicKey,
  agent: agentPublicKey,
  reviewers: [firstPublicKey, secondPublicKey, thirdPublicKey],
}
const transaction = lock(terms, { inputs: clientBoxes, height })`

const CHECK = `const wrong = problems(box, terms)
if (wrong.length) throw new Error(wrong.join(", "))`

const ACCEPT = `const payment = { transaction: pay(box, result, height).toEIP12Object(), box, result }

const { mine, shared } = signer.promise(payment, secondKey) // second reviewer, sends "shared"
const half = signer.accept(payment, firstKey, shared) // first reviewer, sends "half"
const signed = signer.finish(payment, secondKey, { mine, half, first, absent }) // second reviewer`

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "quickstartPage.seo" })
  return agentPageMetadata({ path: PATH, locale, title: t("title"), description: t("description") })
}

export default async function QuickstartPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "quickstartPage" })
  const copy = { copy: t("copy"), copied: t("copied") }
  const text = "max-w-3xl text-lg leading-relaxed text-neutral-300"

  return (
    <AgentPage crumb={t("breadcrumb")} path={PATH} title={t("title")} intro={t("intro")}>
      <Section title={t("run.title")} text={t("run.text")}>
        <Code copy={copy} event="quickstart_copy">{RUN}</Code>
        <p className={`mb-4 mt-8 ${text}`}>{t("run.output")}</p>
        <Code label="npm start">{recorded.story}</Code>
        <MoreLink href={EXAMPLE_CODE} event="example_source" className="mt-4">GitHub: examples/pay-on-acceptance</MoreLink>
      </Section>

      <Section title={t("contract.title")} text={t("contract.text", { lines: recorded.source.split("\n").length })}>
        <ContractCode />
        <MoreLink href={CONTRACT_IN_PLAYGROUND} event="contract_playground" className="mt-4">{t("next.playground")}</MoreLink>
        <p className={`mb-4 mt-8 ${text}`}>{t("contract.tests")}</p>
        <Code copy={copy}>npm test</Code>
      </Section>

      <Section id="testnet" title={t("testnet.title")} text={t("testnet.text")}>
        <Code copy={copy} event="testnet_copy">npm run testnet</Code>
        <p className={`mb-4 mt-8 ${text}`}>{t("testnet.late")}</p>
        <Code copy={copy}>npm run testnet late</Code>
        <PublicRuns className="mt-10" />
      </Section>

      <Section title={t("use.title")}>
        <div className="space-y-10">
          {([["lock", LOCK], ["check", CHECK], ["accept", ACCEPT]] as const).map(([step, code]) => (
            <div key={step}>
              <p className={`mb-4 ${text}`}>{t(`use.${step}`)}</p>
              <Code copy={copy}>{code}</Code>
            </div>
          ))}
        </div>
      </Section>

      <Section title={t("warning.title")} text={t("warning.text")}>
        <p className="flex flex-col items-start gap-x-8 gap-y-1 sm:flex-row sm:flex-wrap">
          <MoreLink href={CONTRACT_IN_PLAYGROUND} event="contract_playground">{t("next.playground")}</MoreLink>
          <MoreLink href="/patterns">{t("next.patterns")}</MoreLink>
          <MoreLink href="/agent-economy/status">{t("next.status")}</MoreLink>
        </p>
      </Section>
    </AgentPage>
  )
}
