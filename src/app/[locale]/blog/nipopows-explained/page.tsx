import type { Metadata } from "next"
import NiPoPoWsExplainedClient from "./NiPoPoWsExplainedClient"
import { createBlogMetadata, createTechArticleSchema } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "nipopows-explained",
  title: "NiPoPoWs: Trustless Light Clients & Bridges on Ergo",
  description: "Learn how NiPoPoWs (Non-Interactive Proofs of Proof-of-Work) enable lightweight blockchain verification, stateless clients, and trustless cross-chain bridges on Ergo.",
  ogImage: "/og/nipopows-explained.jpg",
  publishedTime: "2024-01-15T00:00:00Z",
  keywords: [
    "nipopow", "non-interactive proofs of proof-of-work", "ergo nipopow",
    "popow", "proof-of-work light client", "lightweight blockchain proofs",
    "blockchain scalability", "trustless bridges", "superblocks",
    "succinct proofs", "bitcoin spv", "stateless clients", "interoperability"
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
export default function NiPoPoWsExplainedPage() {
  const schemas = [
    {
      ...createTechArticleSchema(`/blog/${SEO.slug}`, {
        headline: SEO.title,
        description: SEO.description,
        image: SEO.ogImage,
        datePublished: "2024-01-15",
        about: [
          { name: "Non-Interactive Proofs of Proof-of-Work" },
          { name: "Light Client" },
          { name: "Cross-Chain Bridge" },
        ],
      }),
      wordCount: 1200,
      timeRequired: "PT8M",
      inLanguage: "en",
    },
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <NiPoPoWsExplainedClient />
    </>
  )
}
