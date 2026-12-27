import { getTranslations, setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import type { Metadata } from "next"
import { getCanonicalUrl } from "@/lib/seo"
import { createHubMetadata } from "@/lib/seo/metadata"
import { AgentPaymentsClient } from "./AgentPaymentsClient"
import { JsonLd } from "@/components/seo/json-ld"


type Params = { params: Promise<{ locale: string }> }

const headline = async (locale: string) => {
  const t = await getTranslations({ locale, namespace: "buildPage.hero" })
  return { title: `${t("titleStart")}${t("titleHighlight")}`, description: t("description") }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  const { title, description } = await headline(locale)
  return createHubMetadata("/build/agent-payments", title, description, "/og/agent-payments.jpg", [], locale)
}

export default async function AgentPaymentsPage({ params }: Params) {
  const { locale } = await params
  setRequestLocale(locale)
  const [{ title, description }, build] = await Promise.all([headline(locale), getTranslations({ locale, namespace: "buildPage" })])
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
        headline: title,
        description,
        proficiencyLevel: "Advanced",
        about: ["Fleet SDK", "ErgoScript", "ChainCash"].map(name => ({ "@type": "Thing", name })),
      },
    ],
  }
  return (
    <BackgroundWrapper>
      <JsonLd data={agentPaymentsSchema} />
      <DemoNotice />
      <AgentPaymentsClient />
    </BackgroundWrapper>
  )
}
