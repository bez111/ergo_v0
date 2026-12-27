 

import { useTranslations } from "next-intl"
import { Card,CardContent,CardDescription,CardHeader,CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield,Cpu,Zap,Users,CheckCircle } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FaqList } from "@/components/faq-list"
import { METRICS_VERIFIED_AT,networkMetrics } from "@/lib/network-metrics"

export default function SecurePowPage() {
  const t = useTranslations("technology.securePow")
  const tSnapshot = useTranslations("developersPage.networkHealth")
  const tMiners = useTranslations("minersPage.metrics")
  const exampleCmd = t("exampleCommand")

  const features = [
    {
      icon: Shield,
      title: t("features.asicResistant.title"),
      description: t("features.asicResistant.description"),
      color: "from-orange-500/20 to-orange-500/5",
    },
    {
      icon: Zap,
      title: t("features.energyEfficient.title"),
      description: t("features.energyEfficient.description"),
      color: "from-cyan-500/20 to-cyan-500/5",
    },
    {
      icon: Users,
      title: t("features.fairLaunch.title"),
      description: t("features.fairLaunch.description"),
      color: "from-purple-500/20 to-purple-500/5",
    },
  ]

  const networkStats = [
    { label: t("networkStats.hashrate.label"), value: `${networkMetrics.hashrate.value} ${networkMetrics.hashrate.unit}` },
    { label: t("networkStats.blockTime.label"), value: t("networkStats.blockTime.value") },
    { label: t("networkStats.difficulty.label"), value: `${networkMetrics.difficulty.value} ${networkMetrics.difficulty.unit}` },
    { label: tMiners("blockReward.label"), value: `${networkMetrics.blockReward.value} ${networkMetrics.blockReward.unit}` },
  ]

  const benefits = [
    t("benefits.decentralization"),
    t("benefits.captureResistance"),
    t("benefits.battleTested"),
    t("benefits.openParticipation"),
    t("benefits.gpuCompetitive"),
    t("benefits.sustainableEconomics"),
  ]

  const faqs = [
    {
      question: t("faq.whatIsAutolykos.question"),
      answer: t("faq.whatIsAutolykos.answer"),
    },
    {
      question: t("faq.asicProof.question"),
      answer: t("faq.asicProof.answer"),
    },
    {
      question: t("faq.minerSoftware.question"),
      answer: t("faq.minerSoftware.answer"),
    },
    {
      question: t("faq.poolVsSolo.question"),
      answer: t("faq.poolVsSolo.answer"),
    },
    {
      question: t("faq.hashratePower.question"),
      answer: t("faq.hashratePower.answer"),
    },
    {
      question: t("faq.environmentalImpact.question"),
      answer: t("faq.environmentalImpact.answer"),
    },
  ]

  const quickStartSteps = [
    t("quickStart.steps.installWallet"),
    t("quickStart.steps.chooseMiner"),
    t("quickStart.steps.choosePool"),
    t("quickStart.steps.launchMiner"),
    t("quickStart.steps.testStability"),
  ]

  const commonPitfalls = [
    t("quickStart.pitfalls.memoryOverclock"),
    t("quickStart.pitfalls.monitorTemperatures"),
    t("quickStart.pitfalls.avoidLaptops"),
  ]

  const algorithmFeatures = [
    t("algorithm.features.memoryHard"),
    t("algorithm.features.asicResistant"),
    t("algorithm.features.gpuFriendly"),
  ]

  const algorithmBenefits = [
    t("algorithm.benefits.memoryBandwidth"),
    t("algorithm.benefits.bluntsAsic"),
    t("algorithm.benefits.decentralization"),
  ]

  return (
    <>
<BackgroundWrapper>
        <div className="min-h-screen text-white">
        {/* Breadcrumbs */}
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: "Technology", href: "/technology" },
              { name: "Secure PoW", href: "/technology/secure-pow" }
            ]}
            className="mb-8"
          />
        </div>

        <div className="container mx-auto px-4 py-16 relative z-10">
          {/* Network Statistics */}
          <div>
            <div className="max-w-7xl mx-auto mb-16">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">{t("title")}</h1>
                  <p className="text-lg text-neutral-400 mb-8 max-w-2xl leading-relaxed">
                    {t("description.main")}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl">
                      <Link href="/miners">
                        {t("buttons.startMining")}
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:border-orange-400/40 px-6 py-3 rounded-xl">
                      <a href="/api/pdf/documents/Ergo-%20A%20Resilient%20Platform%20For%20Contractual%20Money.pdf">
                        {t("buttons.readWhitepaper")}
                      </a>
                    </Button>
                  </div>
                </div>
                <div className="relative">
                  <div className="relative z-10">
                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <CardContent className="p-0">
                        <h2 className="text-2xl font-bold mb-6 text-center text-white">
                          {tSnapshot("snapshotTitle")}
                        </h2>
                        <div className="grid grid-cols-2 gap-4">
                          {networkStats.map((stat) => (
                            <div
                              key={stat.label}
                              className="text-center p-4 bg-neutral-900/60 rounded-lg"
                            >
                              <div className="text-xl font-bold text-orange-400 mb-1">{stat.value}</div>
                              <div className="text-xs text-neutral-400">{stat.label}</div>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-neutral-400 mt-4 text-center">
                          {tSnapshot("recorded")} <time dateTime={METRICS_VERIFIED_AT}>{METRICS_VERIFIED_AT}</time>
                        </p>
                      </CardContent>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Features */}
          <div>
            <div className="max-w-6xl mx-auto mb-16">
              <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">
                {t("whyPoW.title")}
              </h2>
              <div className="grid md:grid-cols-3 gap-8">
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className="group"
                  >
                    <Card
                      className={`bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 hover:border-orange-500/30 transition-colors h-full`}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                            <feature.icon className="w-6 h-6 text-orange-400" aria-hidden="true" />
                          </div>
                          <h3 className="text-xl font-bold text-white">{feature.title}</h3>
                        </div>
                        <p className="text-neutral-200 leading-relaxed">{feature.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* What is Autolykos v2 */}
          <div>
            <div id="what-is-autolykos" className="space-y-8 mb-16">
              <Card className="bg-black border border-white/10 backdrop-blur-sm rounded-3xl overflow-hidden relative group hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader className="relative z-10 pb-3">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                      <Cpu className="w-6 h-6 text-orange-400" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                      {t("whatIsAutolykos.title")}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="relative z-10 space-y-6">
                  <div className="bg-black/60 rounded-lg p-4 border border-white/20">
                    <p className="text-neutral-300 text-sm">
                      {t("whatIsAutolykos.learnMore")} <Link href="/technology/eutxo-model" className="text-orange-400 hover:text-orange-300 underline transition-colors">{t("whatIsAutolykos.eutxoLink")}</Link> {t("whatIsAutolykos.and")}
                      <Link href="/technology/storage-rent" className="text-orange-400 hover:text-orange-300 underline transition-colors ml-1">{t("whatIsAutolykos.storageRentLink")}</Link> {t("whatIsAutolykos.sustainableEconomics")}.
                    </p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      {algorithmFeatures.map((feature, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-black/60 rounded-lg border border-white/20">
                          <div className="w-8 h-8 shrink-0 bg-orange-500/20 rounded-full flex items-center justify-center">
                            <Cpu className="w-4 h-4 text-orange-400" />
                          </div>
                          <span className="text-sm font-medium text-white">{feature}</span>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-3">
                      {algorithmBenefits.map((benefit, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-black/60 rounded-lg border border-white/20">
                          <div className="w-8 h-8 shrink-0 bg-orange-500/20 rounded-full flex items-center justify-center">
                            {index === 0 ? <Cpu className="w-4 h-4 text-orange-400" /> : 
                             index === 1 ? <Shield className="w-4 h-4 text-orange-400" /> : 
                             <Users className="w-4 h-4 text-orange-400" />}
                          </div>
                          <span className="text-sm font-medium text-white">{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card id="security-benefits" className="bg-black border border-white/10 backdrop-blur-sm rounded-3xl overflow-hidden relative group hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader className="relative z-10 pb-3">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 shrink-0 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <Shield className="w-6 h-6 text-green-400" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-white">
                      {t("securityBenefits.title")}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="relative z-10">
                  <div className="grid md:grid-cols-2 gap-4 mb-6">
                    {benefits.map((benefit) => (
                      <div
                        key={benefit}
                        className="flex items-start gap-3 p-4 bg-black/60 rounded-lg border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-colors"
                      >
                        <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        </div>
                        <span className="text-sm text-neutral-200 leading-relaxed">{benefit}</span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-black/60 rounded-lg p-6 border border-white/20">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-8 h-8 shrink-0 bg-red-500/20 rounded-lg flex items-center justify-center">
                        <Shield className="w-5 h-5 text-red-400" />
                      </div>
                      <h4 className="text-lg font-semibold text-white">{t("threatModel.title")}</h4>
                    </div>
                    <div className="space-y-3">
                      <p className="text-sm text-neutral-300 leading-relaxed">
                        <span className="font-medium text-white">{t("threatModel.memoryBottleneck.title")}:</span> {t("threatModel.memoryBottleneck.description")}
                      </p>
                      <p className="text-sm text-neutral-300 leading-relaxed">
                        <span className="font-medium text-white">{t("threatModel.broaderParticipation.title")}:</span> {t("threatModel.broaderParticipation.description")}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Quick Start */}
          <div>
            <div id="quick-start" className="max-w-5xl mx-auto mb-16">
              <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                <CardHeader>
                  <CardTitle className="text-xl text-white">{t("quickStart.title")}</CardTitle>
                  <CardDescription>{t("quickStart.description")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ol data-reveal className="list-decimal list-inside space-y-2 text-sm text-neutral-300 motion-reduce:transform-none motion-reduce:transition-none">
                    {quickStartSteps.map((step, index) => (
                      <li key={index} className="rounded px-1 -mx-1 hover:bg-neutral-800/30 transition-colors">
                        {step}
                      </li>
                    ))}
                  </ol>
                  <div className="mt-4 text-sm text-neutral-300">
                    <p className="font-semibold mb-2">{t("quickStart.pitfallsTitle")}</p>
                    <ul data-reveal className="list-disc list-inside space-y-1 motion-reduce:transform-none motion-reduce:transition-none">
                      {commonPitfalls.map((pitfall, index) => (
                        <li key={index} className="rounded px-1 -mx-1 hover:bg-neutral-800/30 transition-colors">
                          {pitfall}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-4">
                    <div className="mb-2">
                      <span className="text-xs text-neutral-400">{t("quickStart.sampleCommand")}</span>
                    </div>
                    <pre tabIndex={0} className="bg-neutral-950/80 p-3 rounded-lg text-sm font-mono text-neutral-200 overflow-x-auto"><code>{exampleCmd}</code></pre>
                  </div>
                  <div className="mt-4">
                    <Button asChild variant="outline" className="border-neutral-700 text-neutral-300 hover:bg-neutral-900/60 rounded-xl">
                      <Link href="/miners">{t("quickStart.openGuide")}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* FAQ Section */}
          <div>
            <div id="faq" className="max-w-4xl mx-auto mb-16">
              <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">
                {t("faq.title")}
              </h2>

              <div className="space-y-4">
                <FaqList items={faqs} />
              </div>
            </div>
          </div>

        </div>
        </div>
      </BackgroundWrapper>
    </>
  )
}
