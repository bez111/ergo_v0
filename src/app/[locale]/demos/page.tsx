import type { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import { getCanonicalUrl, getAlternates } from "@/lib/seo"
import { DemosClient } from "./DemosClient"
import { ClientMessages } from "@/components/i18n/client-messages"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params

  return {
    title: "Agent Economy Demos — Working Flows on Ergo Testnet",
    description:
      "Three testnet reference demos: agent buys API call, agent issues credit to a sub-agent, community reserve. Fleet SDK code examples and step-by-step instructions.",
    keywords: [
      // Demo / testnet
      "Ergo agent economy demos",
      "testnet blockchain agent demo",
      "agent payments testnet demo",
      "Fleet SDK working examples",
      "ErgoScript testnet demo",
      "ChainCash demo",
      "eUTXO code examples",
      // AI agent specific
      "AI agent payments demo",
      "autonomous agent payment example",
      "crypto agent demo working",
      "LLM agent payment example code",
      "agent API payment blockchain demo",
      "multi-agent flow demo",
      // Use cases demonstrated
      "agent buys API call blockchain",
      "agent credit system demo",
      "community reserve blockchain demo",
      "programmable IOU demo",
      "acceptance predicate example",
      // Ergo
      "Ergo testnet demo",
      "blockchain micropayments demo",
      "autonomous agent commerce example",
    ],
    alternates: getAlternates("/demos", locale),
    openGraph: {
      title: "Agent Economy Demos — Working Flows on Ergo Testnet",
      description:
        "Working demos, not mockups. Three flows: API call payment, credit system, community reserve. With code.",
      url: getCanonicalUrl("/demos", locale),
      siteName: "Ergo Blockchain",
      images: [
        {
          url: "https://www.ergoblockchain.org/og/demos.jpg",
          width: 1200,
          height: 630,
          alt: "Ergo Agent Economy Demos",
        },
      ],
      type: "website",
      locale: locale === "ru" ? "ru_RU" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: "Ergo Agent Economy Demos",
      description:
        "Agent buys API call. Agent issues credit to a sub-agent. Community reserve. Testnet reference flows with code.",
      images: ["https://www.ergoblockchain.org/og/demos.jpg"],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
  }
}

export default async function DemosPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return (
    <ClientMessages locale={locale} pick={["demosPage"]}>
      <DemosClient />
    </ClientMessages>
  )
}
