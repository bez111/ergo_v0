import type { Metadata } from "next"
import BabelFeesArticleClient from "./BabelFeesClient"
import { createBlogMetadata, createTechArticleSchema } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "babel-fees",
  title: "Babel Fees: Supported Token Fee Paths on Ergo",
  description: "Learn how Ergo's Babel Fees let users cover transaction fees through supported token-to-ERG paths. Miners still receive ERG through on-chain Babel boxes.",
  ogImage: "/og/babel-fees.jpg",
  publishedTime: "2024-11-18T00:00:00Z",
  keywords: [
    "Babel Fees", "supported token fee paths", "Ergo gas abstraction",
    "eUTXO fees", "on-chain fee market", "blockchain UX",
    "SigmaUSD fees", "transaction fee abstraction", "multi-token fees", "Ergo DeFi"
  ],
}

// Metadata
export function generateMetadata(): Metadata {
  return createBlogMetadata(
    SEO.slug,
    SEO.title,
    SEO.description,
    SEO.ogImage,
    SEO.publishedTime,
    SEO.keywords
  )
}

// Page Component
export default function BabelFeesPage() {
  const schemas = [
    {
      ...createTechArticleSchema(`/blog/${SEO.slug}`, {
        headline: SEO.title,
        description: "Most blockchains force users to keep the native coin just to pay gas. Ergo's Babel Fees turn transaction fees into an on-chain market, so users can cover fees through supported token-to-ERG paths while miners still receive ERG.",
        image: SEO.ogImage,
        datePublished: "2024-11-18",
        proficiencyLevel: "Intermediate",
        technicalAudience: "DeFi Users, Blockchain Developers, UX Designers",
        about: [
          { name: "Gas Abstraction" },
          { name: "eUTXO Model" },
          { name: "Transaction Fees" },
        ],
      }),
      wordCount: 2200,
      timeRequired: "PT9M",
      inLanguage: "en",
      genre: "Educational",
    },
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <BabelFeesArticleClient />
    </>
  )
}
