import type { Metadata } from "next"
import { getMessages, getTranslations } from "next-intl/server"
import { InfographicsClient } from "./InfographicsClient"
import { siteConfig } from "@/config/site-config"
import { infographics } from "@/data/infographics"
import { getLocalizedInfographic, type InfographicTranslations } from "@/data/infographics-i18n"
import { Link } from "@/i18n/navigation"
import { toInfographicCard } from "@/lib/infographics"
import { createCollectionSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { ClientMessages } from "@/components/i18n/client-messages"

const origin = siteConfig.siteUrl
const PATH = "/infographics"

const IMAGE = '/og/infographics/ergo-blockchain-introduction-fundamentals.jpg'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "infographicsPage.seo" })
  const url = getCanonicalUrl(PATH, locale)
  const title = t("title")
  const description = t("description")
  return {
    title,
    description,
    alternates: getAlternates(PATH, locale),
    openGraph: {
      type: 'website',
      url,
      siteName: "Ergo Blockchain",
      title,
      description,
      images: [{ url: IMAGE, width: 1200, height: 630, alt: title }],
      locale: getOgLocale(locale)
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [IMAGE],
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
  }
}

export default async function InfographicsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const messages = await getMessages({ locale }) as { infographicItems?: InfographicTranslations }
  const items = infographics.map((item) =>
    toInfographicCard(locale === "en" ? item : getLocalizedInfographic(item, messages.infographicItems)))

  // Custom ItemList for infographics (complex, kept structured)
  const infographicsItemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${origin}${PATH}#itemlist`,
    name: "Ergo Blockchain Infographics Collection",
    description: "Visual guides to Ergo's PoW, eUTXO smart contracts, storage rent, privacy and global settlement.",
    numberOfItems: infographics.length,
    itemListElement: infographics.slice(0, 20).map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "ImageObject",
        "@id": `${origin}/infographics/${item.slug}`,
        name: item.title,
        description: item.shortDescription,
        url: `${origin}/infographics/${item.slug}`,
        contentUrl: `${origin}${item.fullImageUrl}`,
        thumbnailUrl: `${origin}${item.previewImageUrl}`,
        datePublished: item.publishDate,
        author: { "@type": "Organization", name: "Ergo Blockchain" }
      }
    }))
  }

  const schemas = [
    createCollectionSchema({
      name: "Ergo Blockchain Infographics",
      description: "Visual guides to Ergo's PoW, eUTXO smart contracts, storage rent, privacy and global settlement. Save, share, and reuse them with attribution to ergoblockchain.org.",
      url: "/infographics",
    }),
    infographicsItemList,
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["infographicsPage"]}>
        <InfographicsClient items={items} />
      </ClientMessages>

      {/* The gallery shows one page at a time. This list links every infographic for crawlers and visitors without JavaScript. */}
      <section id="all-infographics" aria-label="All infographics" className="container mx-auto max-w-5xl border-t border-neutral-800 px-4 py-16">
        <h2 className="mb-6 text-2xl font-bold text-white md:text-3xl">All Infographics</h2>
        <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.slug}>
              <Link href={`/infographics/${item.slug}`} className="text-neutral-300 underline decoration-neutral-600 underline-offset-4 hover:text-orange-300">
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
