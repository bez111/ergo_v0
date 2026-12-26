import { ergoProtocolFacts } from "@/lib/protocol-facts";
import type { Metadata } from "next"
import "@/app/globals.css"
import { siteConfig } from "@/config/site-config";
import { ConsentedAnalytics } from "@/components/analytics/consent";
import { Suspense } from "react";
import { preload } from "react-dom";
import { createOrganizationSchema, createWebSiteSchema } from "@/lib/seo";
import { renderSchemaScripts } from "@/components/seo/SEOSchemas";

const rootTitle = "Ergo — Public Proof Surface for Autonomous Work";
const rootDescription =
  "Ergo is a PoW/eUTXO clearing layer and public proof surface for autonomous work: programmable acceptance, receipt bundles, wallet policy, and audit-gated settlement.";

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: rootTitle,
    template: "%s | Ergo Platform"
  },
  description: rootDescription,
  keywords: [
    "ergo blockchain",
    "Ergo",
    "ERG",
    "ERG coin",
    "ERG wallet",
    "buy ERG",
    "PoW blockchain",
    "autonomous work settlement",
    "public proof surface",
    "verifiable receipts",
    "agent economy",
    "autonomous work clearing",
    "agent settlement receipts",
    "programmable credit",
    "task-conditioned settlement",
    "AI agent payments",
    "agentic blockchain",
    "blockchain for AI agents",
    "autonomous AI payments blockchain",
    "machine-to-machine payments",
    "smart contracts",
    "DeFi platform",
    "UTXO DeFi",
    "ErgoScript",
    "Sigma Protocols",
    "Autolykos",
    "GPU mining",
    "ASIC resistant mining",
    "Babel Fees",
    "Storage Rent",
    "NiPoPoWs",
    "Oracle Pools",
    "native tokens",
    "ErgoMixer",
    "SigmaUSD",
    "Rosen Bridge",
    "Spectrum Finance",
    "eUTXO model",
    "proof of work",
    "censorship resistant money",
    "sound money",
    "fair launch cryptocurrency",
    "no premine",
    "cypherpunk blockchain",
    "MEV resistance",
    "cryptocurrency",
    "blockchain development",
    "decentralized finance",
    "privacy blockchain",
    "autonomous agent settlement",
    "autonomous agent payments",
    "ergo agent economy",
  ],
  authors: [{ name: ergoProtocolFacts.publisher.name }],
  creator: ergoProtocolFacts.publisher.name,
  publisher: ergoProtocolFacts.publisher.name,
  // Explicit icon graph. scripts/build-icons.mjs regenerates the files
  // from public/icon.svg so they always match the brand mark used in the
  // header. Modern browsers (Firefox, Chrome, Safari) prefer the SVG; the
  // multi-size .ico covers older clients; apple-touch-icon is what
  // WhatsApp / iOS / many share-preview crawlers fall back to when no
  // OpenGraph image is present.
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512x512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.json",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.siteUrl,
    siteName: 'Ergo Platform',
    title: rootTitle,
    description: rootDescription,
    images: [
      {
        // Absolute URLs — Telegram and several other share-preview
        // crawlers ignore relative paths even with metadataBase set.
        url: `${siteConfig.siteUrl}/og-image.png`,
        secureUrl: `${siteConfig.siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: 'Ergo — Public Proof Surface for Autonomous Work',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: rootTitle,
    description: rootDescription,
    images: [`${siteConfig.siteUrl}/og-image.png`],
    creator: siteConfig.twitterHandle,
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
}

// Site-wide JSON-LD via centralized SEO module. Keep this as one script so
// Next/head processing never sees adjacent JSON documents as one payload.
const siteSchemaGraph = {
  "@context": "https://schema.org",
  "@graph": [createOrganizationSchema(), createWebSiteSchema()],
}

const preloadFont = (href: string) => preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

export function SiteDocument({
  children, lang, dir = "ltr",
}: {
  children: React.ReactNode;
  lang: string;
  dir?: "ltr" | "rtl";
}) {
  // Every page is set in Inter. Asked for together with the styles, it arrives before the text is drawn.
  preloadFont("/fonts/inter-latin.woff2");
  if (lang === "ru") preloadFont("/fonts/inter-cyrillic.woff2");

  return (
    <html
      lang={lang}
      dir={dir}
      className="dark"
      suppressHydrationWarning
    >
      <head>
        {/* OpenSearch — lets browsers add Ergo site search to their search bar */}
        <link rel="search" type="application/opensearchdescription+xml" href="/opensearch.xml" title="Ergo Platform" />
        {renderSchemaScripts([siteSchemaGraph])}
      </head>
      <body className="min-h-screen bg-background font-sans antialiased" suppressHydrationWarning>
        <Suspense>
          <ConsentedAnalytics />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
