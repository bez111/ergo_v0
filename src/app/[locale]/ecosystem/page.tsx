import type { Metadata } from "next"
import EcosystemClient from "./EcosystemClient"
import { projects as allProjects,sortProjectsForListing } from "./_data"
import { getTranslations } from "next-intl/server"
import { createCollectionSchema,getAlternates,getCanonicalUrl,getOgLocale } from "@/lib/seo"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { siteConfig } from "@/config/site-config"
import { ClientMessages } from "@/components/i18n/client-messages"

export async function generateMetadata({ searchParams, params }: {
  searchParams: Promise<Record<string, string | string[]>>,
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const sp = await searchParams
  const { locale } = await params
  const hasQueries = !!sp && Object.keys(sp).length > 0
  const canonical = getCanonicalUrl('/ecosystem', locale)
  const t = await getTranslations({ locale, namespace: 'ecosystem.seo' })

  return {
    title: t('title'),
    description: t('description'),
    alternates: getAlternates('/ecosystem', locale),
    openGraph: {
      type: "website",
      url: canonical,
      title: t('ogTitle'),
      description: t('ogDescription'),
      images: [{ url: "/og/hubs/ecosystem.jpg", width: 1200, height: 630 }],
      siteName: "Ergo",
      locale: getOgLocale(locale),
    },
    twitter: { card: "summary_large_image", site: siteConfig.twitterHandle, creator: siteConfig.twitterHandle },
    robots: hasQueries ? { index: false, follow: true } : { index: true, follow: true },
  }
}

const sortedAllProjects = sortProjectsForListing(allProjects)

export default async function EcosystemPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const tFaq = await getTranslations({ locale, namespace: "ecosystem.faq" })
  const sorted = sortedAllProjects

  const schemas = [
    // ItemList schema
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${siteConfig.siteUrl}/ecosystem#list`,
      itemListOrder: "Ascending",
      numberOfItems: sorted.length,
      itemListElement: sorted.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "SoftwareApplication",
          name: p.name,
          url: p.url,
          description: p.description,
          applicationCategory: p.category === "DEFI" ? "FinanceApplication" :
                               p.category === "WALLETS" ? "FinanceApplication" :
                               p.category === "GAMING" ? "GameApplication" :
                               p.category === "TOOLS" ? "DeveloperApplication" :
                               "WebApplication",
          operatingSystem: "Web, Windows, macOS, Linux, iOS, Android",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
        },
      })),
    },
    // CollectionPage schema
    createCollectionSchema({
      name: "Ergo Ecosystem",
      description: "Complete directory of dApps, wallets, and tools built on Ergo blockchain",
      url: "/ecosystem",
    }),
    // FAQ
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["ecosystem.title", "ecosystem.subtitle", "ecosystem.featuredProjects", "ecosystem.search", "ecosystem.filters", "ecosystem.projectPage.status", "ecosystemProjects", "ecosystemClient"]}>
        <EcosystemClient />
      </ClientMessages>
      <FaqSection items={tFaq.raw("items") as { question: string; answer: string }[]} />
    </>
  )
}
