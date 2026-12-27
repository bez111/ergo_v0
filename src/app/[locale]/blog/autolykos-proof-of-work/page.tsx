import type { Metadata } from "next"
import AutolykosArticleClient from "./AutolykosArticleClient"
import { createBlogMetadata, createTechArticleSchema } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "autolykos-proof-of-work",
  title: "Autolykos: Ergo's Sustainable GPU Mining Algorithm",
  description: "Explore Autolykos, Ergo's memory-hard, ASIC-resistant proof-of-work algorithm. Learn why GPU-friendly mining ensures decentralization and long-term sustainability.",
  ogImage: "/og/autolykos-proof-of-work.jpg",
  publishedTime: "2024-11-19T00:00:00Z",
  keywords: [
    "Autolykos mining", "Ergo proof-of-work", "ASIC resistant PoW",
    "GPU mining Ergo", "sustainable proof of work", "memory hard PoW",
    "ergo mining algorithm", "decentralized mining", "fair mining", "GPU friendly crypto"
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
export default function AutolykosProofOfWorkPage() {
  const schemas = [
    {
      ...createTechArticleSchema(`/blog/${SEO.slug}`, {
        headline: SEO.title,
        description: "Autolykos is the Ergo mining algorithm: a memory-hard proof-of-work designed for ASIC-resistant mining, sustainable PoW, and a more decentralised, GPU-friendly Ergo blockchain.",
        image: SEO.ogImage,
        datePublished: "2024-11-19",
        proficiencyLevel: "Intermediate",
        technicalAudience: "Miners, Blockchain Developers, Cryptocurrency Enthusiasts",
        about: [
          { name: "Proof of Work" },
          { name: "GPU Mining" },
          { name: "ASIC Resistance" },
        ],
      }),
      wordCount: 2400,
      timeRequired: "PT10M",
      inLanguage: "en",
      genre: "Educational",
    },
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <AutolykosArticleClient />
    </>
  )
}
