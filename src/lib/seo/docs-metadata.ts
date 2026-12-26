import type { Metadata } from "next"
import documents from "./docs-metadata.json"
import { getCanonicalUrl } from "./metadata"
import { shouldNoIndex } from "./noindex-config"

const IMAGE = "/og/hubs/developers.jpg"

/**
 * Metadata of a documentation page. Title and description come from the page
 * itself: scripts/build-docs-metadata.mjs collects them before every build.
 */
export function docsMetadata(
  path: keyof typeof documents,
  own: { title?: string; description?: string; keywords?: string[] } = {},
): Metadata {
  const { title, description } = { ...documents[path], ...own }
  const canonical = getCanonicalUrl(path, "en")
  return {
    title: { absolute: `${title} | Ergo Documentation` },
    description,
    ...(own.keywords && { keywords: own.keywords }),
    alternates: { canonical },
    robots: { index: !shouldNoIndex(path), follow: true },
    openGraph: { type: "article", title, description, url: canonical, siteName: "Ergo Blockchain", locale: "en_US", images: [IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [IMAGE] },
  }
}
