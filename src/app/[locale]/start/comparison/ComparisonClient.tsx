 

import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
X,
Zap,
Shield,
Code,
Users,
ArrowRight,
CheckCircle,
Brain,
Target,
Rocket,
Heart,
Award,
Eye,
Database,
Terminal,
BookOpen,
} from "lucide-react"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { FaqList } from "@/components/faq-list"

const PLATFORMS = ["ergo", "bitcoin", "ethereum", "cardano", "solana", "sui"] as const

const COMPARISON_ROWS = [
  { feature: "consensus", value: "consensus" },
  { feature: "state_model", value: "state_model" },
  { feature: "smart_contract_languages", value: "smart_contracts" },
  { feature: "issuance_max_supply", value: "issuance" },
  { feature: "target_block_time", value: "block_time" },
  { feature: "finality", value: "finality" },
  { feature: "distinctive_features", value: "distinctive" },
  { feature: "privacy_features", value: "privacy" },
] as const

export default function ComparisonClient() {
  const tComparison = useTranslations("comparison")
  const tComparisonClient = useTranslations("comparisonClient")

  const comparisonRows = COMPARISON_ROWS.map(({ feature, value }) => ({
    feature: tComparison(`comparison_table.features.${feature}`),
    cells: PLATFORMS.map((platform) => ({ platform, value: tComparison(`comparison_table.values.${platform}.${value}`) })),
  }))

  const FAQ_ITEMS = [
    {
      question: tComparison("faq.items.eutxo_reentrancy.question"),
      answer: tComparison("faq.items.eutxo_reentrancy.answer"),
    },
    {
      question: tComparison("faq.items.predictable_fees.question"),
      answer: tComparison("faq.items.predictable_fees.answer"),
    },
    {
      question: tComparison("faq.items.light_clients.question"),
      answer: tComparison("faq.items.light_clients.answer"),
    },
  ]
  // Change this date together with the text of the page.
  const isoDate = "2026-05-19"
  const t = useTranslations('start.comparison')
  
  const keyDifferentiators = [
    {
      title: t('keyDifferentiators.0.title'),
      ergo: t('keyDifferentiators.0.ergo'),
      others: t('keyDifferentiators.0.others'),
      icon: Shield,
      color: "text-orange-400",
    },
    {
      title: t('keyDifferentiators.1.title'),
      ergo: t('keyDifferentiators.1.ergo'),
      others: t('keyDifferentiators.1.others'),
      icon: Brain,
      color: "text-orange-400",
    },
    {
      title: t('keyDifferentiators.2.title'),
      ergo: t('keyDifferentiators.2.ergo'),
      others: t('keyDifferentiators.2.others'),
      icon: Code,
      color: "text-orange-400",
    },
    {
      title: t('keyDifferentiators.3.title'),
      ergo: t('keyDifferentiators.3.ergo'),
      others: t('keyDifferentiators.3.others'),
      icon: Heart,
      color: "text-orange-400",
    },
  ]

  return (
    <BackgroundWrapper>
      <div className="container mx-auto px-4 py-16">

      <div className="max-w-6xl mx-auto px-6 py-16">
        <div>
          
          {/* Hero Section */}
          <section className="pt-16 pb-24">
            <div className="max-w-7xl mx-auto px-4">
              <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                <div>
                  <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">
                    {tComparison("hero.title")} <span className="text-orange-400">{tComparison("hero.analysis")}</span>
                  </h1>
                  <p className="text-xl md:text-2xl text-neutral-300 mb-8 max-w-2xl">
                    {tComparison("hero.subtitle")}
                  </p>
                  <p className="text-lg text-neutral-400 mb-8 max-w-2xl leading-relaxed">
                    {tComparison("hero.description")}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-8 py-3 rounded-xl transition-all duration-300 hover:scale-105" asChild>
                      <Link href="/docs">
                        <Rocket className="w-5 h-5 mr-2" aria-hidden="true" />
                        {tComparison("hero.buttons.start_building")}
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      className="border-white/20 text-white hover:bg-white/10 px-8 py-3 rounded-xl backdrop-blur-sm transition-all duration-300 hover:border-orange-400/40"
                      asChild
                    >
                      <Link href="/compare">
                        <Target className="w-5 h-5 mr-2" aria-hidden="true" />
                        {tComparison("hero.buttons.view_comparison")}
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="relative">
                  {/* Comparison Cards */}
                  <div className="space-y-4">
                    <div className="bg-black/80 border border-white/10 rounded-3xl p-6 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-center gap-3 mb-3">
                        <Shield className="w-6 h-6 text-orange-400" aria-hidden="true" />
                        <h2 className="text-lg font-semibold text-white">{tComparison("key_features.predictable_security.title")}</h2>
                      </div>
                      <p className="text-neutral-400 text-sm">
                        {tComparison("key_features.predictable_security.description")}
                      </p>
                    </div>

                    <div className="bg-black/80 border border-white/10 rounded-3xl p-6 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-center gap-3 mb-3">
                        <Zap className="w-6 h-6 text-orange-400" aria-hidden="true" />
                        <h2 className="text-lg font-semibold text-white">{tComparison("key_features.parallel_execution.title")}</h2>
                      </div>
                      <p className="text-neutral-400 text-sm">
                        {tComparison("key_features.parallel_execution.description")}
                      </p>
                    </div>

                    <div className="bg-black/80 border border-white/10 rounded-3xl p-6 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-center gap-3 mb-3">
                        <Eye className="w-6 h-6 text-orange-400" aria-hidden="true" />
                        <h2 className="text-lg font-semibold text-white">{tComparison("key_features.native_privacy.title")}</h2>
                      </div>
                      <p className="text-neutral-400 text-sm">
                        {tComparison("key_features.native_privacy.description")}
                      </p>
                    </div>

                    <div className="bg-black/80 border border-white/10 rounded-3xl p-6 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-center gap-3 mb-3">
                        <Database className="w-6 h-6 text-orange-400" aria-hidden="true" />
                        <h2 className="text-lg font-semibold text-white">{tComparison("key_features.native_assets.title")}</h2>
                      </div>
                      <p className="text-neutral-400 text-sm">
                        {tComparison("key_features.native_assets.description")}
                      </p>
                    </div>
                  </div>

                  {/* Floating Elements */}
                  <div className="absolute -top-4 -right-4 w-20 h-20 bg-orange-500/20 rounded-full blur-xl opacity-60 animate-pulse" />
                  <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-orange-500/10 rounded-full blur-lg opacity-40 animate-pulse delay-1000" />
                </div>
              </div>
            </div>
          </section>

          {/* Vision Block */}
          <section data-reveal className="mb-16">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-white">
                {tComparisonClient("whyDevelopers.title")} <span className="text-orange-400">{tComparisonClient("whyDevelopers.titleHighlight")}</span>
            </h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div>
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{tComparisonClient("whyDevelopers.developerFirst.title")}</h3>
                      <p className="text-neutral-400">
                        {tComparisonClient("whyDevelopers.developerFirst.quote")}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-neutral-300">{tComparisonClient("whyDevelopers.developerFirst.points.0")}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-neutral-300">{tComparisonClient("whyDevelopers.developerFirst.points.1")}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-neutral-300">{tComparisonClient("whyDevelopers.developerFirst.points.2")}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                      <Code className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{tComparisonClient("whyDevelopers.productivity.title")}</h3>
                      <p className="text-neutral-400">
                        {tComparisonClient("whyDevelopers.productivity.description")}
            </p>
          </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-neutral-300">{tComparisonClient("whyDevelopers.productivity.points.0")}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-neutral-300">{tComparisonClient("whyDevelopers.productivity.points.1")}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-400 flex-shrink-0" />
                      <span className="text-neutral-300">{tComparisonClient("whyDevelopers.productivity.points.2")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </section>

          {/* Stats Grid - soften absolutes */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-black/80 border border-white/10 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200 hover:bg-black/90 hover:border-orange-400/40">
              <div className="text-2xl font-bold text-orange-400 mb-1">{tComparisonClient("stats.predictable.value")}</div>
              <div className="text-sm text-neutral-400">{tComparisonClient("stats.predictable.label")}</div>
            </div>
            <div className="bg-black/80 border border-white/10 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200 hover:bg-black/90 hover:border-orange-400/40">
              <div className="text-2xl font-bold text-orange-400 mb-1">{tComparisonClient("stats.noClass.value")}</div>
              <div className="text-sm text-neutral-400">{tComparisonClient("stats.noClass.label")}</div>
            </div>
            <div className="bg-black/80 border border-white/10 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200 hover:bg-black/90 hover:border-orange-400/40">
              <div className="text-2xl font-bold text-orange-400 mb-1">{tComparisonClient("stats.native.value")}</div>
              <div className="text-sm text-neutral-400">{tComparisonClient("stats.native.label")}</div>
            </div>
            <div className="bg-black/80 border border-white/10 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200 hover:bg-black/90 hover:border-orange-400/40">
              <div className="text-2xl font-bold text-orange-400 mb-1">{tComparisonClient("stats.light.value")}</div>
              <div className="text-sm text-neutral-400">{tComparisonClient("stats.light.label")}</div>
            </div>
          </div>

          {/* The Problem vs Solution */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12 text-white">
              {tComparisonClient("problem.title")} <span className="text-orange-400">{tComparisonClient("problem.titleHighlight")}</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-black/80 border border-white/10 rounded-xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                  <X className="w-6 h-6 text-orange-400" aria-hidden="true" /> {tComparisonClient("problem.nightmares.title")}
                </h3>
                <ul className="space-y-3 text-neutral-300">
                  <li className="flex items-start gap-2">
                    <X className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.nightmares.points.0")}
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.nightmares.points.1")}
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.nightmares.points.2")}
                  </li>
                  <li className="flex items-start gap-2">
                    <X className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.nightmares.points.3")}
                  </li>
                </ul>
              </div>
              <div className="bg-black/80 border border-white/10 rounded-xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
                  <CheckCircle className="w-6 h-6 text-orange-400" aria-hidden="true" /> {tComparisonClient("problem.solution.title")}
                </h3>
                <ul className="space-y-3 text-neutral-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.solution.points.0")}
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.solution.points.1")}
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.solution.points.2")}
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-orange-400 mt-1 flex-shrink-0" aria-hidden="true" />
                    {tComparisonClient("problem.solution.points.3")}
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Key Differentiators */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12 text-white">
              {tComparisonClient("differentiators.title")} <span className="text-orange-400">{tComparisonClient("differentiators.titleHighlight")}</span> {tComparisonClient("differentiators.subtitle")}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {keyDifferentiators.map((item) => (
                <div key={item.title} className="relative group">
                  {/* Main Card */}
                  <div className="bg-black/80 border border-white/10 rounded-2xl p-8 hover:border-orange-400/40 hover:bg-black/90 transition-all duration-300">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 shrink-0 bg-gradient-to-br from-orange-500/20 to-orange-600/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <item.icon className="w-7 h-7 text-orange-400" aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white">{item.title}</h3>
                          <div className="text-xs text-gray-400 mt-1">{tComparisonClient("differentiators.keyAdvantage")}</div>
                        </div>
                      </div>
                    </div>

                    {/* Comparison Content */}
                    <div className="space-y-4">
                      {/* Ergo Advantage */}
                      <div className="relative">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-orange-500 to-orange-600 rounded-full" />
                        <div className="pl-6">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle className="w-5 h-5 text-orange-400" aria-hidden="true" />
                            <span className="text-sm font-semibold text-orange-400 uppercase tracking-wider">{tComparisonClient("differentiators.ergoAdvantage")}</span>
                          </div>
                          <p className="text-white font-medium">{item.ergo}</p>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-neutral-700/50" />
                        </div>
                        <div className="relative flex justify-center">
                          <span className="px-3 bg-black/80 text-xs text-neutral-400">{tComparisonClient("differentiators.vs")}</span>
                        </div>
                      </div>

                      {/* Others Limitation */}
                      <div className="relative">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-neutral-600 to-neutral-700 rounded-full" />
                        <div className="pl-6">
                          <div className="flex items-center gap-2 mb-2">
                            <X className="w-5 h-5 text-neutral-400" aria-hidden="true" />
                            <span className="text-sm font-semibold text-neutral-400 uppercase tracking-wider">{tComparisonClient("differentiators.others")}</span>
                          </div>
                          <p className="text-gray-400">{item.others}</p>
                        </div>
                      </div>
                    </div>

                    {/* Hover Effect Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/0 via-orange-500/0 to-orange-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom CTA */}
          </section>

          {/* Platform Comparison Table */}
          <section id="comparison" data-reveal className="mb-16">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                {tComparisonClient("platformComparison.title")} <span className="text-orange-400">{tComparisonClient("platformComparison.titleHighlight")}</span> {tComparisonClient("platformComparison.subtitle")}
              </h2>
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-orange-400 transition-colors"
              >
                {tComparisonClient("platformComparison.detailedLink")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 mb-12 overflow-hidden">
              <CardHeader>
                <CardTitle className="text-white text-center">
                  {tComparisonClient("platformComparison.tableTitle")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div tabIndex={0} className="overflow-x-auto scroll-shadow-x">
                  <table className="w-full text-sm min-w-[900px]">
                    <caption className="sr-only">{tComparisonClient("platformComparison.tableCaption")}</caption>
                    <thead>
                      <tr className="border-b border-neutral-700">
                        <th className="text-left p-4 font-semibold text-orange-400">{tComparisonClient("platformComparison.feature")}</th>
                        <th className="text-left p-4 font-semibold text-orange-400">{tComparisonClient("whyDevelopers.titleHighlight")}</th>
                        <th className="text-left p-4 font-semibold text-[#F7931A]">{tComparison("comparison_table.headers.bitcoin")}</th>
                        <th className="text-left p-4 font-semibold text-[#627EEA]">{tComparison("comparison_table.headers.ethereum")}</th>
                        <th className="text-left p-4 font-semibold text-[#2F6DFE]">{tComparison("comparison_table.headers.cardano")}</th>
                        <th className="text-left p-4 font-semibold text-[#14F195]">{tComparison("comparison_table.headers.solana")}</th>
                        <th className="text-left p-4 font-semibold text-[#6FBCF0]">{tComparison("comparison_table.headers.sui")}</th>
                      </tr>
                    </thead>
                    <tbody className="text-neutral-300">
                      {comparisonRows.map((row) => (
                        <tr key={row.feature} className="border-b border-neutral-800 hover:bg-neutral-800/30">
                          <th scope="row" className="p-4 font-medium text-white">{row.feature}</th>
                          {row.cells.map(({ platform, value }) => (
                            <td key={platform} className={platform === "ergo" ? "p-4 text-orange-400" : "p-4"}>{value}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-6 bg-black/20 border-t border-neutral-700">
                  <p className="text-xs text-neutral-400 text-center">
                    {tComparisonClient("platformComparison.footerNote")} {isoDate}.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          {/* Features Grid */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12 text-white">
              <span className="text-orange-400">{tComparisonClient("trustIndicators.title")}</span> {tComparisonClient("trustIndicators.titleHighlight")}
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-black/80 border border-white/10 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200 hover:bg-black/90 hover:border-orange-400/40">
                <Shield className="w-12 h-12 text-orange-400 mx-auto mb-4" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-white mb-2">{tComparisonClient("trustIndicators.battleTested.title")}</h3>
                <p className="text-neutral-400 text-sm">{tComparisonClient("trustIndicators.battleTested.subtitle")}</p>
              </div>
              <div className="bg-black/80 border border-white/10 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200 hover:bg-black/90 hover:border-orange-400/40">
                <Users className="w-12 h-12 text-orange-400 mx-auto mb-4" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-white mb-2">{tComparisonClient("trustIndicators.developers.title")}</h3>
                <p className="text-neutral-400 text-sm">
                  <a
                    href="https://github.com/ergoplatform"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-400 underline underline-offset-2 hover:text-orange-300"
                  >
                    github.com/ergoplatform
                  </a>
                </p>
              </div>
              <div className="bg-black/80 border border-white/10 rounded-xl p-6 text-center hover:scale-105 transition-transform duration-200 hover:bg-black/90 hover:border-orange-400/40">
                <Award className="w-12 h-12 text-orange-400 mx-auto mb-4" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-white mb-2">{tComparisonClient("trustIndicators.noIncidents.title")}</h3>
                <p className="text-neutral-400 text-sm">
                  {tComparisonClient("trustIndicators.noIncidents.subtitle")} {isoDate}.{" "}
                  <a
                    href="https://github.com/ergoplatform/ergo/security/advisories"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-orange-400 underline underline-offset-2 hover:text-orange-300"
                  >
                    GitHub Security Advisories
                  </a>
                </p>
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          <section id="faq" data-reveal className="mb-16">
            <div className="max-w-5xl mx-auto">
              <div>
                <h2 className="text-4xl font-bold text-center mb-8 text-white">{tComparisonClient("faq.title")}</h2>
              </div>
              <div className="space-y-4">
              <FaqList items={FAQ_ITEMS} />
              </div>
            </div>
          </section>

{/* What's Next Section */}
          <section className="py-16 px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-center mb-6 text-white">
                {tComparisonClient("whatsNext.title")} <span className="text-orange-400">{tComparisonClient("whatsNext.titleHighlight")}</span>
              </h2>
              <p className="text-xl text-center text-neutral-300 mb-12">
                {tComparisonClient("whatsNext.subtitle")}
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <Link
                  href="/docs/developers"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <Terminal className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{tComparisonClient("whatsNext.startBuilding.title")}</h3>
                      <p className="text-orange-400 text-sm">{tComparisonClient("whatsNext.startBuilding.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {tComparisonClient("whatsNext.startBuilding.description")}
                  </p>
                </Link>
                
                <Link
                  href="/ecosystem"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{tComparisonClient("whatsNext.exploreEcosystem.title")}</h3>
                      <p className="text-orange-400 text-sm">{tComparisonClient("whatsNext.exploreEcosystem.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {tComparisonClient("whatsNext.exploreEcosystem.description")}
                  </p>
                </Link>
              </div>
              
              <div className="mt-8 text-center">
                <p className="text-xs text-neutral-400">
                  {tComparisonClient("whatsNext.sourcesLabel")} {isoDate}. Sources: <a href="https://ergoplatform.org/en/blog/2021-07-20-autolykosv2/" target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">{tComparison("cta.links.autolykos")}</a> · <a href="https://github.com/ergoplatform/ergo" target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">{tComparison("cta.links.github")}</a>
                </p>
              </div>
            </div>
          </section>

          {/* Email Capture */}
          <FinalCTASimple
            title={tComparisonClient("emailCapture.title")}
            description={tComparisonClient("emailCapture.description")}
          />

        </div>
      </div>
    </div>
    </BackgroundWrapper>
  )
}
