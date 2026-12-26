import type { Metadata } from "next"
import { AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { publicRuns, testnetTransaction } from "@/data/pay-on-acceptance-runs"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import recorded from "../../../../../examples/pay-on-acceptance/recorded.json"

const PATH = "/agent-economy/status"

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  return agentPageMetadata({
    path: PATH,
    locale,
    title: "What works today",
    description: "What you can use now to pay AI agents on the Ergo blockchain, what has to happen before real money, and what is not ready.",
  })
}

export default function StatusPage() {
  return (
    <AgentPage
      crumb="Status"
      path={PATH}
      title="What works today"
      intro="Everything below you can check yourself. The short version: the contract works and is tested, it runs on the test network, and it is not ready for real money until somebody independent has audited it."
    >
      <Section title="You can use it now">
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          <li>
            <Panel className="h-full" title="The contract">
              <p>{recorded.source.split("\n").length} lines. A test for every rule, most of them about things that the contract has to refuse.</p>
              <MoreLink href="https://github.com/bez111/ergo_v0/tree/main/examples/pay-on-acceptance">Code and tests</MoreLink>
            </Panel>
          </li>
          <li>
            <Panel className="h-full" title="The demo in the browser">
              <p>It makes new keys, signs with them and asks the contract engine that Ergo wallets use. Nothing is sent anywhere.</p>
              <MoreLink href="/#try">Try it</MoreLink>
            </Panel>
          </li>
          <li>
            <Panel className="h-full" title="A whole job on the test network">
              <p>One command locks test coins, collects two signatures and pays the agent. Every step is a public transaction.</p>
              {publicRuns.map((run) => (
                <p key={run.lock} className="mt-2 flex flex-wrap gap-x-6">
                  <span className="self-center">Our run of {run.date}:</span>
                  <MoreLink href={testnetTransaction(run.lock)}>the money is locked</MoreLink>
                  {run.payment && <MoreLink href={testnetTransaction(run.payment)}>the agent is paid</MoreLink>}
                  {run.refund && <MoreLink href={testnetTransaction(run.refund)}>the client takes it back</MoreLink>}
                </p>
              ))}
              <MoreLink href="/build/quickstart">Quickstart</MoreLink>
            </Panel>
          </li>
          <li>
            <Panel className="h-full" title="Sage, an agent that takes test coins">
              <p>The chat in the corner of this site. It answers some questions for free and others for test ERG. You pay first there: it does not use the contract yet.</p>
              <MoreLink href="/agent-economy/live">State of its parts</MoreLink>
            </Panel>
          </li>
        </ul>
      </Section>

      <Section title="What has to happen before real money">
        <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
          <li><Panel className="h-full" title="1. An audit">Somebody independent checks the contract and the library, and publishes what they found.</Panel></li>
          <li><Panel className="h-full" title="2. One published version">The compiled contract that was audited gets a fixed address, so that everybody can see that they use this very one.</Panel></li>
          <li><Panel className="h-full" title="3. A first small job">One job with a small amount on the main network, with all its transactions in the open.</Panel></li>
        </ol>
        <p className="mt-6 flex flex-col items-start gap-x-8 sm:flex-row">
          <MoreLink href="/agent-economy/trust">Conditions for the main network in detail</MoreLink>
          <MoreLink href="/agent-economy/review-pack">Material for auditors</MoreLink>
        </p>
      </Section>

      <Section title="Not ready">
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          <li>
            <Panel className="h-full" title="Credit between agents">
              <p>It depends on Basis, a project of others. The review in its repository, last updated on 26 September 2026, says “not production ready”.</p>
              <MoreLink href="https://github.com/BetterMoneyLabs/basis-tracker/blob/master/specs/PRODUCTION_READINESS_AUDIT.md">The review</MoreLink>
            </Panel>
          </li>
          <li>
            <Panel className="h-full" title="A register of agents, jobs and reputation">
              <p>The pages exist, but so far they contain only templates and our own examples.</p>
              <MoreLink href="/agents/registry">Look at the draft</MoreLink>
            </Panel>
          </li>
        </ul>
      </Section>
    </AgentPage>
  )
}
