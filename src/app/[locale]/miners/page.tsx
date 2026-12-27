import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { MinersClient } from './MinersClient'
import { createHubMetadata, createHowToSchema } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { ClientMessages } from "@/components/i18n/client-messages"

// HowTo Steps
const MINING_STEPS = [
  { name: "Get a GPU", text: "You need a graphics card with at least 8GB VRAM. NVIDIA RTX 3060/3070/3080 or AMD RX 6600/6700/6800 are popular choices." },
  { name: "Download Mining Software", text: "Download a compatible miner: lolMiner (AMD/NVIDIA), T-Rex (NVIDIA), or Nanominer (AMD/NVIDIA)." },
  { name: "Create an Ergo Wallet", text: "Download Nautilus wallet or Ergo Mobile Wallet. Create a new wallet and securely backup your 15-word seed phrase." },
  { name: "Choose a Mining Pool", text: "Select a mining pool: Herominers, 2miners, Woolypooly, or Nanopool. Consider pool fees (0.9-1%) and server location." },
  { name: "Configure Your Miner", text: "Edit the miner's batch file. Set the pool address, your wallet address, and worker name." },
  { name: "Start Mining", text: "Run the miner executable. Monitor hashrate, temperature, and power consumption." }
]

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "minersPage.seo" })
  return createHubMetadata("/miners", t("title"), t("description"), "/og/hubs/miners.jpg", [], locale)
}

// Page Component
export default async function MinersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const schemas = [
    createHowToSchema({
      name: "How to Mine Ergo (ERG)",
      description: "Complete guide to mining Ergo cryptocurrency with your GPU.",
      steps: MINING_STEPS,
      totalTime: "PT30M",
    }),
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ClientMessages locale={locale} pick={["minersPage"]}>
        <MinersClient />
      </ClientMessages>
    </>
  )
}
