import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import WalletClient from './WalletClient'
import { BackgroundWrapper } from '@/components/home/background-wrapper'
import { createBreadcrumbSchema, getAlternates, getCanonicalUrl } from "@/lib/seo"
import { FaqSection } from "@/components/faq-section"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// Metadata
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'wallet' })
  
  return {
    title: t('seo.title'),
    description: t('seo.description'),
    alternates: getAlternates('/wallet', locale),
    openGraph: {
      title: t('seo.ogTitle'),
      description: t('seo.ogDescription'),
      url: getCanonicalUrl('/wallet', locale),
      siteName: "Ergo Blockchain",
      images: [{ url: 'https://www.ergoblockchain.org/og/wallets.jpg', width: 1200, height: 630, alt: 'Ergo Wallets Overview' }],
      type: 'website',
      locale: 'en_US'
    },
    twitter: {
      card: 'summary_large_image',
      title: t('seo.twitterTitle'),
      description: t('seo.twitterDescription'),
      images: ['https://www.ergoblockchain.org/og/wallets.jpg'],
      creator: '@ergoplatform',
      site: '@ergoplatform'
    },
    robots: {
      index: true, follow: true,
      googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 }
    }
  }
}

// Page Component
export default async function WalletPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'wallet.schema' })
  const tFaq = await getTranslations({ locale, namespace: 'wallet.faq' })

  // Custom wallet list schema (complex, keep inline)
  const walletsItemList = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': 'https://www.ergoblockchain.org/wallet#page',
    name: t('name'),
    description: t('description'),
    url: 'https://www.ergoblockchain.org/wallet',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: [
        {
          '@type': 'SoftwareApplication',
          position: 1,
          name: t('wallets.nautilus.name'),
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Chrome, Firefox, Android, iOS',
          description: t('wallets.nautilus.description'),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
        },
        {
          '@type': 'SoftwareApplication',
          position: 2,
          name: t('wallets.satergo.name'),
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Windows, macOS, Linux',
          description: t('wallets.satergo.description'),
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
        }
      ]
    }
  }

  const schemas = [
    walletsItemList,
    createBreadcrumbSchema([{ name: t('name'), href: '/wallet' }]),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <div className="min-h-screen bg-black text-white relative overflow-hidden">
        <BackgroundWrapper>
          <WalletClient />
          <FaqSection items={tFaq.raw("items") as { question: string; answer: string }[]} />
        </BackgroundWrapper>
      </div>
    </>
  )
}
