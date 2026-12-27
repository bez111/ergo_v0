import { getTranslations, setRequestLocale } from "next-intl/server"
import { useTranslations } from "next-intl"
import type { Metadata } from "next"
import dynamic from "next/dynamic"
import { siteConfig } from "@/config/site-config"
import { createTechArticleSchema, getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { ClientMessages } from "@/components/i18n/client-messages"
import recorded from "../../../../../examples/pay-on-acceptance/recorded.json"

const ErgoScriptPlaygroundClient = dynamic(
  () => import("./ErgoScriptPlaygroundClient").then((mod) => mod.ErgoScriptPlaygroundClient),
  {
    loading: function LoadingWorkbench() {
      const tr = useTranslations("developerTools.playground")
      return (
      <div className="min-h-screen bg-black px-4 py-24 text-white">
        <div className="mx-auto max-w-6xl rounded-lg border border-white/10 bg-white/[0.03] p-6 font-mono text-sm text-neutral-400">
          <div className="mb-3 text-xs uppercase tracking-[0.22em] text-orange-200">{tr("ergoScriptPlayground")}</div>
          <div className="text-lg font-semibold text-white">{tr("browserWorkbenchForErgoScriptContracts")}</div>
          <div className="mt-2 max-w-2xl leading-relaxed">
            {tr("monacoEditorFleetCompilerPathsAndSigmaRust")}
          </div>
        </div>
      </div>
      )
    },
  },
)

const PATH = "/build/playground"
const TITLE = "ergoScriptPlaygroundMonacoSigmaRustWASM"
const DESCRIPTION =
  "compileErgoScriptInTheBrowserInspectErgoTreeOutput"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.playground" })

  return {
    title: tr(TITLE),
    description: tr(DESCRIPTION),
    alternates: getAlternates(PATH, locale),
    keywords: tr("keywordTags").split(/[,،，、]/).map(term => term.trim()),
    openGraph: {
      type: "website",
      url: getCanonicalUrl(PATH, locale),
      siteName: "Ergo Blockchain",
      title: tr(TITLE),
      description: tr(DESCRIPTION),
      images: [{ url: `${siteConfig.siteUrl}/og/agent-economy.jpg`, width: 1200, height: 630, alt: tr(TITLE) }],
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr(TITLE),
      description: tr(DESCRIPTION),
      images: [`${siteConfig.siteUrl}/og/agent-economy.jpg`],
      site: siteConfig.twitterHandle,
    },
    robots: { index: true, follow: true },
    other: {
      "ai-content-type": "developer-tool-ergoscript-playground",
      "ai-topic": "ErgoScript, sigma-rust WASM, ErgoTree, P2S address, Fleet compiler",
    },
  }
}

export default async function ErgoScriptPlaygroundPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const inLanguage = Intl.getCanonicalLocales(locale)[0]
  const path = new URL(getCanonicalUrl(PATH, locale)).pathname
  const tr = await getTranslations({ locale, namespace: "developerTools.playground" })
  const schemas = [
    createTechArticleSchema(path, {
      inLanguage,
      headline: tr(TITLE),
      description: tr(DESCRIPTION),
      image: "/og/agent-economy.jpg",
      datePublished: "2026-05-15",
      dateModified: "2026-05-15",
      keywords: tr("keywordTags").split(/[,،，、]/).map(term => term.trim()),
      proficiencyLevel: "Intermediate",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["developerTools.playground"]}>
        <ErgoScriptPlaygroundClient jobContract={recorded.source} />
      </ClientMessages>
    </>
  )
}
