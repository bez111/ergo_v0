import { NextResponse } from "next/server"
import { getTranslations } from "next-intl/server"
import { getAllBlogPostsWithUploaded } from "@/app/[locale]/blog/_lib/uploaded-posts"
import { buildSiteSearchIndex } from "@/lib/site-search"

export const revalidate = 3600

/** Everything that the site search finds in English, for programs. */
export async function GET() {
  const t = await getTranslations({ locale: "en" })
  const pages = buildSiteSearchIndex(t, "en", await getAllBlogPostsWithUploaded())
    .map(({ title, href, excerpt, tags, section, type }) => ({ title, url: href, description: excerpt, keywords: tags ?? [], category: section, type }))
  return NextResponse.json({ version: "2.0.0", generated: new Date().toISOString(), pages })
}
