import type { Metadata } from "next"
import { OraclePoolsExplainedClient } from "./OraclePoolsExplainedClient"
import { createBlogMetadata, createTechArticleSchema } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "oracle-pools-explained",
  title: "Ergo Oracle Pools: A Trust-Minimised Oracle Model Explained",
  description: "Learn how Ergo's decentralized oracle pools minimize trust assumptions through on-chain aggregation, permissionless participation, and transparent data storage in eUTXOs.",
  ogImage: "/og/oracle-pools-explained.jpg",
  publishedTime: "2024-01-20T00:00:00Z",
  keywords: [
    "ergo oracle pools", "decentralized oracles", "trust-minimized oracles",
    "on-chain aggregation", "permissionless oracles", "eUTXO oracles",
    "blockchain oracles", "oracle security", "DeFi oracles",
    "oracle manipulation", "oracle attacks", "chainlink alternative",
    "oracle decentralization", "smart contract oracles"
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
export default function OraclePoolsExplainedPage() {
  const schemas = [
    {
      ...createTechArticleSchema(`/blog/${SEO.slug}`, {
        headline: SEO.title,
        description: SEO.description,
        image: SEO.ogImage,
        datePublished: "2024-01-20",
        about: [
          { name: "Oracle Pools" },
          { name: "Decentralized Finance" },
          { name: "Smart Contracts" },
        ],
      }),
      wordCount: 2800,
      timeRequired: "PT12M",
      inLanguage: "en",
    },
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <OraclePoolsExplainedClient />
    </>
  )
}
