import { Metadata } from 'next';
import { getOgLocale } from "@/lib/seo"
import { notFound } from 'next/navigation';
import { getMessages } from 'next-intl/server';
import { UniversalInfographicClient } from '@/components/infographics/UniversalInfographicClient';
import { infographics } from '@/data/infographics';
import { getLocalizedInfographic, type InfographicTranslations } from '@/data/infographics-i18n';
import { siteConfig } from '@/config/site-config';
import { shareImage } from '@/lib/seo/share-image';
import { selectPrebuildParams } from '@/lib/build-surface';

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const baseInfographic = infographics.find(item => item.slug === params.slug);

  if (!baseInfographic) {
    return {
      title: 'Infographic Not Found',
      description: 'The requested infographic could not be found.',
    };
  }

  // Get translations for non-English locales
  let infographic = baseInfographic;
  if (params.locale !== 'en') {
    try {
      const messages = await getMessages({ locale: params.locale }) as { infographicItems?: InfographicTranslations };
      infographic = getLocalizedInfographic(baseInfographic, messages?.infographicItems);
    } catch {
      // Fallback to English
    }
  }

  const origin = siteConfig.siteUrl;
  const url = `${origin}/infographics/${infographic.slug}`;
  const title = `${infographic.title} - Ergo Infographics`;
  const description = infographic.seoDescription || infographic.shortDescription;

  return {
    title,
    description,
    keywords: infographic.tags,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      siteName: "Ergo Blockchain",
      title,
      description,
      images: [{
        url: shareImage(infographic.ogImageUrl || infographic.fullImageUrl),
        width: 1200,
        height: 630,
        alt: infographic.imageAlt
      }],
      locale: getOgLocale(params.locale),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [shareImage(infographic.ogImageUrl || infographic.fullImageUrl)],
      site: siteConfig.twitterHandle,
      creator: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
  };
}

export async function generateStaticParams() {
  return selectPrebuildParams("infographics", infographics, (infographic) => ({
    slug: infographic.slug,
  }));
}

export default async function InfographicDetailPage(props: Props) {
  const params = await props.params;
  const baseInfographic = infographics.find(item => item.slug === params.slug);

  if (!baseInfographic) {
    notFound();
  }

  // Get translations for non-English locales
  let infographic = baseInfographic;
  if (params.locale !== 'en') {
    try {
      const messages = await getMessages({ locale: params.locale }) as { infographicItems?: InfographicTranslations };
      infographic = getLocalizedInfographic(baseInfographic, messages?.infographicItems);
    } catch {
      // Fallback to English
    }
  }

  return <UniversalInfographicClient infographic={infographic} />;
}
