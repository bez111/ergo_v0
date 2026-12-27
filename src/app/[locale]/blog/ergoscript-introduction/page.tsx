import type { Metadata } from "next"
import ErgoScriptArticleClient from "./ErgoScriptArticleClient"
import { createBlogMetadata, createTechArticleSchema } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "ergoscript-introduction",
  title: "ErgoScript Tutorial: Smart Contracts on Ergo Blockchain",
  description: "Learn ErgoScript, Ergo's functional smart contract language for the eUTXO model. Build secure, deterministic dApps with this practical developer guide.",
  ogImage: "/og/ergoscript-introduction.jpg",
  publishedTime: "2024-11-18T00:00:00Z",
  keywords: [
    "ErgoScript introduction", "Ergo smart contracts", "eUTXO scripting language",
    "functional smart contracts", "Ergo developer guide", "ErgoScript tutorial",
    "blockchain programming", "Scala smart contracts", "UTXO smart contracts", "Ergo dApp development"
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
export default function ErgoScriptIntroductionPage() {
  const schemas = [
    {
      ...createTechArticleSchema(`/blog/${SEO.slug}`, {
        headline: SEO.title,
        description: "ErgoScript is the Ergo blockchain's functional smart contract language designed for the eUTXO model. This article explains its design, differences from Solidity, and practical dApp patterns.",
        image: SEO.ogImage,
        datePublished: "2024-11-18",
        proficiencyLevel: "Intermediate",
        technicalAudience: "Blockchain Developers, Smart Contract Engineers, Solidity Developers",
        about: [
          { name: "ErgoScript" },
          { name: "Smart Contracts" },
          { name: "eUTXO Model" },
        ],
      }),
      wordCount: 2600,
      timeRequired: "PT12M",
      inLanguage: "en",
      genre: "Tutorial",
      dependencies: "Basic programming knowledge, understanding of blockchain concepts",
    },
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ErgoScriptArticleClient />
    </>
  )
}
