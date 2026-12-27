import { getTranslations, setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import type { Metadata } from "next"
import { getCanonicalUrl } from "@/lib/seo"
import { agentPageMetadata } from "@/lib/seo/agent-page"
import { ProofExplorerClient } from "./ProofExplorerClient"
import { ClientMessages } from "@/components/i18n/client-messages"


export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "developerTools.proofs" })
  return agentPageMetadata({ path: "/agent-economy/proofs", locale, title: t("metaTitle"), description: t("intro") })
}

export default async function AgentEconomyProofsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <BackgroundWrapper>
      <DemoNotice />
      <ClientMessages locale={locale} pick={["developerTools.proofs"]}>
        <ProofExplorerClient canonical={getCanonicalUrl("/agent-economy/proofs", locale)} />
      </ClientMessages>
    </BackgroundWrapper>
  )
}
