import { getTranslations } from "next-intl/server"
import { siteConfig } from "@/config/site-config"
import type { Metadata } from "next"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { ProofExplorerClient } from "./ProofExplorerClient"
import { ClientMessages } from "@/components/i18n/client-messages"

const BASE_URL = "https://www.ergoblockchain.org"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.proofs" })

  return {
    title: tr("agentEconomyProofExplorerErgo"),
    description:
      tr("aPublicProofExplorerForErgoSTestnet"),
    alternates: getAlternates("/agent-economy/proofs", locale),
    openGraph: {
      title: tr("ergoAgentEconomyProofExplorer"),
      description:
        tr("inspectTheLiveProofSurfaceTestnetPaymentsHistorical"),
      url: getCanonicalUrl("/agent-economy/proofs", locale),
      siteName: "Ergo Blockchain",
      images: [
        {
          url: `${BASE_URL}/og/agent-economy.jpg`,
          width: 1200,
          height: 630,
          alt: tr("ergoAgentEconomyProofExplorerText"),
        },
      ],
      type: "website",
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr("ergoAgentEconomyProofExplorer"),
      description: tr("receiptsConformanceEvidenceMCPHealthPackageStateAnd"),
      images: [`${BASE_URL}/og/agent-economy.jpg`],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    other: {
      "ai-content-type": "agent-economy-proof-explorer",
      "ai-topic": "Ergo Sage receipt bundles, Accord conformance, MCP endpoint, audit gate",
    },
  }
}

export default async function AgentEconomyProofsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return (
    <ClientMessages locale={locale} pick={["developerTools.proofs"]}>
      <ProofExplorerClient canonical={getCanonicalUrl("/agent-economy/proofs", locale)} />
    </ClientMessages>
  )
}
