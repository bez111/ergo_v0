/* eslint-disable jsx-a11y/alt-text */

import { Button } from "@/components/ui/button"
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { Palette,Coins,Code,Layers,TrendingUp,Shield,Terminal,BookOpen,Image } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { FaqList } from "@/components/faq-list"

export default function NFTsDigitalAssetsPage() {
  const t = useTranslations("use.nfts")


  const features = [
    {
      title: t("features.onChainMetadata.title"),
      description: t("features.onChainMetadata.description"),
      icon: Code,
    },
    {
      title: t("features.protocolRoyalties.title"),
      description: t("features.protocolRoyalties.description"),
      icon: Coins,
    },
    {
      title: t("features.dynamicNfts.title"),
      description: t("features.dynamicNfts.description"),
      icon: TrendingUp,
    },
    {
      title: t("features.fractionalOwnership.title"),
      description: t("features.fractionalOwnership.description"),
      icon: Layers,
    },
    {
      title: t("features.batchMinting.title"),
      description: t("features.batchMinting.description"),
      icon: Image,
    },
    {
      title: t("features.composableAssets.title"),
      description: t("features.composableAssets.description"),
      icon: Shield,
    },
  ]


  const faqs = [
    {
      question: t("faq.whatMakesErgoDifferent.question"),
      answer: t("faq.whatMakesErgoDifferent.answer")
    },
    {
      question: t("faq.howProtocolRoyaltiesWork.question"),
      answer: t("faq.howProtocolRoyaltiesWork.answer")
    },
    {
      question: t("faq.canStoreDataOnChain.question"),
      answer: t("faq.canStoreDataOnChain.answer")
    },
    {
      question: t("faq.whatAreDynamicNfts.question"),
      answer: t("faq.whatAreDynamicNfts.answer")
    },
    {
      question: t("faq.howEfficientMinting.question"),
      answer: t("faq.howEfficientMinting.answer")
    },
  ]

  return (
    <>
      
      <BackgroundWrapper>

        {/* Breadcrumbs */}
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: t("schema.breadcrumbs.useCases"), href: "/use" },
              { name: t("schema.breadcrumbs.nftsDigitalAssets"), href: "/use/nfts" }
            ]}
            className="mb-8"
          />
        </div>

        <div className="relative z-10 motion-reduce:animate-none pb-24">
          {/* Hero Section */}
          <section data-reveal className="pt-28 pb-10 px-4 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                    {t("title")}
                  </h1>
                  <p className="text-lg md:text-xl text-neutral-300 mb-6 max-w-2xl">
                    {t("subtitle")}
                  </p>
                  <p className="text-base text-neutral-400 mb-8 max-w-2xl leading-relaxed">
                    {t("description")}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl border border-orange-500/50 transition-all duration-300"><Link href="/docs/ecosystem/nfts">
                        {t("cta.nftGuide")}
                      </Link></Button>
                    <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl transition-all duration-300"><Link href="/docs/developers">
                        {t("quickStart.developerDocs.name")}
                      </Link></Button>
                  </div>
                </div>
                <div className="relative transition-transform duration-200 hover:scale-[1.02]">
                  <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                    <h2 className="text-2xl font-bold mb-6 text-center text-white">
                      {t("quickStart.title")}
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                      <Link
                        href="/docs/ecosystem/nfts"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Palette className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.browseNfts.name")}</h3>
                          </div>
                        </div>
                      </Link>
                      
                      <Link
                        href="/docs/developers"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Image className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.createNfts.name")}</h3>
                          </div>
                        </div>
                      </Link>
                      
                      <Link
                        href="/docs/developers"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Terminal className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.developerDocs.name")}</h3>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section id="features" data-reveal className="py-16 px-4 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {t("features.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("features.subtitle")}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {features.map((feature) => (
                  <div key={feature.title} data-reveal className="motion-reduce:transform-none">
                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm h-full hover:bg-black/90 hover:border-orange-400/40 transition-colors">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 shrink-0 flex items-center justify-center rounded-lg bg-orange-500/20 border border-orange-500/30">
                            <feature.icon className="w-6 h-6 text-orange-400" />
                          </div>
                          <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                        </div>
                        <p className="text-neutral-400 leading-relaxed">{feature.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Technical Implementation */}
          <section data-reveal className="py-16 px-4 bg-neutral-900/20 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {t("technical.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("technical.subtitle")}
                </p>
              </div>

              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="bg-black/60 border border-white/20 rounded-2xl p-1">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("technical.tabs.overview")}
                  </TabsTrigger>
                  <TabsTrigger value="metadata" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("technical.tabs.metadata")}
                  </TabsTrigger>
                  <TabsTrigger value="code" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("technical.tabs.code")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-8">
                  <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-white">{t("technical.overview.title")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-neutral-400 leading-relaxed">
                        <p className="mb-4">
                          {t("technical.overview.description")}
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4">
                          <li>{t("technical.overview.points.point1")}</li>
                          <li>{t("technical.overview.points.point2")}</li>
                          <li>{t("technical.overview.points.point3")}</li>
                          <li>{t("technical.overview.points.point4")}</li>
                          <li>{t("technical.overview.points.point5")}</li>
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="metadata" className="mt-8">
                  <div className="space-y-6">
                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-white">{t("technical.metadata.title")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h3 className="font-semibold text-orange-300 mb-3">{t("technical.metadata.standardRegisters.title")}</h3>
                            <ul className="space-y-2 text-neutral-400 text-sm">
                              <li>• {t("technical.metadata.standardRegisters.points.point1")}</li>
                              <li>• {t("technical.metadata.standardRegisters.points.point2")}</li>
                              <li>• {t("technical.metadata.standardRegisters.points.point3")}</li>
                              <li>• {t("technical.metadata.standardRegisters.points.point4")}</li>
                            </ul>
                          </div>
                          <div>
                            <h3 className="font-semibold text-orange-300 mb-3">{t("technical.metadata.extendedRegisters.title")}</h3>
                            <ul className="space-y-2 text-neutral-400 text-sm">
                              <li>• {t("technical.metadata.extendedRegisters.points.point1")}</li>
                              <li>• {t("technical.metadata.extendedRegisters.points.point2")}</li>
                              <li>• {t("technical.metadata.extendedRegisters.points.point3")}</li>
                              <li>• {t("technical.metadata.extendedRegisters.points.point4")}</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-white">{t("technical.metadata.metadataStorage.title")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="bg-neutral-950/50 rounded-lg p-4">
                          <pre tabIndex={0} className="text-sm text-orange-300 overflow-x-auto">
                            <code>{`{
  "name": "Ergo NFT #001",
  "description": "Unique digital artwork",
  "image": "data:image/png;base64,...",
  "attributes": [
    {"trait": "Rarity", "value": "Legendary"},
    {"trait": "Power", "value": 100}
  ],
  "royalty": {
    "address": "9f...",
    "percentage": 5
  }
}`}</code>
                          </pre>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="code" className="mt-8">
                  <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-white">{t("technical.codeExample.title")}</CardTitle>
                      <p className="text-neutral-400">{t("technical.codeExample.description")}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-neutral-950/50 rounded-lg p-4">
                        <pre tabIndex={0} className="text-sm text-orange-300 overflow-x-auto">
                          <code>{`{
  // NFT minting contract
  val nftId = SELF.id
  val nftAmount = 1L
  
  // Metadata registers
  val nftName = OUTPUTS(0).R5[Coll[Byte]].get
  val nftDesc = OUTPUTS(0).R6[Coll[Byte]].get
  val nftImage = OUTPUTS(0).R7[Coll[Byte]].get
  
  // Royalty configuration
  val royaltyAddress = OUTPUTS(0).R8[Coll[Byte]].get
  val royaltyPercent = OUTPUTS(0).R9[Int].get
  
  // Verify NFT creation
  sigmaProp(
    OUTPUTS(0).tokens(0)._1 == nftId &&
    OUTPUTS(0).tokens(0)._2 == nftAmount &&
    royaltyPercent <= 10 // Max 10% royalty
  )
}`}</code>
                        </pre>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </section>


          {/* FAQ Section */}
          <section id="faq" data-reveal className="py-16 px-4 motion-reduce:transform-none">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {t("faq.title")}
                </h2>
              </div>
              
              <div className="space-y-4">
                <FaqList items={faqs} />
              </div>
            </div>
          </section>

          {/* What's Next Section */}
          <section className="py-16 px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-center mb-6 text-white">
                {t("whatsNext.titlePrefix")} <span className="text-orange-400">{t("whatsNext.titleHighlight")}</span>
              </h2>
              <p className="text-xl text-center text-neutral-300 mb-12">
                {t("whatsNext.subtitle")}
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <Link 
                  href="/docs/ecosystem/nfts"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("whatsNext.cards.nftGuide.title")}</h3>
                      <p className="text-orange-400 text-sm">{t("whatsNext.cards.nftGuide.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("whatsNext.cards.nftGuide.description")}
                  </p>
                </Link>
                
                <Link 
                  href="/docs/developers"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <Code className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("whatsNext.cards.developerDocs.title")}</h3>
                      <p className="text-orange-400 text-sm">{t("whatsNext.cards.developerDocs.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("whatsNext.cards.developerDocs.description")}
                  </p>
                </Link>
              </div>
            </div>
          </section>

          {/* Email Capture */}
          <FinalCTASimple
            title={t("emailCapture.title")}
            description={t("emailCapture.description")}
          />
        </div>
      </BackgroundWrapper>
    </>
  )
}