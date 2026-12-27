import type { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import { getTranslations } from "next-intl/server"
import MapClient from "./MapClient"
import { projects } from "../_data"
import { generateKnowledgeGraph } from "@/lib/entity-knowledge-graph"
import { createWebApplicationSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { ClientMessages } from "@/components/i18n/client-messages"

interface Props {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'ecosystem.map.seo' })

  const title = t('title')
  const description = t('description')

  return {
    title,
    description,
    keywords: ["ergo ecosystem", "defi map", "dapp directory", "blockchain ecosystem", "ergo projects", "interactive map", "defi protocols", "crypto ecosystem"],
    alternates: getAlternates('/ecosystem/map', locale),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      url: getCanonicalUrl('/ecosystem/map', locale),
      siteName: "Ergo Blockchain",
      images: [{
        url: "https://www.ergoblockchain.org/og/ecosystem-map.jpg",
        width: 1200,
        height: 630,
        alt: "Ergo Ecosystem Interactive Map"
      }],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      images: ["https://www.ergoblockchain.org/og/ecosystem-map.jpg"],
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

export default async function EcosystemMapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // Centralized SEO schemas
  const mapSchema = createWebApplicationSchema({
    name: "Ergo Ecosystem Interactive Map",
    description: "Visual explorer for Ergo blockchain projects and applications",
    applicationCategory: "VisualizationApplication",
    url: "https://www.ergoblockchain.org/ecosystem/map",
  })

  const knowledgeGraph = generateKnowledgeGraph("ecosystem")
  const operational = projects
    .filter((project) => project.status === "OPERATIONAL")
    .map(({ slug, name, category }) => ({ slug, name, category }))

  return (
    <>
      {renderSchemaScripts([mapSchema, knowledgeGraph])}
      <ClientMessages locale={locale} pick={["mapClient", "ecosystem.filters"]}>
        <MapClient projects={operational} />
      </ClientMessages>
    </>
  )
}
