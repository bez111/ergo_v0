import { permanentRedirect } from "next/navigation"

const BLOG_MANIFESTO_PATH = "/blog/agent-economy-manifesto"

export default async function AgentEconomyManifestoRedirect({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  permanentRedirect(locale === "en" ? BLOG_MANIFESTO_PATH : `/${locale}${BLOG_MANIFESTO_PATH}`)
}
