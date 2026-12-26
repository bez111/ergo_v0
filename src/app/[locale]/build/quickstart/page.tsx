import { getTranslations, setRequestLocale } from "next-intl/server"
import type { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import { createTechArticleSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { QuickstartClient } from "./QuickstartClient"
import { ClientMessages } from "@/components/i18n/client-messages"

const origin = siteConfig.siteUrl
const PATH = "/build/quickstart"

const SEO = {
  title: "agentPaymentQuickstartFirstErgoTXInUnder",
  description:
    "npmInstallFleetSdkCoreCopy30Lines",
  image: "/og/agent-economy.jpg",
  keywords: [
    "ergo quickstart",
    "fleet sdk tutorial",
    "ergo agent payment tutorial",
    "blockchain quickstart developer",
    "fleet sdk npm",
    "@fleet-sdk/core example",
    "ergo testnet transaction",
    "ergo developer onboarding",
    "autonomous agent payment code",
    "ergo javascript example",
    "ergo typescript sdk",
    "agent payment 10 minutes",
    "ergo get started developer",
    "eUtxo payment example",
    "ergo first transaction",
  ],
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.quickstart" })
  return {
    title: tr(SEO.title),
    description: tr(SEO.description),
    alternates: getAlternates(PATH, locale),
    keywords: SEO.keywords,
    openGraph: {
      type: "article",
      url: getCanonicalUrl(PATH, locale),
      siteName: "Ergo Platform",
      title: tr(SEO.title),
      description: tr(SEO.description),
      images: [{ url: `${origin}${SEO.image}`, width: 1200, height: 630, alt: tr(SEO.title) }],
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr(SEO.title),
      description: tr(SEO.description),
      images: [`${origin}${SEO.image}`],
      site: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
    other: {
      "ai-content-type": "developer-quickstart-agent-payments",
      "ai-topic": "fleet-sdk, ergo-agent-payments, blockchain-developer-tutorial",
    },
  }
}

export default async function QuickstartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const inLanguage = Intl.getCanonicalLocales(locale)[0]
  const path = new URL(getCanonicalUrl(PATH, locale)).pathname
  const tr = await getTranslations({ locale, namespace: "developerTools.quickstart" })
  const FAQ_ITEMS = [
    {
      question: tr("whatIsFleetSDK"),
      answer:
        tr("fleetSDKIsTheOfficialTypeScriptJavaScriptSDK"),
    },
    {
      question: tr("doINeedERGToRunTheQuickstart"),
      answer:
        tr("noTheQuickstartRunsOnErgoTestnetYou"),
    },
    {
      question: tr("howDoesAgentPaymentWorkOnErgo"),
      answer:
        tr("anAgentBuildsATransactionThatCreatesA"),
    },
    {
      question: tr("whatIsAReserveBox"),
      answer:
        tr("aReserveIsAUTxOThatHoldsERG"),
    },
  ]

  const schemas = [
    createTechArticleSchema(path, {
      inLanguage,
      headline: tr(SEO.title),
      description: tr(SEO.description),
      image: SEO.image,
      datePublished: "2026-03-20",
      dateModified: "2026-04-27",
      keywords: SEO.keywords,
      proficiencyLevel: "Beginner",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["developerTools.quickstart", "quickstartPage"]}>
        <QuickstartClient />
      </ClientMessages>
      {locale === "en" && <FaqSection items={FAQ_ITEMS} />}
    </>
  )
}
