import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { ActionLink, AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { EXAMPLE_CODE } from "@/config/example"
import { longDate } from "@/lib/long-date"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import recorded from "../../../../../examples/pay-on-acceptance/recorded.json"

const PATH = "/agent-economy/vs"
/** The day on which the texts in "comparePage" were compared with the sources below. */
const CHECKED = "2026-12-27"

const ROWS = ["what", "for", "decides", "moves", "bad", "money", "state"]

const WAYS: { id: string; name?: string; links: [label: string, href: string][] }[] = [
  {
    id: "x402",
    name: "x402",
    links: [
      ["site", "https://www.x402.org/"],
      ["batch", "https://docs.x402.org/schemes/batch-settlement"],
      ["foundation", "https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-AI-agents-and-applications"],
    ],
  },
  { id: "mpp", name: "MPP", links: [["announcement", "https://stripe.com/blog/machine-payments-protocol"]] },
  {
    id: "ap2",
    name: "AP2",
    links: [["announcement", "https://blog.google/products-and-platforms/platforms/google-pay/agent-payments-protocol-fido-alliance/"]],
  },
  {
    id: "erc8183",
    name: "ERC-8183",
    links: [
      ["draft", "https://eips.ethereum.org/EIPS/eip-8183"],
      ["discussion", "https://ethereum-magicians.org/t/erc-8183-agentic-commerce/27902"],
    ],
  },
  { id: "ergo", links: [["code", EXAMPLE_CODE]] },
]

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "comparePage.seo" })
  return agentPageMetadata({ path: PATH, locale, title: t("title"), description: t("description") })
}

export default async function ComparePage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "comparePage" })
  const menu = await getTranslations({ locale, namespace: "navigation.menu" })
  const next = await getTranslations({ locale, namespace: "agentEconomy.next" })
  const lines = recorded.source.split("\n").length

  return (
    <AgentPage crumb={menu("compare")} path={PATH} title={t("title")} intro={t("intro", { date: longDate(CHECKED, locale) })}>
      <Section title={t("table")}>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {WAYS.map(({ id, name = t("ours"), links }) => (
            <Panel key={id} title={<span className="text-2xl">{name}</span>} className={id === "ergo" ? "border-orange-500/60" : undefined}>
              <dl className="mt-4 space-y-4">
                {ROWS.map((row) => (
                  <div key={row}>
                    <dt className="text-sm text-neutral-400">{t(`rows.${row}`)}</dt>
                    <dd className="text-neutral-100">{t(`ways.${id}.${row}`, { lines })}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex flex-wrap gap-x-6">
                {links.map(([label, href]) => <MoreLink key={href} href={href}>{t(`links.${label}`)}<span className="sr-only">: {name}</span></MoreLink>)}
              </p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title={t("closer.title")} text={t("closer.text")}>
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/80" tabIndex={0} role="region" aria-label={t("closer.title")}>
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-white">
                <td className="w-1/4 p-4" />
                <th scope="col" className="p-4 font-bold">ERC-8183</th>
                <th scope="col" className="p-4 font-bold">{t("ours")}</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row} className="border-b border-white/10 last:border-0">
                  <th scope="row" className="p-4 font-semibold text-white">{t(`closer.rows.${row}.title`)}</th>
                  <td className="p-4 leading-relaxed text-neutral-300">{t(`closer.rows.${row}.erc`)}</td>
                  <td className="p-4 leading-relaxed text-neutral-300">{t(`closer.rows.${row}.ergo`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title={t("which.title")}>
        <ul className="max-w-3xl space-y-4 text-lg leading-relaxed text-neutral-200">
          {[0, 1, 2, 3, 4].map((item) => <li key={item} className="border-l-2 border-orange-500/60 pl-5">{t(`which.items.${item}`)}</li>)}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ActionLink href="/#try" primary>{next("try")}</ActionLink>
          <ActionLink href="/build/quickstart">{next("code")}</ActionLink>
        </div>
      </Section>
    </AgentPage>
  )
}
