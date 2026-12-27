import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { AgentHero } from "@/components/home/agent-hero";
import { AgentProjects, HowItWorks, PaymentComparison, StatusToday, UseCases, WhyErgoBlockchain } from "@/components/home/agent-sections";
import { BackgroundWrapper } from "@/components/home/background-wrapper";
import { BlogSectionHome } from "@/components/home/blog-section-home";
import { FAQSimple } from "@/components/home/faq-simple";
import { FinalCTASimple } from "@/components/home/final-cta-simple";
import { ClientMessages } from "@/components/i18n/client-messages";
import { JobDemo } from "@/components/job-demo/job-demo";
import { siteConfig } from '@/config/site-config';
import { getAlternates, getOgLocale } from "@/lib/seo/metadata";
import { getAllBlogPostsWithUploaded } from './blog/_lib/uploaded-posts';

// New articles from the blog CMS appear within five minutes.
export const revalidate = 300;

/** Articles that explain why and how agents are paid. New articles about agents take their places. */
const EVERGREEN = ["agents-cant-use-stripe", "ergoscript-acceptance-predicates", "build-agent-pays-for-api"];
const NEW_SINCE = "2026-12-01";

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
  const articles = await getAllBlogPostsWithUploaded();
  const posts = [
    ...articles.filter((post) => post.date >= NEW_SINCE && post.tags?.some((tag) => /agent/i.test(tag))),
    ...EVERGREEN.flatMap((slug) => articles.find((post) => post.slug === slug) ?? []),
  ].slice(0, 3);

  return (
    <div className="bg-black text-white">
      <BackgroundWrapper>
        <AgentHero />
        <ClientMessages locale={locale} pick={["jobDemo"]}>
          <JobDemo />
        </ClientMessages>
        <HowItWorks />
        <UseCases />
        <WhyErgoBlockchain />
        <PaymentComparison />
        <StatusToday />
        <AgentProjects />
        <BlogSectionHome posts={posts} />
        <FAQSimple />
        <FinalCTASimple />
      </BackgroundWrapper>
    </div>
  );
}
