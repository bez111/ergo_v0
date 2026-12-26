import { setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import type { Metadata } from "next"
import { getCanonicalUrl } from "@/lib/seo"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import { ProofExplorerClient } from "./ProofExplorerClient"
import { ClientMessages } from "@/components/i18n/client-messages"


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return agentPageMetadata({
    path: "/agent-economy/proofs",
    locale,
    title: "Sage: receipts and checks",
    description: "Receipts of payments on the test network, the results of the Accord checks and the state of the server for agents.",
  })
}

export default async function AgentEconomyProofsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <ClientMessages locale={locale} pick={["developerTools.proofs"]}>
      <DemoNotice />
      <ProofExplorerClient canonical={getCanonicalUrl("/agent-economy/proofs", locale)} />
    </ClientMessages>
  )
}
