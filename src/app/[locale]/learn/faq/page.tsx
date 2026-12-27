import { permanentRedirect } from "next/navigation"

/** The site has one FAQ. This address keeps old links working and opens the technical questions. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  permanentRedirect(`${locale === "en" ? "" : `/${locale}`}/faq?level=technical`)
}
