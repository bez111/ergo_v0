import { NextResponse } from "next/server"
import { getTranslations } from "next-intl/server"
import { getAllBlogPostsWithUploaded } from "@/app/[locale]/blog/_lib/uploaded-posts"
import { locales } from "@/i18n/request"
import { buildSiteSearchIndex } from "@/lib/site-search"

// One prebuilt file per language. The search dialog loads it when a visitor opens it.
export const dynamic = "force-static"
export const dynamicParams = false
export const revalidate = 3600

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale })
  const items = buildSiteSearchIndex(t, locale, await getAllBlogPostsWithUploaded())
  return NextResponse.json({ items })
}
