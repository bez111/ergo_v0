import type { Metadata } from "next"
import { headers } from "next/headers"
import { docsPathHeader } from "@/i18n/routing"
import { shouldNoIndex } from "@/lib/seo/noindex-config"
import documents from "@/lib/seo/docs-metadata.json"
import { getCanonicalUrl } from "@/lib/seo/metadata"
import { DocsLayoutClient } from "./DocsLayoutClient"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const pathname = (await headers()).get(docsPathHeader)
  if (!pathname) return {}
  const doc = documents[pathname as keyof typeof documents]
  const canonical = getCanonicalUrl(pathname, locale)
  return {
    alternates: { canonical },
    robots: { index: !shouldNoIndex(pathname), follow: true },
    ...(doc && {
      title: { absolute: `${doc.title} | Ergo Documentation` },
      description: doc.description,
      openGraph: { type: "article", title: doc.title, description: doc.description, url: canonical,
        siteName: "Ergo Platform", locale: "en_US", images: ["/og/hubs/developers.jpg"] },
      twitter: { card: "summary_large_image", title: doc.title, description: doc.description, images: ["/og/hubs/developers.jpg"] },
    }),
  }
}

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const initialPath = (await headers()).get(docsPathHeader) || "/docs"
  return <DocsLayoutClient initialPath={initialPath}>{children}</DocsLayoutClient>
}
