import type { Metadata } from "next"
import { siteConfig } from "@/config/site-config"
import { getAlternates, getCanonicalUrl, getOgLocale } from "./metadata"

const IMAGE = `${siteConfig.siteUrl}/og/homepage.jpg`

/** What search engines and previews show about a page on paying agents. */
export function agentPageMetadata({ path, locale, title, description, draft }: {
  path: string
  locale: string
  title: string
  description: string
  /** Pages that are not ready to be found in search engines. */
  draft?: true
}): Metadata {
  return {
    title,
    description,
    ...(draft && { robots: { index: false, follow: true } }),
    alternates: getAlternates(path, locale),
    openGraph: {
      type: "article",
      url: getCanonicalUrl(path, locale),
      siteName: "Ergo Blockchain",
      title,
      description,
      images: [{ url: IMAGE, width: 1200, height: 630, alt: title }],
      locale: getOgLocale(locale),
    },
    twitter: { card: "summary_large_image", title, description, images: [IMAGE], site: siteConfig.twitterHandle },
  }
}
