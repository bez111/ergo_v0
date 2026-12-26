import type { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import { getTranslations } from "next-intl/server"
import GrantsClient from "./GrantsClient"
import { generateKnowledgeGraph } from "@/lib/entity-knowledge-graph"
import { getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

interface Props {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'ecosystem.grantsPage' })

  const title = t('seo.title')
  const description = t('seo.description')

  return {
    title,
    description,
    keywords: ["ergo grants", "blockchain funding", "developer grants", "crypto grants", "defi funding", "ergo foundation", "project funding", "open source grants"],
    alternates: getAlternates('/ecosystem/grants', locale),
    openGraph: {
      title,
      description,
      url: getCanonicalUrl('/ecosystem/grants', locale),
      siteName: "Ergo Blockchain",
      images: [{
        url: "https://www.ergoblockchain.org/og/grants.jpg",
        width: 1200,
        height: 630,
        alt: "Ergo Grants Program"
      }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["https://www.ergoblockchain.org/og/grants.jpg"],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true
      }
    }
  }
}

export default function GrantsPage() {
  return (
    <>
      {renderSchemaScripts([generateKnowledgeGraph("ecosystem")])}
      <GrantsClient />
    </>
  )
}
