import type { Metadata } from "next"
import { StorageRentArticleClient } from "./StorageRentClient"
import { createBlogMetadata, createTechArticleSchema } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"

// SEO Configuration
const SEO = {
  slug: "storage-rent",
  title: "How Ergo's Storage Rent Solves Blockchain State Bloat",
  description: "Ergo's storage rent charges small fees on dormant accounts, clearing dust and keeping blockchain state manageable. Learn how this ensures long-term sustainability.",
  ogImage: "/og/storage-rent.jpg",
  publishedTime: "2024-11-14T00:00:00Z",
  keywords: [
    "storage rent", "blockchain state bloat", "ergo demurrage",
    "UTXO scalability", "blockchain sustainability", "decentralization",
    "proof of work", "mining economics", "state management",
    "lost coins recovery", "dust cleanup"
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
export default function StorageRentPage() {
  const schemas = [
    {
      ...createTechArticleSchema(`/blog/${SEO.slug}`, {
        headline: SEO.title,
        description: "Ergo's miners can charge small fees on dormant accounts, clearing dust transactions and ensuring blockchain state stays manageable.",
        image: SEO.ogImage,
        datePublished: "2024-11-14",
        proficiencyLevel: "Intermediate",
        technicalAudience: "Blockchain Developers, Node Operators, Cryptocurrency Users",
        about: [
          { name: "Storage Rent" },
          { name: "Blockchain State Bloat" },
          { name: "UTXO Model" },
          { name: "Demurrage" },
        ],
      }),
      wordCount: 2000,
      timeRequired: "PT8M",
      inLanguage: "en",
      genre: "Educational",
      dependencies: "Ergo blockchain, UTXO model understanding",
    },
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <StorageRentArticleClient />
    </>
  )
}
