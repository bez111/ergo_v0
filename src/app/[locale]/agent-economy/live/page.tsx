import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import { AgentEconomyLiveClient } from "./AgentEconomyLiveClient"


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return agentPageMetadata({
    path: "/agent-economy/live",
    locale,
    title: "Sage: what is running right now",
    description: "The state of Sage, the assistant on this site that takes test coins: payments, receipts, the server for agents and the widget.",
  })
}

export default async function AgentEconomyLivePage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale)
  return (
    <BackgroundWrapper>
      <DemoNotice />
      <AgentEconomyLiveClient />
    </BackgroundWrapper>
  )
}
