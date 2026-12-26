import { getTranslations } from "next-intl/server"
import { siteConfig } from "@/config/site-config"
import type { Metadata } from "next"
import { getCanonicalUrl, getAlternates, getOgLocale } from "@/lib/seo"
import { AgentPaymentsClient } from "./AgentPaymentsClient"
import { JsonLd } from "@/components/seo/json-ld"

const BASE_URL = "https://www.ergoblockchain.org"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.payments" })

  return {
    title: tr("autonomousWorkClearingAgentPaymentArchitectureErgo"),
    description:
      tr("technicalReferenceForAutonomousWorkClearingAndAgent"),
    keywords: [
      // Architecture / technical
      "autonomous work clearing architecture",
      "agent payment architecture blockchain",
      "ErgoScript acceptance predicates",
      "Fleet SDK receipts",
      "Fleet SDK agent payments",
      "reserve contract ErgoScript",
      "note contract blockchain",
      "tracker contract anti-double-spend",
      "ChainCash implementation",
      // AI agent specific
      "autonomous work settlement infrastructure",
      "AI agent payment infrastructure",
      "autonomous agent settlement stack",
      "autonomous agent payment stack",
      "crypto agent receipt tutorial",
      "crypto agent payment tutorial",
      "agent receipt SDK blockchain",
      "agent payment SDK blockchain",
      "AI agent API settlement",
      "AI agent API payment",
      "LLM autonomous settlement developer",
      "LLM agent payments developer",
      "autonomous agent blockchain developer",
      "multi-agent settlement flow",
      "multi-agent payment flow",
      // Ergo developer
      "Ergo smart contracts tutorial",
      "Fleet SDK tutorial",
      "eUTXO payment primitives",
      "programmable trust blockchain",
      "BetterMoneyLabs",
      "ChainCash Ergo",
      // Broader
      "blockchain micropayment infrastructure",
      "programmable credit blockchain developer",
      "trustless agent settlement code",
      "bearer instrument smart contract",
      "autonomous work clearing tutorial",
    ],
    alternates: getAlternates("/build/agent-payments", locale),
    openGraph: {
      title: tr("autonomousWorkClearingAgentPaymentsOnErgo"),
      description:
        tr("reserveNoteTrackerPredicateFourPrimitivesForBuilding"),
      url: getCanonicalUrl("/build/agent-payments", locale),
      siteName: "Ergo Blockchain",
      images: [
        {
          url: `${BASE_URL}/og/agent-payments.jpg`,
          width: 1200,
          height: 630,
          alt: tr("ergoAutonomousWorkClearingReserveNoteTrackerPredicate"),
        },
      ],
      type: "website",
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr("autonomousWorkClearingAgentPaymentsTechnicalArchitecture"),
      description:
        tr("reserveNoteTrackerAcceptancePredicateTheReferenceArchitecture"),
      images: [`${BASE_URL}/og/agent-payments.jpg`],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    other: {
      "ai-content-type": "technical-reference-autonomous-work-clearing-agent-payments",
      "ai-topic": "ErgoScript, Fleet SDK, receipt primitives, agent payment primitives, blockchain developer tutorial",
      "ai-use-case": "Building autonomous work settlement and agent payment infrastructure on Ergo blockchain",
    },
  }
}

export default async function AgentPaymentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const [tr, build] = await Promise.all([
    getTranslations({ locale, namespace: "developerTools.payments" }),
    getTranslations({ locale, namespace: "buildPage" }),
  ])
  const url = getCanonicalUrl("/build/agent-payments", locale)
  const inLanguage = Intl.getCanonicalLocales(locale)[0]
  const steps = build.raw("flows.apiCall.steps") as { label: string; detail: string }[]
  const agentPaymentsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        "@id": `${url}#howto`,
        url: `${url}#api-call`,
        inLanguage,
        name: build("flows.apiCall.title"),
        description: build("flows.apiCall.description"),
        step: steps.map(step => ({ "@type": "HowToStep", name: step.label, text: step.detail })),
      },
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        url,
        inLanguage,
        headline: tr("autonomousWorkClearingAgentPaymentArchitectureErgo"),
        description: tr("technicalReferenceForAutonomousWorkClearingAndAgent"),
        proficiencyLevel: "Advanced",
        about: ["Fleet SDK", "ErgoScript", "ChainCash"].map(name => ({ "@type": "Thing", name })),
      },
    ],
  }
  return (
    <>
      <JsonLd data={agentPaymentsSchema} />
      <AgentPaymentsClient />
    </>
  )
}
