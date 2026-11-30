import type { Metadata } from "next"
import { headers } from "next/headers"
import { docsPathHeader } from "@/i18n/routing"
import { getCanonicalUrl } from "@/lib/seo/metadata"
import { DocsLayoutClient } from "./DocsLayoutClient"

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const pathname = (await headers()).get(docsPathHeader)
  return {
    alternates: { canonical: pathname ? getCanonicalUrl(pathname, locale) : "./" },
  }
}

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <DocsLayoutClient>{children}</DocsLayoutClient>
}
