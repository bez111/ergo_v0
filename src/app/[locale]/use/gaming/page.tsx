 

import { Button } from "@/components/ui/button"
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Gamepad2,Coins,Globe,CheckCircle,Layers,Sparkles,Trophy,Code,Terminal } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { EcosystemRegistryCards } from "@/components/ecosystem-registry-cards"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { FaqList } from "@/components/faq-list"

export default function GamingMetaversePage() {
  const t = useTranslations("use.gaming")


  const features = [
    {
      title: t("features.inGameAssets.title"),
      description: t("features.inGameAssets.description"),
      icon: Trophy,
    },
    {
      title: t("features.playToEarn.title"),
      description: t("features.playToEarn.description"),
      icon: Coins,
    },
    {
      title: t("features.virtualWorlds.title"),
      description: t("features.virtualWorlds.description"),
      icon: Globe,
    },
    {
      title: t("features.crossGameItems.title"),
      description: t("features.crossGameItems.description"),
      icon: Layers,
    },
    {
      title: t("features.dynamicNfts.title"),
      description: t("features.dynamicNfts.description"),
      icon: Sparkles,
    },
    {
      title: t("features.daoGovernance.title"),
      description: t("features.daoGovernance.description"),
      icon: CheckCircle,
    },
  ]

  const faqs = [
    {
      question: t("faq.howBlockchainGamesWork.question"),
      answer: t("faq.howBlockchainGamesWork.answer")
    },
    {
      question: t("faq.whatAreDynamicGameNfts.question"),
      answer: t("faq.whatAreDynamicGameNfts.answer")
    },
    {
      question: t("faq.canAssetsBeUsedAcrossGames.question"),
      answer: t("faq.canAssetsBeUsedAcrossGames.answer")
    },
    {
      question: t("faq.howPlayToEarnWorks.question"),
      answer: t("faq.howPlayToEarnWorks.answer")
    },
    {
      question: t("faq.whatMakesErgoGoodForGaming.question"),
      answer: t("faq.whatMakesErgoGoodForGaming.answer")
    },
  ]

  return (
    <>
      
      <BackgroundWrapper>
        <div className="container mx-auto px-4 py-16">

        {/* Breadcrumbs */}
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: t("schema.breadcrumbs.useCases"), href: "/use" },
              { name: t("schema.breadcrumbs.gamingMetaverse"), href: "/use/gaming" }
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
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">{t("title")}</h1>
                  <p className="text-lg md:text-xl text-neutral-300 mb-6 max-w-2xl">{t("subtitle")}</p>
                  <p className="text-base text-neutral-400 mb-8 max-w-2xl leading-relaxed">{t("description")}</p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl border border-orange-500/50 transition-all duration-300">
                      <Link href="/ecosystem">{t("cta.exploreGames")}</Link>
                    </Button>
                    <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl transition-all duration-300">
                      <Link href="/docs/developers">{t("cta.buildAGame")}</Link>
                    </Button>
                  </div>
                </div>
                <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                  <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                    <h2 className="text-2xl font-bold mb-6 text-center text-white">
                      {t("quickStart.title")}
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                      <Link
                        href="/ecosystem"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Gamepad2 className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.playGames.name")}</h3>
                          </div>
                        </div>
                      </Link>
                      
                      <a
                        href="https://github.com/ergoplatform"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Code className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.gameSdk.name")}</h3>
                          </div>
                        </div>
                      </a>
                      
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
                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm h-full">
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
                <TabsList className="w-full bg-black/60 border border-white/20 rounded-2xl p-1">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("technical.tabs.overview")}
                  </TabsTrigger>
                  <TabsTrigger value="economy" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("technical.tabs.economy")}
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

                <TabsContent value="economy" className="mt-8">
                  <div className="space-y-6">
                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-white">{t("technical.economy.title")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h3 className="font-semibold text-orange-300 mb-3">{t("technical.economy.gameTokens.title")}</h3>
                            <ul className="space-y-2 text-neutral-400 text-sm">
                              <li>• {t("technical.economy.gameTokens.points.point1")}</li>
                              <li>• {t("technical.economy.gameTokens.points.point2")}</li>
                              <li>• {t("technical.economy.gameTokens.points.point3")}</li>
                              <li>• {t("technical.economy.gameTokens.points.point4")}</li>
                            </ul>
                          </div>
                          <div>
                            <h3 className="font-semibold text-orange-300 mb-3">{t("technical.economy.nftAssets.title")}</h3>
                            <ul className="space-y-2 text-neutral-400 text-sm">
                              <li>• {t("technical.economy.nftAssets.points.point1")}</li>
                              <li>• {t("technical.economy.nftAssets.points.point2")}</li>
                              <li>• {t("technical.economy.nftAssets.points.point3")}</li>
                              <li>• {t("technical.economy.nftAssets.points.point4")}</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-white">{t("technical.economy.playToEarnModel.title")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="bg-neutral-950/50 rounded-lg p-4">
                          <pre tabIndex={0} className="text-sm text-orange-300 overflow-x-auto">
                            <code>{`Revenue Streams:
1. Quest completion rewards
2. PvP tournament prizes
3. NFT trading fees
4. Land ownership income
5. Crafting & creation`}</code>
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
  // Dynamic game item NFT
  val itemId = SELF.tokens(0)._1
  val owner = SELF.R4[Coll[Byte]].get
  
  // Item properties
  val itemType = SELF.R5[Int].get // 1=sword, 2=shield
  val level = SELF.R6[Int].get
  val experience = SELF.R7[Long].get
  val attributes = SELF.R8[Coll[Int]].get
  
  // Level up logic
  val expRequired = level * 1000L
  val canLevelUp = experience >= expRequired
  
  val newLevel = if (canLevelUp) level + 1 else level
  val newExp = if (canLevelUp) 0L else experience
  
  // Update item stats
  sigmaProp(
    OUTPUTS(0).R6[Int].get == newLevel &&
    OUTPUTS(0).R7[Long].get == newExp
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

          {/* Game Projects */}
          <section id="projects" data-reveal className="py-16 px-4 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {t("projects.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("projects.subtitle")}
                </p>
              </div>
              
              <div className="mx-auto max-w-4xl">
                <EcosystemRegistryCards slugs={["blitz-tcg", "cyberpixels"]} />
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          <section id="faq" data-reveal className="py-16 px-4 motion-reduce:transform-none">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-4xl font-bold text-center mb-8 text-white">
                {t("faq.title")}
              </h2>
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
                  href="/ecosystem"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <Gamepad2 className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("whatsNext.cards.exploreGames.title")}</h3>
                      <p className="text-orange-400 text-sm">{t("whatsNext.cards.exploreGames.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("whatsNext.cards.exploreGames.description")}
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
        </div>
      </BackgroundWrapper>
    </>
  )
}