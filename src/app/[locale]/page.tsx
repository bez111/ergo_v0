import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AgentEconomySection } from "@/components/home/agent-economy-section";
import { AutonomousClearingSection } from "@/components/home/autonomous-clearing-section";
import { BackgroundWrapper } from "@/components/home/background-wrapper";
import { BlogSectionHome } from "@/components/home/blog-section-home";
import { BuildForScale } from "@/components/home/build-for-scale";
import { FAQSimple } from "@/components/home/faq-simple";
import { FinalCTASimple } from "@/components/home/final-cta-simple";
import { HeroFinal } from "@/components/home/hero-final";
import { JoinCommunity } from "@/components/home/join-community";
import { LatestReceiptSection } from "@/components/home/latest-receipt-section";
import { LiveNetworkStats } from "@/components/home/live-network-stats";
import { MadeForMassAdoption } from "@/components/home/made-for-mass-adoption";
import { PoweredByErgo } from "@/components/home/powered-by-ergo";
import { WhyErgo } from "@/components/home/why-ergo-new";
import { ClientMessages } from "@/components/i18n/client-messages";
import { ERGProductSchema } from "@/components/seo/erg-product-schema";
import { siteConfig } from '@/config/site-config';
import { getAlternates, getOgLocale } from "@/lib/seo/metadata";
import { getAllBlogPostsWithUploaded } from './blog/_lib/uploaded-posts';

// New articles from the blog CMS appear within five minutes.
export const revalidate = 300;

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo.home.meta' });
  
  const canonicalUrl = locale === 'en' ? siteConfig.siteUrl : `${siteConfig.siteUrl}/${locale}`;
  
  return {
    title: t('title'),
    description: t('description'),
    keywords: t('keywords'),
    alternates: getAlternates('/', locale),
    openGraph: {
      title: t('og.title'),
      description: t('og.description'),
      url: canonicalUrl,
      siteName: t('og.siteName'),
      type: "website",
      locale: getOgLocale(locale),
      images: [{
        url: "https://www.ergoblockchain.org/og/homepage.jpg",
        width: 1200,
        height: 630,
        alt: t('og.imageAlt')
      }]
    },
    twitter: {
      card: "summary_large_image",
      title: t('twitter.title'),
      description: t('twitter.description'),
      images: ["https://www.ergoblockchain.org/og/homepage.jpg"],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle
    }
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  const homeBlogPosts = await getAllBlogPostsWithUploaded();

  return (
    <>
      <ERGProductSchema />

      <ClientMessages locale={locale} pick={["hero"]}>
        <div className="min-h-screen bg-black text-white relative overflow-hidden">
          <BackgroundWrapper>
            <HeroFinal />
            <LatestReceiptSection />
            <AutonomousClearingSection />
            <AgentEconomySection />
            <WhyErgo />
            <LiveNetworkStats />
            <BuildForScale />
            <MadeForMassAdoption />
            <PoweredByErgo />
            <BlogSectionHome posts={homeBlogPosts} />
            <JoinCommunity />
            <FAQSimple />
            <FinalCTASimple />
          </BackgroundWrapper>
        </div>
      </ClientMessages>
    </>
  );
}
