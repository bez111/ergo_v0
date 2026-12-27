import { getTranslations, setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import { siteConfig } from "@/config/site-config"
import type { Metadata } from "next"
import { SlidersHorizontal } from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { PolicyPlaygroundClient } from "./PolicyPlaygroundClient"
import { ClientMessages } from "@/components/i18n/client-messages"

const BASE_URL = "https://www.ergoblockchain.org"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.policy" })

  return {
    title: tr("walletAgentPolicyPlaygroundErgoAgentPayments"),
    description:
      tr("anInteractivePolicyCheckPlaygroundForErgoWallet"),
    alternates: getAlternates("/build/agent-payments/policy-playground", locale),
    openGraph: {
      title: tr("ergoWalletAgentPolicyPlayground"),
      description:
        tr("testTheMachineReadableWalletAgentPolicyVerdict"),
      url: getCanonicalUrl("/build/agent-payments/policy-playground", locale),
      siteName: "Ergo Blockchain",
      images: [
        {
          url: `${BASE_URL}/og/agent-economy.jpg`,
          width: 1200,
          height: 630,
          alt: tr("ergoWalletAgentPolicyPlaygroundCaption"),
        },
      ],
      type: "website",
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr("ergoWalletAgentPolicyPlayground"),
      description:
        tr("changeAProposedWalletActionAndInspectThe"),
      images: [`${BASE_URL}/og/agent-economy.jpg`],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
  }
}

export default async function WalletAgentPolicyPlaygroundPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const tr = await getTranslations({ locale, namespace: "developerTools.policy" })
  return (
    <BackgroundWrapper>
      <DemoNotice />
      <div className="min-h-screen text-white">
        <section className="relative overflow-hidden border-b border-white/10 px-4 pb-10 pt-28 sm:px-6 lg:px-8">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/70 to-transparent" />
          <div className="mx-auto max-w-7xl">
            <Breadcrumbs
              items={[
                { name: tr("build"), href: "/build" },
                { name: tr("agentPayments"), href: "/build/agent-payments" },
                { name: tr("policyPlayground"), href: "/build/agent-payments/policy-playground" },
              ]}
              className="mb-8"
            />

            <div className="max-w-5xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-orange-300" />
                <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-orange-300">
                  {tr("tryThePolicyVerdict")}
                </span>
              </div>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-7xl">
                {tr("breakThePolicyBeforeAWalletEverSees")}
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                {tr("thisPlaygroundCallsTheSamePolicyCheckAPI")}
              </p>
            </div>
          </div>
        </section>

        <ClientMessages locale={locale} pick={["developerTools.policy"]}>
          <PolicyPlaygroundClient />
        </ClientMessages>
      </div>
    </BackgroundWrapper>
  )
}
