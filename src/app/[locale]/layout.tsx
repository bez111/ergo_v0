import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from 'next/navigation';
import { locales, isRtlLocale, getLocaleConfig } from '../../i18n/request';
import { pickMessages, SHARED_MESSAGES } from '@/i18n/pick-messages';
import { ErrorBoundary } from "@/components/error-boundary";
import { SiteDocument, siteMetadata } from "@/app/_components/site-document";
import { getOgLocale } from "@/lib/seo/metadata";

export { viewport } from "@/app/viewport";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { siteConfig } from "@/config/site-config";
import { RevealOnScroll } from '@/components/reveal-on-scroll';

// Loaded separately: the chat is not part of what a page needs to start.
const SageWidget = dynamic(
  () => import("@/components/sage/SageWidget").then((m) => m.SageWidget),
  { ssr: true },
);


interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  
  if (!(locales as readonly string[]).includes(locale)) {
    notFound();
  }

  const t = await getTranslations({ locale, namespace: 'seo' });

  return {
    ...siteMetadata,
    title: {
      default: t('defaultTitle'),
      template: "%s | Ergo Blockchain"
    },
    description: t('defaultDescription'),
    keywords: t('keywords').split(', '),
    authors: [{ name: "Ergo Blockchain" }],
    creator: "Ergo Blockchain",
    publisher: "Ergo Blockchain",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      type: 'website',
      locale: getOgLocale(locale),
      url: `${siteConfig.siteUrl}`,
      siteName: "Ergo Blockchain",
      title: t('defaultTitle'),
      description: t('defaultDescription'),
      images: [
        {
          // Absolute URLs — Telegram / WhatsApp ignore relative paths
          // even when metadataBase is set.
          url: `${siteConfig.siteUrl}/og-image.png`,
          secureUrl: `${siteConfig.siteUrl}/og-image.png`,
          width: 1200,
          height: 630,
          alt: t('home.meta.og.imageAlt'),
          type: 'image/png',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('defaultTitle'),
      description: t('defaultDescription'),
      images: [`${siteConfig.siteUrl}/og-image.png`],
      creator: `${siteConfig.twitterHandle}`,
    },
  };
}

// Pre-build EN statically; localized routes render on-demand so the release
// build stays reliable while preserving full locale coverage.
const STATIC_LOCALES = ['en'] as const;

export function generateStaticParams() {
  return STATIC_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const known = (locales as readonly string[]).includes(locale);

  // The page renders at the same time as this layout. Without a language its texts would read the request
  // headers, and an unknown address such as /ads.txt would end in an error 500 instead of "not found".
  setRequestLocale(known ? locale : 'en');
  if (!known) notFound();

  const t = await getTranslations({ locale, namespace: 'common' });
  const messages = pickMessages(await getMessages({ locale }), SHARED_MESSAGES);
  const localeConfig = getLocaleConfig(locale);
  const isRtl = isRtlLocale(locale);

  return (
    <SiteDocument lang={localeConfig.hreflang} dir={isRtl ? 'rtl' : 'ltr'}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <ErrorBoundary>
          <a href="#main-content" className="skip-link">
            {t('skip_to_main_content')}
          </a>
          <div className="relative flex min-h-screen flex-col">
            <Header />
            <main id="main-content" className="flex-1" tabIndex={-1}>
              {children}
            </main>
            <Footer />
          </div>
          <SageWidget label={t('askSage')} />
          <RevealOnScroll />
        </ErrorBoundary>
      </NextIntlClientProvider>
    </SiteDocument>
  );
}
