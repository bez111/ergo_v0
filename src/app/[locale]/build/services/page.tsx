import { getTranslations } from "next-intl/server"
import type { Metadata } from "next"
import { devServicesSnapshot } from "@/lib/agent-economy/static-proof-snapshots"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { DevServicesClient } from "./DevServicesClient"
import { ClientMessages } from "@/components/i18n/client-messages"

const BASE_URL = "https://www.ergoblockchain.org"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.services" })

  return {
    title: tr("developerServicesErgo"),
    description:
      tr("aLiveDeveloperWorkbenchForErgoTestnetFaucet"),
    alternates: getAlternates("/build/services", locale),
    openGraph: {
      title: tr("ergoDeveloperServices"),
      description:
        tr("fastHelpersForBuildersFaucetInspectorsReceiptVerifier"),
      url: getCanonicalUrl("/build/services", locale),
      siteName: "Ergo Blockchain",
      images: [
        {
          url: `${BASE_URL}/og/hubs/developers.jpg`,
          width: 1200,
          height: 630,
          alt: tr("ergoDeveloperServicesWorkbench"),
        },
      ],
      type: "website",
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr("ergoDeveloperServices"),
      description:
        tr("aCompactWorkbenchForErgoBuildersFaucetInspectors"),
      images: [`${BASE_URL}/og/hubs/developers.jpg`],
    },
  }
}

export default async function DevServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return (
    <ClientMessages locale={locale} pick={["developerTools.services"]}>
      <DevServicesClient initialIndex={devServicesSnapshot} />
    </ClientMessages>
  )
}
