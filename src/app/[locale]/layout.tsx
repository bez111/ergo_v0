/* eslint-disable @typescript-eslint/no-unused-vars */
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { notFound } from 'next/navigation';
import { locales, isRtlLocale, getLocaleConfig, type Locale } from '../../i18n/request';
import { getClientMessages, getTranslations } from '@/lib/messages';
import { ThemeProvider } from "@/components/theme-provider";
import { ErrorBoundary } from "@/components/error-boundary";
import { SiteDocument, siteMetadata } from "@/app/_components/site-document";
import { getOgLocale } from "@/lib/seo/metadata";

export { viewport } from "@/app/viewport";
export const revalidate = 300;
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { siteConfig } from "@/config/site-config";

// Sage chat widget — client-only, lazy-loaded so it doesn't pull
// framer-motion + the chat hook into the initial bundle.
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

  const messages = await getClientMessages(locale as Locale);
  const t = getTranslations(messages, 'seo');

  return {
    ...siteMetadata,
    title: {
      default: t('defaultTitle'),
      template: "%s | Ergo Platform"
    },
    description: t('defaultDescription'),
    keywords: t('keywords').split(', '),
    authors: [{ name: "Ergo Platform" }],
    creator: "Ergo Platform",
    publisher: "Ergo Platform",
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
      siteName: 'Ergo Platform',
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
  const { locale = 'en' } = await params;
  
  if (!locale || !(locales as readonly string[]).includes(locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getClientMessages(locale as Locale);
  const localeConfig = getLocaleConfig(locale);
  const isRtl = isRtlLocale(locale);

  return (
    <SiteDocument lang={localeConfig.hreflang} dir={isRtl ? 'rtl' : 'ltr'}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <ThemeProvider
          attribute="class"
          enableSystem={false}
          defaultTheme="dark"
          disableTransitionOnChange
        >
          <ErrorBoundary>
            <a href="#main-content" className="skip-link">
              Skip to main content
            </a>
            <div className="relative flex min-h-screen flex-col">
              <Header />
              <main id="main-content" className="flex-1" tabIndex={-1}>
                {children}
              </main>
              <Footer />
            </div>
            <SageWidget />
          </ErrorBoundary>
        </ThemeProvider>
      </NextIntlClientProvider>
    </SiteDocument>
  );
}
