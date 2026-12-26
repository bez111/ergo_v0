import { Metadata } from "next"
import { getTranslations } from "next-intl/server"
import { createTechArticleSchema, createHowToSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "privacy",
  ogImage: "/og/use/og-privacy.jpg",
  canonicalPath: "/use/privacy",
}

// i18n Metadata
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'use.privacy.seo' })
  
  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      images: [SEO.ogImage],
      type: "website",
      url: getCanonicalUrl(SEO.canonicalPath, locale),
    },
    twitter: {
      card: "summary_large_image",
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      images: [SEO.ogImage],
    },
    alternates: getAlternates(SEO.canonicalPath, locale),
  }
}

// Layout with Schemas
export default function PrivacyLayout({ children }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const schemas = [
    createTechArticleSchema(`/use/${SEO.slug}`, {
      headline: "Privacy & Confidentiality on Ergo",
      description: "Optional privacy features with ErgoMixer, Sigma protocols, and zero-knowledge proofs. Protect your financial data.",
      image: SEO.ogImage,
      datePublished: "2024-01-01",
      keywords: ["ErgoMixer", "privacy", "Sigma protocols", "zero-knowledge proofs"],
      about: [
        { name: "Privacy" },
        { name: "ErgoMixer" },
        { name: "Zero-knowledge proofs" },
      ],
    }),
    createHowToSchema({
      name: "How to Use ErgoMixer for Privacy",
      description: "Step-by-step guide to mixing ERG for enhanced privacy",
      steps: [
        { name: "Set up Wallet", text: "Download and configure an Ergo wallet" },
        { name: "Access ErgoMixer", text: "Visit the ErgoMixer application" },
        { name: "Configure Mixing", text: "Select mixing parameters and amounts" },
        { name: "Mix Coins", text: "Execute the mixing transaction and wait for completion" },
      ],
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      {children}
    </>
  )
}
