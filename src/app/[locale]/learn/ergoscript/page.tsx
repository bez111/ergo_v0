import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import ErgoScriptClient from "./ErgoScriptClient"
import { getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

interface Props {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'learnErgoscript' })

  const title = `${t('title')}`
  const description = t('description')

  return {
    title,
    description,
    keywords: ["ergoscript tutorial", "smart contract programming", "blockchain development", "ergo coding", "defi development", "sigma protocols", "zero knowledge", "contract language"],
    alternates: getAlternates('/learn/ergoscript', locale),
    openGraph: {
      title,
      description,
      url: getCanonicalUrl('/learn/ergoscript', locale),
      siteName: "Ergo Blockchain",
      images: [{ url: "https://www.ergoblockchain.org/og/ergoscript.jpg", width: 1200, height: 630, alt: "ErgoScript Programming Course" }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://www.ergoblockchain.org/og/ergoscript.jpg"]
    }
  }
}

export default function ErgoScriptPage() {
  // Course schema (special type, kept structured)
  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": "https://www.ergoblockchain.org/learn/ergoscript",
    name: "ErgoScript Programming Course",
    description: "Learn to build smart contracts with ErgoScript",
    provider: { "@type": "Organization", name: "Ergo Blockchain" },
    educationalLevel: "Intermediate",
    teaches: ["Smart Contracts", "Blockchain Programming", "ErgoScript", "DeFi Development"],
    timeRequired: "PT40H",
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT5H" }
  }
  
  const schemas = [
    courseSchema,
  ]
  
  return (
    <>
      {renderSchemaScripts(schemas)}
      <ErgoScriptClient />
    </>
  )
}
