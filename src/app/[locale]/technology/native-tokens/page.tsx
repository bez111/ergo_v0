/* eslint-disable jsx-a11y/alt-text */

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Coins,Package,Shield,Zap,CheckCircle,Layers,Image,Code,Database,Globe,DollarSign } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { FaqList } from "@/components/faq-list"

/** Checked against @fleet-sdk/core: name, description and decimals go to R4-R6 (EIP-4), the fee is 0.0011 ERG. */
const MINT_EXAMPLE = `import { OutputBuilder, SAFE_MIN_BOX_VALUE, TransactionBuilder } from "@fleet-sdk/core"

const unsignedTx = new TransactionBuilder(currentHeight)
  .from(inputs)
  .to(
    new OutputBuilder(SAFE_MIN_BOX_VALUE, address).mintToken({
      name: "MyToken",
      description: "My first token on Ergo",
      decimals: 2,
      amount: 1_000_000n,
    }),
  )
  .sendChangeTo(address)
  .payMinFee()
  .build()

// The token ID is the ID of the first input box
const tokenId = inputs[0].boxId`

export default function NativeTokensPage() {
  const t = useTranslations("technology.nativeTokens")
  const tFeatures = useTranslations("technology.features")

  const features = [
    {
      title: t("features.oneClick.title"),
      description: t("features.oneClick.description"),
      icon: Zap,
    },
    {
      title: t("features.trueNative.title"),
      description: t("features.trueNative.description"),
      icon: Shield,
    },
    {
      title: t("features.defiReady.title"),
      description: t("features.defiReady.description"),
      icon: Package,
    },
    {
      title: t("features.costEffective.title"),
      description: t("features.costEffective.description"),
      icon: DollarSign,
    },
    {
      title: t("features.richMetadata.title"),
      description: t("features.richMetadata.description"),
      icon: Database,
    },
    {
      title: t("features.universalCompatibility.title"),
      description: t("features.universalCompatibility.description"),
      icon: Globe,
    },
  ]

  const useCases = [
    {
      title: t("useCases.defiTokens.title"),
      description: t("useCases.defiTokens.description"),
      icon: Coins,
    },
    {
      title: t("useCases.nftCollections.title"),
      description: t("useCases.nftCollections.description"),
      icon: Image,
    },
    {
      title: t("useCases.stablecoins.title"),
      description: t("useCases.stablecoins.description"),
      icon: DollarSign,
    },
    {
      title: t("useCases.gamingAssets.title"),
      description: t("useCases.gamingAssets.description"),
      icon: Package,
    },
  ]

  const faqs = [
    {
      question: t("faq.items.0.question"),
      answer: t("faq.items.0.answer"),
    },
    {
      question: t("faq.items.1.question"),
      answer: t("faq.items.1.answer"),
    },
    {
      question: t("faq.items.2.question"),
      answer: t("faq.items.2.answer"),
    },
    {
      question: t("faq.items.3.question"),
      answer: t("faq.items.3.answer"),
    },
    {
      question: t("faq.items.4.question"),
      answer: t("faq.items.4.answer"),
    },
  ]

  return (
    <>
      
      <BackgroundWrapper>
        {/* Breadcrumbs */}
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: tFeatures("oraclePools.breadcrumbs.technology"), href: "/technology" },
              { name: tFeatures("nativeTokens.title"), href: "/technology/native-tokens" }
            ]}
            className="mb-8"
          />
        </div>

        <div>
          {/* Hero Section */}
          <section className="pt-28 md:pt-32 pb-12 md:pb-16 px-4">
            <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">
                  {t("title")}
                </h1>
                <p className="text-xl md:text-2xl text-neutral-300 mb-8 max-w-2xl">
                  {t("subtitle")}
                </p>
                <p className="text-lg text-neutral-400 mb-8 max-w-2xl leading-relaxed">
                  {t("description")}
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-8 py-3 rounded-xl"><Link href="/docs/ecosystem/nfts">
                      {t("buttons.exploreNFTs")}
                    </Link></Button>
                  <Button asChild variant="outline" className="border-neutral-700 text-neutral-300 hover:bg-orange-500/10 hover:border-orange-500/50 hover:text-orange-400 px-8 py-3 rounded-xl"><a href="https://docs.ergo.getblok.io/api/issuing/" target="_blank" rel="noopener noreferrer">
                      {t("buttons.tokenAPI")}
                    </a></Button>
                </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <h2 className="text-2xl font-bold mb-6 text-center text-white">
                    {t("keyMetrics.title")}
                  </h2>
                  <div className="grid grid-cols-1 gap-4">
                    {[
                      {
                        name: tFeatures("nativeTokens.keyMetrics.tokenCreation.name"),
                        value: "1 TX",
                        description: tFeatures("nativeTokens.keyMetrics.tokenCreation.description")
                      },
                      {
                        name: tFeatures("nativeTokens.keyMetrics.creationCost.name"),
                        value: "0.0011 ERG",
                        description: tFeatures("nativeTokens.keyMetrics.creationCost.description")
                      },
                      {
                        name: tFeatures("nativeTokens.keyMetrics.standard.name"),
                        value: "EIP-4",
                        description: tFeatures("nativeTokens.keyMetrics.standard.description")
                      },
                    ].map((item) => (
                      <div key={item.name} className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-white text-lg">{item.name}</h3>
                            <p className="text-sm text-neutral-400">{item.description}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-orange-400">{item.value}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div>
          {/* Features Section */}
          <section id="features" className="py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("features.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("features.subtitle")}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {features.map((feature) => (
                  <div key={feature.title} className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <feature.icon className="w-6 h-6 text-orange-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                    </div>
                    <p className="text-neutral-300 leading-relaxed">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div>
          {/* Asset Types Section */}
          <section id="asset-types" className="py-16 px-4 bg-neutral-900/20">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {tFeatures("nativeTokens.assetTypes.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {tFeatures("nativeTokens.assetTypes.subtitle")}
                </p>
              </div>

              <Tabs defaultValue="tokens" className="w-full">
                <TabsList className="w-full bg-neutral-900/50">
                  <TabsTrigger value="tokens">{tFeatures("nativeTokens.assetTypes.tabs.tokens")}</TabsTrigger>
                  <TabsTrigger value="nfts">{tFeatures("nativeTokens.assetTypes.tabs.nfts")}</TabsTrigger>
                  <TabsTrigger value="hybrid">{tFeatures("nativeTokens.assetTypes.tabs.hybrid")}</TabsTrigger>
                </TabsList>

                <TabsContent value="tokens" className="mt-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="flex items-center gap-2 text-white text-xl font-semibold mb-6">
                          <Coins className="w-5 h-5 text-orange-400" />
                          {tFeatures("nativeTokens.assetTypes.fungibleTokens.standard.title")}
                      </h3>
                        <p className="text-neutral-300 mb-4">
                          {tFeatures("nativeTokens.assetTypes.fungibleTokens.standard.description")}
                        </p>
                        <ul className="space-y-2 text-sm text-neutral-400">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.standard.features.fixedSupply")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.standard.features.decimalControl")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.standard.features.metadata")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.standard.features.burnMint")}</span>
                          </li>
                        </ul>
                    </div>

                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="flex items-center gap-2 text-white text-xl font-semibold mb-6">
                          <DollarSign className="w-5 h-5 text-orange-400" />
                          {tFeatures("nativeTokens.assetTypes.fungibleTokens.stablecoins.title")}
                      </h3>
                        <p className="text-neutral-300 mb-4">
                          {tFeatures("nativeTokens.assetTypes.fungibleTokens.stablecoins.description")}
                        </p>
                        <ul className="space-y-2 text-sm text-neutral-400">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.stablecoins.features.oracleFeeds")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.stablecoins.features.collateralMgmt")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.stablecoins.features.redemption")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.fungibleTokens.stablecoins.features.governance")}</span>
                          </li>
                        </ul>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="nfts" className="mt-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="flex items-center gap-2 text-white text-xl font-semibold mb-6">
                          <Image className="w-5 h-5 text-orange-400" />
                          {tFeatures("nativeTokens.assetTypes.nfts.artCollectibles.title")}
                      </h3>
                        <p className="text-neutral-300 mb-4">
                          {tFeatures("nativeTokens.assetTypes.nfts.artCollectibles.description")}
                        </p>
                        <ul className="space-y-2 text-sm text-neutral-400">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.artCollectibles.features.ipfsStorage")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.artCollectibles.features.royalties")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.artCollectibles.features.collections")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.artCollectibles.features.customAttributes")}</span>
                          </li>
                        </ul>
                    </div>

                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="flex items-center gap-2 text-white text-xl font-semibold mb-6">
                          <Package className="w-5 h-5 text-orange-400" />
                          {tFeatures("nativeTokens.assetTypes.nfts.gamingAssets.title")}
                      </h3>
                        <p className="text-neutral-300 mb-4">
                          {tFeatures("nativeTokens.assetTypes.nfts.gamingAssets.description")}
                        </p>
                        <ul className="space-y-2 text-sm text-neutral-400">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.gamingAssets.features.characters")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.gamingAssets.features.items")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.gamingAssets.features.rarity")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.nfts.gamingAssets.features.crossGame")}</span>
                          </li>
                        </ul>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="hybrid" className="mt-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="flex items-center gap-2 text-white text-xl font-semibold mb-6">
                          <Layers className="w-5 h-5 text-orange-400" />
                          {tFeatures("nativeTokens.assetTypes.hybrid.semiFungible.title")}
                      </h3>
                        <p className="text-neutral-300 mb-4">
                          {tFeatures("nativeTokens.assetTypes.hybrid.semiFungible.description")}
                        </p>
                        <ul className="space-y-2 text-sm text-neutral-400">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.semiFungible.features.batchNfts")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.semiFungible.features.fractional")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.semiFungible.features.dynamicMetadata")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.semiFungible.features.conditionalTransfers")}</span>
                          </li>
                        </ul>
                    </div>

                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="flex items-center gap-2 text-white text-xl font-semibold mb-6">
                          <Code className="w-5 h-5 text-orange-400" />
                          {tFeatures("nativeTokens.assetTypes.hybrid.programmable.title")}
                      </h3>
                        <p className="text-neutral-300 mb-4">
                          {tFeatures("nativeTokens.assetTypes.hybrid.programmable.description")}
                        </p>
                        <ul className="space-y-2 text-sm text-neutral-400">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.programmable.features.conditionalLogic")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.programmable.features.timeBased")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.programmable.features.multiSig")}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                            <span>{tFeatures("nativeTokens.assetTypes.hybrid.programmable.features.oracleIntegration")}</span>
                          </li>
                        </ul>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </section>
        </div>

        <div>
          {/* Use Cases Section */}
          <section id="use-cases" className="py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {tFeatures("nativeTokens.useCases.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("useCases.subtitle")}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {useCases.map((useCase) => (
                  <div key={useCase.title} className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <useCase.icon className="w-6 h-6 text-orange-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-white">{useCase.title}</h3>
                    </div>
                    <p className="text-neutral-300 leading-relaxed">{useCase.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div>
          {/* Code Example Section */}
          <section className="py-16 px-4 bg-neutral-900/20">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("codeExample.title")}
                </h2>
                <p className="text-xl text-neutral-400">
                  {t("codeExample.subtitle")}
                </p>
              </div>
              
              <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <div tabIndex={0} className="bg-neutral-900/60 rounded-lg p-6 overflow-x-auto">
                    <pre className="text-sm">
                      <code className="text-orange-300">{MINT_EXAMPLE}</code>
                    </pre>
                  </div>
                  <p className="text-sm text-neutral-400 mt-4">
                    {t("codeExample.description")}
                  </p>
              </div>
            </div>
          </section>
        </div>

        <div>
          {/* FAQ Section */}
          <section id="faq" className="py-16 px-4 bg-neutral-900/20">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("faq.title")}
                </h2>
                <p className="text-xl text-neutral-400">
                  {t("faq.subtitle")}
                </p>
              </div>
              
              <div className="space-y-4">
                <FaqList items={faqs} />
              </div>
            </div>
          </section>
        </div>

      </BackgroundWrapper>
    </>
  )
} 