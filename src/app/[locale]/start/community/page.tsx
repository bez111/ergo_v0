import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import CommunityClient from "./CommunityClient"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'start.community.seo' })
  
  return {
    title: t('title'),
    description: t('description'),
    alternates: getAlternates('/start/community', locale),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      url: getCanonicalUrl('/start/community', locale),
      siteName: "Ergo Blockchain",
      images: [{ url: "https://www.ergoblockchain.org/og/community.jpg", width: 1200, height: 630, alt: t('ogAlt') }],
      type: "website",
      locale: getOgLocale(locale)
    },
    twitter: {
      card: "summary_large_image",
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      images: ["https://www.ergoblockchain.org/og/community.jpg"]
    }
  }
}

export default async function CommunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "start.community.schema.faq" })
  const faqItems = (t.raw("items") as { question: string; answer: string }[])

  // Organization schema (special, kept structured)
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": "https://www.ergoblockchain.org/#community",
    name: "Ergo Community",
    description: "Global community of developers, miners, and enthusiasts building on Ergo",
    url: "https://www.ergoblockchain.org/start/community",
    logo: "https://www.ergoblockchain.org/logo.png",
    sameAs: [
      "https://discord.com/invite/ergo-platform-668903786361651200",
      "https://t.me/ergoplatform",
      "https://x.com/BuildOnErgo",
      "https://youtube.com/@ergoplatform",
      "https://medium.com/@buildonergo",
      "https://reddit.com/r/ergonauts",
      "https://ergoforum.org",
      "https://instagram.com/BuildOnErgo",
      "https://github.com/ergoplatform"
    ],
  }
  
  const schemas = [
    organizationSchema,
  ]
  
  return (
    <>
      {renderSchemaScripts(schemas)}
      <CommunityClient />
      <FaqSection items={faqItems} />
    </>
  )
}
