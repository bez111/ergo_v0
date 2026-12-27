import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import LearnClient from "./LearnClient"
import { siteConfig } from "@/config/site-config"
import { createHubMetadata } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { ClientMessages } from "@/components/i18n/client-messages"

const learnUrl = `${siteConfig.siteUrl}/learn`

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "learn.hub.seo" })
  return createHubMetadata("/learn", t("title"), t("description"), "/og/hubs/learn.jpg", [], locale)
}

// Page Component
export default async function LearnPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // Custom Course schema (complex, kept structured)
  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${learnUrl}#course`,
    name: "Ergo Learning Hub",
    description: "A structured set of paths that teach Ergo fundamentals, developer tooling, privacy design, and research-grade economics.",
    provider: { "@type": "Organization", name: "Ergo Blockchain", url: siteConfig.siteUrl },
    audience: { "@type": "Audience", audienceType: "Developers, founders, researchers, privacy builders" },
    educationalLevel: "Beginner to advanced",
    hasCourseInstance: [
      { "@type": "CourseInstance", name: "ErgoScript Builder Path", description: "Hands-on lessons for ErgoScript patterns, determinism, and deployment.", courseMode: "online", duration: "PT20H" },
      { "@type": "CourseInstance", name: "Privacy & Sigma Protocols", description: "Interactive explainer of Sigma-protocols, mixers, and selective disclosure flows.", courseMode: "online" },
      { "@type": "CourseInstance", name: "Research & Tokenomics Library", description: "Original whitepapers, Storage Rent models, and Autolykos research decks.", courseMode: "online" }
    ]
  }

  const schemas = [
    courseSchema,
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["learn.hub", "learn.title"]}>
        <LearnClient />
      </ClientMessages>
    </>
  )
}
