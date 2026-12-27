import type { Metadata } from "next"
import { ActionLink, AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { agentPageMetadata } from "@/lib/seo/agent-page"

const PATH = "/agent-economy/vs"
const CHECKED = "26 December 2026"

const ROWS = ["What it is", "Good for", "Who says that the work is good", "When the money moves", "If the result is bad", "Money", "How far it is"] as const

const WAYS: { name: string; ours?: true; cells: Record<(typeof ROWS)[number], string>; links: [string, string][] }[] = [
  {
    name: "x402",
    cells: {
      "What it is": "A web request that is paid for in the same step.",
      "Good for": "Single requests to a service: data, a search, an answer from a model. From a fraction of a cent.",
      "Who says that the work is good": "Nobody. The seller answers, and that is it.",
      "When the money moves": "Together with the request.",
      "If the result is bad": "The protocol itself has no refund. Some services add one on top.",
      "Money": "Mostly stablecoins such as USDC.",
      "How far it is": "In use. The x402 Foundation at the Linux Foundation has looked after it since 2026.",
    },
    links: [["Site", "https://www.x402.org/"], ["Foundation", "https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-AI-agents-and-applications"]],
  },
  {
    name: "MPP",
    cells: {
      "What it is": "Payments between agents and services, made by Stripe and Tempo.",
      "Good for": "Many small payments in a row, and sellers that already use Stripe.",
      "Who says that the work is good": "Nobody.",
      "When the money moves": "With each request, within a limit that was set before.",
      "If the result is bad": "A refund by the seller, as with other payments through Stripe.",
      "Money": "Stablecoins and cards.",
      "How far it is": "In use since March 2026.",
    },
    links: [["Announcement", "https://stripe.com/blog/machine-payments-protocol"]],
  },
  {
    name: "AP2",
    cells: {
      "What it is": "Signed proof of what a person has allowed an agent to buy. It moves no money itself.",
      "Good for": "Shopping: the seller and the bank can see that the order was wanted.",
      "Who says that the work is good": "Not its subject.",
      "When the money moves": "Another system moves it.",
      "If the result is bad": "The signed permission helps in a dispute.",
      "Money": "Cards, bank transfers, stablecoins.",
      "How far it is": "Version 0.2. Google gave it to the FIDO Alliance in April 2026.",
    },
    links: [["Announcement", "https://blog.google/products-and-platforms/platforms/google-pay/agent-payments-protocol-fido-alliance/"]],
  },
  {
    name: "ERC-8183",
    cells: {
      "What it is": "A common form for contracts on Ethereum and compatible networks that hold the money for a job.",
      "Good for": "Jobs, when both sides already have wallets and stablecoins there.",
      "Who says that the work is good": "One evaluator. It can be the client, or a contract that asks several people. You have to write that contract yourself.",
      "When the money moves": "When the evaluator accepts.",
      "If the result is bad": "The evaluator rejects it, and the client gets the money back at once.",
      "Money": "Tokens on the network, such as USDC.",
      "How far it is": "A draft since February 2026. Several projects use it.",
    },
    links: [["The draft", "https://eips.ethereum.org/EIPS/eip-8183"], ["Discussion", "https://ethereum-magicians.org/t/erc-8183-agentic-commerce/27902"]],
  },
  {
    name: "This contract on Ergo",
    ours: true,
    cells: {
      "What it is": "A contract of 28 lines that holds the money for one job.",
      "Good for": "Jobs that several reviewers should judge.",
      "Who says that the work is good": "Two of three reviewers. The proof does not show which two.",
      "When the money moves": "When two of them accept.",
      "If the result is bad": "Nobody accepts it, and the client takes the money back after the deadline.",
      "Money": "ERG and tokens on Ergo, including stablecoins.",
      "How far it is": "For the test network only. No independent audit yet.",
    },
    links: [["Code", "https://github.com/bez111/ergo_v0/tree/main/examples/pay-on-acceptance"]],
  },
]

const CLOSER: { title: string; erc: string; ergo: string }[] = [
  { title: "Several reviewers", erc: "You add a contract of your own that collects their votes.", ergo: "Built in. Two signatures out of three are one condition of the contract." },
  { title: "Who voted how", erc: "Usually everybody can see which address accepted.", ergo: "The blockchain shows that two accepted, not which two." },
  { title: "A rejected result", erc: "Better there: the evaluator rejects, and the money goes back at once.", ergo: "The client waits for the deadline." },
  { title: "Where the money lies", erc: "One contract keeps the money of all its jobs.", ergo: "Every job has a box of its own." },
  { title: "A payment that is refused", erc: "The network fee is spent anyway.", ergo: "It never gets into a block, so it costs nothing." },
  { title: "Wallets, stablecoins, other people", erc: "Better there: many more of all three.", ergo: "A small network. ERG is less common, and there are fewer stablecoins." },
]

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  return agentPageMetadata({
    path: PATH,
    locale,
    title: "Ways to pay an AI agent, compared",
    description: "x402, MPP, AP2, ERC-8183 and a contract on Ergo: what each is good for, who accepts the work, and what happens when the result is bad.",
  })
}

export default function ComparePage() {
  return (
    <AgentPage
      crumb="Compare"
      path={PATH}
      title="Ways to pay an AI agent, compared"
      intro={<>None of them is the best for everything. The question is what you pay for: one request, a purchase, or work that somebody has to check. We made one of them, so check the others at their source. Last checked on {CHECKED}.</>}
    >
      <Section title="Side by side">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {WAYS.map((way) => (
            <Panel key={way.name} title={<span className="text-2xl">{way.name}</span>} className={way.ours && "border-orange-500/60"}>
              <dl className="mt-4 space-y-4">
                {ROWS.map((row) => (
                  <div key={row}>
                    <dt className="text-sm text-neutral-400">{row}</dt>
                    <dd className="text-neutral-100">{way.cells[row]}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 flex flex-wrap gap-x-6">
                {way.links.map(([label, href]) => <MoreLink key={href} href={href}>{label}<span className="sr-only">: {way.name}</span></MoreLink>)}
              </p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section title={<>Closer look: ERC&#8209;8183 and this contract</>} text="These two solve the same problem: the money waits until the work is accepted. They differ in the details.">
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/80" tabIndex={0} role="region" aria-label="ERC-8183 and this contract">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-white">
                <td className="w-1/4 p-4" />
                <th scope="col" className="p-4 font-bold">ERC-8183</th>
                <th scope="col" className="p-4 font-bold">This contract on Ergo</th>
              </tr>
            </thead>
            <tbody className="align-top">
              {CLOSER.map((row) => (
                <tr key={row.title} className="border-b border-white/10 last:border-0">
                  <th scope="row" className="p-4 font-semibold text-white">{row.title}</th>
                  <td className="p-4 leading-relaxed text-neutral-300">{row.erc}</td>
                  <td className="p-4 leading-relaxed text-neutral-300">{row.ergo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Which one to take">
        <ul className="max-w-3xl space-y-4 text-lg leading-relaxed text-neutral-200">
          <li className="border-l-2 border-orange-500/60 pl-5">You pay for single requests, and each of them costs little: x402 or MPP.</li>
          <li className="border-l-2 border-orange-500/60 pl-5">Your agent shops for people who pay by card: AP2 together with the seller’s payment service.</li>
          <li className="border-l-2 border-orange-500/60 pl-5">You order work for real money today: look for an audited contract, for example among those that follow ERC-8183. Ours is not audited yet.</li>
          <li className="border-l-2 border-orange-500/60 pl-5">You want several reviewers without writing a contract, and you can start with test coins: try ours.</li>
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ActionLink href="/#try" primary>Try it here</ActionLink>
          <ActionLink href="/build/quickstart">Get the code</ActionLink>
        </div>
      </Section>
    </AgentPage>
  )
}
