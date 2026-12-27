"use client"

import { useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import {
  Activity, ArrowRight, BarChart3, Calculator, CheckCircle, Clock, Coins, Cpu, DollarSign, Download, ExternalLink,
  Globe, HardDrive, Network, Pickaxe, Sparkles, TrendingUp, Users, Zap,
} from "lucide-react"

import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { BackToTop } from "@/components/ui/back-to-top"
import { ClusterRelatedContent } from "@/components/seo/cluster-related-content"
import { PersonaPathPanel } from "@/components/persona-path-panel"
import {
  networkMetrics, formatHashrate, formatDifficulty, formatBlockTime, formatBlockReward, formatActiveMiners,
  formatMiningPools, METRICS_VERIFIED_AT, METRICS_VERIFIED_SOURCE,
} from "@/lib/network-metrics"
import { coreValues,miningPools,miningSoftware,miningSteps,miningTools } from "./miners-data"
import { FaqItem } from "@/components/faq-item"

const MINERSTAT = "https://minerstat.com/coin/ERG"
const DISCORD = "https://discord.com/invite/ergo-platform-668903786361651200"

/** Name, MH/s and watts. */
const GPU_PRESETS: [string, number, number][] = [
  ["RTX 3060 Ti", 130, 120],
  ["RTX 3070", 180, 150],
  ["RX 6600 XT", 150, 130],
  ["RX 6800", 220, 180],
]

const POOL_FILTERS = [
  { id: "all", label: "all", icon: null, active: "bg-orange-500 text-black hover:bg-orange-600", idle: "border-neutral-700 text-neutral-300 hover:bg-neutral-900/60" },
  { id: "beginner", label: "beginner", icon: Sparkles, active: "bg-green-500 text-black hover:bg-green-600", idle: "border-green-500/30 text-green-400 hover:bg-green-500/10" },
  { id: "low-fee", label: "lowFee", icon: Coins, active: "bg-orange-500 text-black hover:bg-orange-600", idle: "border-orange-500/30 text-orange-400 hover:bg-orange-500/10" },
  { id: "decentralized", label: "decentralized", icon: Network, active: "bg-purple-600 text-white hover:bg-purple-700", idle: "border-purple-500/30 text-purple-400 hover:bg-purple-500/10" },
] as const

const usd = (amount: number) => `${amount < 0 ? "-" : ""}$${Math.abs(amount).toFixed(2)}`

function AnswerLink({ href, children }: { href: string; children: React.ReactNode }) {
  const className = "text-orange-400 underline hover:text-orange-300"
  return href.startsWith("http")
    ? <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>
    : <Link href={href} className={className}>{children}</Link>
}

export function MinersClient() {
  const locale = useLocale()
  const t = useTranslations('minersPage')
  const tCommon = useTranslations('common')

  
  // Mining Calculator State
  // ergPrice default reflects an editable conservative example rather than a
  // promotional figure. Always cross-check against a live market source.
  const [hashrate, setHashrate] = useState(130) // MH/s
  const [powerConsumption, setPowerConsumption] = useState(120) // Watts
  const [electricityCost, setElectricityCost] = useState(0.12) // USD per kWh
  const [ergPrice, setErgPrice] = useState(0.30) // USD — editable example, not a forecast
  const [poolFee, setPoolFee] = useState(1) // %
  
  // Network metrics for calculations (use live data where available)
  const networkHashrateValue = networkMetrics.hashrate.value // TH/s from live metrics
  const blockReward = networkMetrics.blockReward.value // ERG from live metrics
  const blocksPerDay = 720 // ~2 min blocks

  // Calculate daily earnings
  // Convert user MH/s to TH/s: 1 TH/s = 1,000,000 MH/s
  const userHashrateTH = hashrate / 1_000_000
  const networkShare = userHashrateTH / networkHashrateValue
  const dailyErgEarned = networkShare * blockReward * blocksPerDay * (1 - poolFee / 100)
  const dailyRevenue = dailyErgEarned * ergPrice
  const dailyPowerCost = (powerConsumption / 1000) * 24 * electricityCost
  const dailyProfit = dailyRevenue - dailyPowerCost
  
  // Monthly and yearly projections
  const monthlyProfit = dailyProfit * 30
  const yearlyProfit = dailyProfit * 365
  
  // ROI calculation (assuming $500 GPU cost)
  const gpuCost = 500
  const roiDays = gpuCost / dailyProfit

  const breadcrumbItems = [
    { name: t('breadcrumbs.home'), href: "/" },
    { name: t('breadcrumbs.miners'), href: "/miners" }
  ]



  // Mining Pools - Full catalog
  const [selectedPoolFilter, setSelectedPoolFilter] = useState<(typeof POOL_FILTERS)[number]["id"]>("all")
  

  const filteredPools = selectedPoolFilter === 'all'
    ? miningPools
    : miningPools.filter(pool => pool.tags.includes(selectedPoolFilter))


  // A dated snapshot, see network-metrics.ts
  const metrics = [
    { key: "networkHashrate", value: formatHashrate(networkMetrics), icon: Zap },
    { key: "difficulty", value: formatDifficulty(networkMetrics), icon: BarChart3 },
    { key: "blockTime", value: formatBlockTime(networkMetrics, locale), icon: Clock },
    { key: "blockReward", value: formatBlockReward(networkMetrics), icon: Coins, note: t("metrics.blockReward.trend", { remaining: networkMetrics.supply.left }) },
    { key: "activeMiners", value: formatActiveMiners(networkMetrics, locale), icon: Users },
    { key: "miningPools", value: formatMiningPools(networkMetrics), icon: Globe },
  ]


  const answer = (key: string, a: string, b = "") =>
    t.rich(`answers.${key}`, {
      a: (chunks) => <AnswerLink href={a}>{chunks}</AnswerLink>,
      b: (chunks) => <AnswerLink href={b}>{chunks}</AnswerLink>,
    })

  const faqs = [
    { q: t("faq.questions.4.question"), a: answer("profit", MINERSTAT, "https://whattomine.com/coins/340-erg-autolykos") },
    { q: t("faq.questions.5.question"), a: answer("asic", "/technology/secure-pow") },
    { q: t("faq.questions.6.question"), a: answer("team", "https://github.com/ergoplatform", DISCORD) },
    { q: t("faq.questions.7.question"), a: answer("rent", "/technology/storage-rent") },
    { q: t("answers.poolsQuestion"), a: answer("pools", "#pools") },
    { q: t("faq.questions.0.question"), a: answer("hardware", "#mining-guide") },
  ]

  return (
    <BackgroundWrapper>
      <div className="min-h-screen relative pb-24">
        {/* Hidden Breadcrumbs for SEO */}
        <Breadcrumbs items={[...breadcrumbItems, { name: t("breadcrumbs.miners"), href: "/miners" }]} variant="hidden" />
        
        {/* Hero Section */}
        <section className="pt-28 pb-16 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                  {t('hero.title')}
                </h1>
                <p className="text-lg md:text-xl text-neutral-300 mb-8 max-w-2xl">
                  {t('hero.subtitle')}
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl border border-orange-500/50">
                    <Link href="#mining-guide">
                      <Pickaxe className="w-5 h-5 mr-2" />
                      {t('hero.cta')}
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl">
                    <a href={MINERSTAT} target="_blank" rel="noopener noreferrer">
                      <Calculator className="w-5 h-5 mr-2" />
                      {t('hero.checkProfitability')}
                    </a>
                  </Button>
                </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <h2 className="text-2xl font-bold mb-6 text-center text-white">{t('hero.whyMine')}</h2>
                  <div className="grid grid-cols-1 gap-4">
                    {([
                      { key: 'asicResistant', icon: coreValues[0].icon },
                      { key: 'fairLaunch', icon: coreValues[1].icon },
                      { key: 'realUseCases', icon: coreValues[2].icon },
                      { key: 'storageRent', icon: coreValues[3].icon },
                    ] as const).map(({ key, icon: Icon }) => {
                      const cv = t.raw(`coreValues.${key}`) as { title: string; description: string; highlight: string }
                      return (
                        <div key={key} className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                          <div className="flex items-start gap-3">
                            <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                              <Icon className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-white text-lg">{cv.title}</h3>
                              <p className="text-neutral-400 text-sm mb-1">{cv.description}</p>
                              <span className="text-orange-400 text-xs font-medium">{cv.highlight}</span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <PersonaPathPanel
          eyebrow={t("path.eyebrow")}
          title={t("path.title")}
          description={t("path.text")}
          steps={[
            {
              label: t("path.start.label"),
              description: t("path.start.text"),
              href: "/miners#mining-guide",
            },
            {
              label: t("path.data.label"),
              description: t("path.data.text"),
              href: "/ergo-watch#mining",
            },
            {
              label: t("path.emission.label"),
              description: t("path.emission.text"),
              href: "/ergo-watch#emission",
            },
            {
              label: t("path.docs.label"),
              description: t("path.docs.text"),
              href: "/docs/miners/mining-guides",
            },
          ]}
        />

        {/* Live Metrics Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-6 text-white">
              {t("snapshot.title")}
            </h2>
            <p className="text-center text-neutral-400 mb-2">
              {t("snapshot.note")}
            </p>
            <p className="text-center text-neutral-400 text-xs mb-2">
              {t("snapshot.verified", { date: METRICS_VERIFIED_AT, source: METRICS_VERIFIED_SOURCE })}
            </p>
            <p className="text-center text-orange-400 text-sm mb-12">
              {t("snapshot.hint")}
            </p>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {metrics.map((metric) => (
                <Card key={metric.key} className="bg-black/80 border-white/10 backdrop-blur-sm rounded-3xl hover:border-orange-500/50 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <metric.icon className="w-8 h-8 text-orange-400" />
                      {metric.note && (
                        <Badge variant="outline" className="border-orange-500/30 text-xs text-orange-400">{metric.note}</Badge>
                      )}
                    </div>
                    <div className="text-2xl font-bold text-white mb-1">
                      {metric.value}
                    </div>
                    <div className="text-neutral-400 text-sm mb-2">
                      {t(`metrics.${metric.key}.label`)}
                    </div>
                    <div className="text-xs text-neutral-400">
                      {t(`metrics.${metric.key}.comment`)}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center mt-8">
              <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl">
                <a href="https://explorer.ergoplatform.com" target="_blank" rel="noopener noreferrer">
                  <Activity className="w-4 h-4 mr-2" />
                  {t("snapshot.explorer")}
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* Mining Profitability Calculator */}
        <section className="py-16 px-4 bg-gradient-to-b from-transparent via-orange-500/5 to-transparent">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4 text-white">
                {t('calculator.title')} <span className="text-orange-400">{t('calculator.titleHighlight')}</span> {t('calculator.titleSuffix')}
              </h2>
              <p className="text-xl text-neutral-300">
                {t('calculator.subtitle')}
              </p>
            </div>

            <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm overflow-hidden">
              <CardContent className="p-8">
                <div className="grid lg:grid-cols-2 gap-8">
                  {/* Left: Input Controls */}
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label htmlFor="mining-hashrate" className="text-white font-semibold flex items-center gap-2">
                          <Zap className="w-5 h-5 text-orange-400" />
                          {t('calculator.hashrate')}
                        </label>
                        <span className="text-orange-400 font-bold text-lg">{hashrate}</span>
                      </div>
                      <input
                        id="mining-hashrate"
                        type="range"
                        min="10"
                        max="500"
                        step="10"
                        value={hashrate}
                        onChange={(e) => setHashrate(Number(e.target.value))}
                        suppressHydrationWarning
                        className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                      />
                      <div className="flex justify-between text-xs text-neutral-400 mt-1">
                        <span>10 MH/s</span>
                        <span>500 MH/s</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label htmlFor="mining-power" className="text-white font-semibold flex items-center gap-2">
                          <Cpu className="w-5 h-5 text-orange-400" />
                          {t('calculator.power')}
                        </label>
                        <span className="text-orange-400 font-bold text-lg">{powerConsumption}W</span>
                      </div>
                      <input
                        id="mining-power"
                        type="range"
                        min="50"
                        max="400"
                        step="10"
                        value={powerConsumption}
                        onChange={(e) => setPowerConsumption(Number(e.target.value))}
                        suppressHydrationWarning
                        className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                      />
                      <div className="flex justify-between text-xs text-neutral-400 mt-1">
                        <span>50W</span>
                        <span>400W</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label htmlFor="mining-electricity-cost" className="text-white font-semibold flex items-center gap-2">
                          <DollarSign className="w-5 h-5 text-orange-400" />
                          {t('calculator.electricity')}
                        </label>
                        <span className="text-orange-400 font-bold text-lg">${electricityCost.toFixed(3)}</span>
                      </div>
                      <input
                        id="mining-electricity-cost"
                        type="range"
                        min="0.01"
                        max="0.50"
                        step="0.01"
                        value={electricityCost}
                        onChange={(e) => setElectricityCost(Number(e.target.value))}
                        suppressHydrationWarning
                        className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                      />
                      <div className="flex justify-between text-xs text-neutral-400 mt-1">
                        <span>$0.01</span>
                        <span>$0.50</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label htmlFor="mining-erg-price" className="text-white font-semibold flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-orange-400" />
                          {t('calculator.ergPrice')}
                        </label>
                        <span className="text-orange-400 font-bold text-lg">${ergPrice.toFixed(2)}</span>
                      </div>
                      <input
                        id="mining-erg-price"
                        type="range"
                        min="0.05"
                        max="5.00"
                        step="0.05"
                        value={ergPrice}
                        onChange={(e) => setErgPrice(Number(e.target.value))}
                        suppressHydrationWarning
                        className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                      />
                      <div className="flex justify-between text-xs text-neutral-400 mt-1">
                        <span>$0.05</span>
                        <span>$5.00</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label htmlFor="mining-pool-fee" className="text-white font-semibold flex items-center gap-2">
                          <Users className="w-5 h-5 text-orange-400" />
                          {t('calculator.poolFee')}
                        </label>
                        <span className="text-orange-400 font-bold text-lg">{poolFee}%</span>
                      </div>
                      <input
                        id="mining-pool-fee"
                        type="range"
                        min="0"
                        max="3"
                        step="0.1"
                        value={poolFee}
                        onChange={(e) => setPoolFee(Number(e.target.value))}
                        suppressHydrationWarning
                        className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                      />
                      <div className="flex justify-between text-xs text-neutral-400 mt-1">
                        <span>0%</span>
                        <span>3%</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Results */}
                  <div className="space-y-4">
                    <div className="bg-gradient-to-br from-orange-500/20 to-orange-900/20 border border-orange-500/30 rounded-2xl p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 shrink-0 rounded-full bg-orange-500/30 flex items-center justify-center">
                          <Coins className="w-6 h-6 text-orange-400" />
                        </div>
                        <div>
                          <p className="text-sm text-neutral-400">{t('calculator.dailyErgMined')}</p>
                          <p className="text-2xl font-bold text-white">{dailyErgEarned.toFixed(4)} ERG</p>
                        </div>
                      </div>
                      <div className="text-sm text-neutral-300">
                        {t("calculator.perDay", { amount: dailyRevenue.toFixed(2) })}
                      </div>
                    </div>

                    <div className="bg-black/60 border border-white/10 rounded-2xl p-6 space-y-4">
                      <div className="flex justify-between items-center pb-3 border-b border-neutral-700">
                        <span className="text-neutral-400">{t('calculator.dailyRevenue')}</span>
                        <span className="text-green-400 font-bold">${dailyRevenue.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center pb-3 border-b border-neutral-700">
                        <span className="text-neutral-400">{t('calculator.dailyPowerCost')}</span>
                        <span className="text-red-400 font-bold">-${dailyPowerCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-white font-semibold text-lg">{t('calculator.dailyProfit')}</span>
                        <span className={`font-bold text-xl ${dailyProfit > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {usd(dailyProfit)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-black/60 border border-white/10 rounded-xl p-4">
                        <p className="text-sm text-neutral-400 mb-1">{t('calculator.monthly')}</p>
                        <p className={`text-xl font-bold ${monthlyProfit > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {usd(monthlyProfit)}
                        </p>
                      </div>
                      <div className="bg-black/60 border border-white/10 rounded-xl p-4">
                        <p className="text-sm text-neutral-400 mb-1">{t('calculator.yearly')}</p>
                        <p className={`text-xl font-bold ${yearlyProfit > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {usd(yearlyProfit)}
                        </p>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-500/20 to-purple-900/20 border border-blue-500/30 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="w-4 h-4 text-blue-400" />
                        <p className="text-sm text-neutral-400">{t('calculator.roiTime')}</p>
                      </div>
                      <p className="text-2xl font-bold text-white">
                        {roiDays > 0 ? t("calculator.days", { count: Math.round(roiDays) }) : t("calculator.notProfitable")}
                      </p>
                      {roiDays > 0 && (
                        <p className="text-xs text-neutral-400 mt-1">
                          {t("calculator.months", { count: (roiDays / 30).toFixed(1) })}
                        </p>
                      )}
                    </div>

                    <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                      <p className="text-xs text-orange-300 leading-relaxed">
                        {t('calculator.note')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Popular GPU Presets */}
                <div className="mt-8 pt-8 border-t border-neutral-700">
                  <p className="text-white font-semibold mb-4">{t('calculator.gpuPresets')}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {GPU_PRESETS.map(([name, rate, watts]) => (
                      <button
                        key={name}
                        onClick={() => { setHashrate(rate); setPowerConsumption(watts) }}
                        className="bg-black/60 hover:bg-black/80 border border-white/10 hover:border-orange-500/50 rounded-lg p-3 transition-all duration-200"
                      >
                        <p className="text-white font-medium text-sm">{name}</p>
                        <p className="text-xs text-neutral-400">{rate} MH/s · {watts}W</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* CTA to start mining */}
                <div className="mt-8 pt-8 border-t border-neutral-700">
                  <div className="bg-gradient-to-r from-green-500/10 to-green-900/10 border border-green-500/30 rounded-2xl p-6 text-center">
                    <h3 className="text-xl font-bold text-white mb-2">{t('calculator.readyToStart')}</h3>
                    <p className="text-neutral-300 mb-4">
                      {t("calculator.guide")}
                    </p>
                    <Button asChild className="bg-green-500 hover:bg-green-600 text-black font-semibold px-6 py-3 rounded-xl border border-green-500/50">
                      <Link href="#mining-guide">
                        <Pickaxe className="w-4 h-4 mr-2" />
                        {t("joinNetwork.startMining.title")}
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Mining Pools Section */}
        <section id="pools" className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-4 text-white">
              {t('pools.title')} <span className="text-orange-400">{t('pools.titleHighlight')}</span> {t('pools.titleSuffix')}
            </h2>
            <p className="text-center text-neutral-400 mb-8">
              {t("pools.subtitle")}
            </p>

            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-3 justify-center mb-8">
              {POOL_FILTERS.map(({ id, label, icon: Icon, active, idle }) => (
                <Button
                  key={id}
                  variant={selectedPoolFilter === id ? "default" : "outline"}
                  size="sm"
                  aria-pressed={selectedPoolFilter === id}
                  onClick={() => setSelectedPoolFilter(id)}
                  className={selectedPoolFilter === id ? active : idle}
                >
                  {Icon && <Icon className="mr-1 h-4 w-4" aria-hidden="true" />}
                  {t(`pools.${label}`)}
                </Button>
              ))}
            </div>

            {/* Pool Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPools.map((pool) => (
                <Card key={pool.name} className="bg-black/80 border border-white/10 rounded-3xl hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-white">{pool.name}</h3>
                      <Badge variant="outline" className="border-orange-500/30 text-orange-400">
                        {t("pools.fee", { fee: pool.fee })}
                      </Badge>
                    </div>
                    
                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-400">{t('pools.minPayout')}</span>
                        <span className="text-white font-medium">{pool.minPayout}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-400">{t('pools.payment')}</span>
                        <span className="text-white font-medium">{pool.paymentSystem}</span>
                      </div>
                      <p className="text-[11px] text-neutral-400 leading-snug pt-1 border-t border-neutral-800">
                        {t("pools.volatile")}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-4">
                      {pool.servers.map((server) => (
                        <Badge key={server} variant="outline" className="text-xs border-neutral-700 text-neutral-400">
                          {server}
                        </Badge>
                      ))}
                    </div>

                    <p className="mb-4 text-xs text-neutral-400">{pool.features.join(" · ")}</p>

                    <a
                      href={pool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 hover:bg-orange-500/20 transition-colors"
                    >
                      {t("pools.visit")}
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredPools.length === 0 && (
              <div className="text-center py-8">
                <p className="text-neutral-400">{t('pools.noPoolsFound')}</p>
              </div>
            )}
          </div>
        </section>

        {/* Mining Software Section */}
        <section id="software" className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-4 text-white">
              {t('software.title')} <span className="text-orange-400">{t('software.titleHighlight')}</span>
            </h2>
            <p className="text-center text-neutral-400 mb-8">
              {t("software.subtitle")}
            </p>

            <Card className="bg-black/80 border border-white/10 rounded-3xl overflow-hidden">
              <CardContent className="p-0">
                <div tabIndex={0} className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-neutral-800">
                        <th className="text-left p-4 text-sm font-medium text-neutral-400">{t('software.headers.software')}</th>
                        <th className="text-left p-4 text-sm font-medium text-neutral-400">{t('software.headers.gpuSupport')}</th>
                        <th className="text-left p-4 text-sm font-medium text-neutral-400">{t('software.headers.devFee')}</th>
                        <th className="text-left p-4 text-sm font-medium text-neutral-400">{t('software.headers.bestFor')}</th>
                        <th className="text-left p-4 text-sm font-medium text-neutral-400"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {(t.raw('software.items') as Array<{ name: string; gpus: string[]; fee: string; recommended: string }>).map((sw, idx) => (
                        <tr key={sw.name} className="border-b border-neutral-800 last:border-0 hover:bg-neutral-900/30 transition-colors group">
                          <td className="p-4 font-medium text-white">{sw.name}</td>
                          <td className="p-4">
                            <div className="flex gap-2">
                              {sw.gpus.map(gpu => (
                                <Badge key={gpu} variant="outline" className="border-neutral-700 text-xs">
                                  {gpu}
                                </Badge>
                              ))}
                            </div>
                          </td>
                          <td className="p-4 text-sm text-neutral-300">{sw.fee}</td>
                          <td className="p-4 text-sm text-neutral-400">{sw.recommended}</td>
                          <td className="p-4">
                            <Button asChild variant="ghost" size="sm" className="text-neutral-400 hover:text-orange-400 group-hover:text-orange-400 transition-colors">
                              <a href={miningSoftware[idx]?.download} target="_blank" rel="noopener noreferrer">
                                <Download aria-hidden="true" className="w-4 h-4" />
                                <span className="sr-only">{sw.name} — {tCommon('download')}</span>
                              </a>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="mt-6 p-4 bg-orange-500/10 border border-orange-500/30 rounded-xl">
              <p className="text-sm text-orange-300 flex items-start gap-2">
                <Sparkles className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{t('software.newToMining')}</span>
              </p>
            </div>
          </div>
        </section>

        {/* Comparison Section */}
        <section id="comparison" className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-6 text-white">
              {t("comparison.title")}
            </h2>
            <p className="text-xl text-center text-neutral-300 mb-12">
              {t("comparison.subtitle")}
            </p>
            
            <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 mb-12 overflow-hidden">
              <CardHeader>
                <CardTitle className="text-white text-center">
                  {t("comparison.tableTitle")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div tabIndex={0} className="overflow-x-auto scroll-shadow-x">
                  <table className="w-full text-sm min-w-[900px]">
                    <caption className="sr-only">{t("comparison.tableTitle")}</caption>
                    <thead>
                      <tr className="border-b border-neutral-700">
                        <th className="text-left p-4 font-semibold text-orange-400">{t('comparison.headers.criterion')}</th>
                        <th className="text-left p-4 font-semibold text-[#F7931A]">{t('comparison.headers.bitcoin')}</th>
                        <th className="text-left p-4 font-semibold text-[#627EEA]">{t('comparison.headers.ethereum')}</th>
                        <th className="text-left p-4 font-semibold text-[#FF6600]">{t('comparison.headers.monero')}</th>
                        <th className="text-left p-4 font-semibold text-orange-400">{t('comparison.headers.ergo')}</th>
                      </tr>
                    </thead>
                    <tbody className="text-neutral-300">
                      {(t.raw('comparison.rows') as Array<{
                        criterion: string;
                        bitcoin: { status: string; text: string };
                        ethereum: { status: string; text: string };
                        monero: { status: string; text: string };
                        ergo: { status: string; text: string };
                      }>).map((row, rowIndex) => (
                        <tr key={rowIndex} className="border-b border-neutral-800 hover:bg-neutral-800/30">
                          <th scope="row" className="p-4 font-medium text-white">{row.criterion}</th>
                          <td className="p-4 text-sm">
                            <Badge
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                row.bitcoin.status === "good" ? "bg-green-500/20 text-green-400 border-green-500/30" :
                                row.bitcoin.status === "warning" ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" :
                                "bg-red-500/20 text-red-400 border-red-500/30"
                              }`}
                            >
                              {row.bitcoin.text}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm">
                            <Badge
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                row.ethereum.status === "good" ? "bg-green-500/20 text-green-400 border-green-500/30" :
                                row.ethereum.status === "warning" ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" :
                                "bg-red-500/20 text-red-400 border-red-500/30"
                              }`}
                            >
                              {row.ethereum.text}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm">
                            <Badge
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                row.monero.status === "good" ? "bg-green-500/20 text-green-400 border-green-500/30" :
                                row.monero.status === "warning" ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" :
                                "bg-red-500/20 text-red-400 border-red-500/30"
                              }`}
                            >
                              {row.monero.text}
                            </Badge>
                          </td>
                          <td className="p-4 text-sm">
                            <Badge
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                row.ergo.status === "good" ? "bg-green-500/20 text-green-400 border-green-500/30" :
                                row.ergo.status === "warning" ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" :
                                "bg-red-500/20 text-red-400 border-red-500/30"
                              }`}
                            >
                              {row.ergo.text}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-6 bg-black/20 border-t border-neutral-700">
                  <p className="text-xs text-neutral-400 text-center">
                    {t("comparison.footnote")}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="text-center">
              <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl">
                <Link href="/start/comparison">{t('comparison.deepDive')}</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Mining Guide Section */}
        <section id="mining-guide" className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-6 text-white">
              {t("miningSteps.title")}
            </h2>
            <p className="text-center text-neutral-300 mb-12 max-w-3xl mx-auto">
              {t("miningSteps.subtitle")}
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              {(t.raw('miningSteps.items') as Array<{ step: string; title: string; description: string; details: string[]; duration: string }>).map((step, index) => {
                const StepIcon = miningSteps[index]?.icon
                return (
                  <div key={index}>
                    <Card className="h-full bg-black/80 border border-white/10 rounded-3xl p-6 flex flex-col hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                          {StepIcon && <StepIcon className="w-5 h-5" aria-hidden="true" />}
                        </div>
                        <Badge variant="outline" className="bg-black/60 border-orange-500/30 text-orange-400 uppercase tracking-wider">
                          {t("miningSteps.step", { number: step.step })}
                        </Badge>
                        <span className="text-xs text-neutral-400">{step.duration}</span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                      <p className="text-neutral-300 text-sm mb-4 flex-1">{step.description}</p>
                      <div className="bg-black/60 border border-white/10 rounded-2xl p-4 mb-4">
                        <ul className="space-y-2">
                          {step.details.map((detail, detailIndex) => (
                            <li key={detailIndex} className="text-xs text-neutral-300 flex items-start gap-2">
                              <CheckCircle className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </Card>
                  </div>
                )
              })}
            </div>

            <div className="text-center mt-12">
              <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl border border-orange-500/50">
                <Link href="/docs/miners/mining-guides">
                  <HardDrive className="w-5 h-5 mr-2" />
                  {t("miningSteps.openGuide")}
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Mining Tools Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12 text-white">
              {t("tools.title")}
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {(t.raw('tools.items') as Array<{ name: string; description: string }>).map((toolItem, idx) => {
                const tool = miningTools[idx]
                if (!tool) return null
                return (
                  <Card key={toolItem.name} className="bg-black/80 border-white/10 backdrop-blur-sm rounded-3xl hover:border-orange-500/50 transition-all duration-300">
                    <CardContent className="p-8">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 shrink-0 rounded-lg bg-orange-500/20 flex items-center justify-center">
                          <tool.icon className="w-6 h-6 text-orange-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white">
                          {toolItem.name}
                        </h3>
                      </div>
                      <p className="text-neutral-300 mb-6">
                        {toolItem.description}
                      </p>
                      <div className="space-y-3">
                        {tool.type === 'external' ? (
                          <a
                            href={tool.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition-colors group"
                          >
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            <span>{t('tools.openTool')}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <Link
                            href={tool.url}
                            className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition-colors group"
                          >
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            <span>{t('tools.viewGuide')}</span>
                          </Link>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-5xl mx-auto py-16 px-4">
          <h2 className="text-4xl font-bold text-center mb-8 text-white">
            {t('faq.title')}
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <FaqItem key={index} question={faq.q}>{faq.a}</FaqItem>
            ))}
          </div>
        </section>

        {/* Choose Your Path Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-6 text-white">
              {t('joinNetwork.title')} <span className="text-orange-400">{t('joinNetwork.titleHighlight')}</span>
            </h2>
            <p className="text-xl text-center text-neutral-300 mb-12">
              {t("joinNetwork.subtitle")}
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              <Link
                href="/docs/miners/mining-guides"
                className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <Pickaxe className="w-6 h-6 text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{t('joinNetwork.startMining.title')}</h3>
                        <p className="text-orange-400 text-sm">{t('joinNetwork.startMining.subtitle')}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-orange-400 transition-colors" />
                    </div>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {t("joinNetwork.startMining.text")}
                </p>
              </Link>

              <a
                href={DISCORD}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <Users className="w-6 h-6 text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{t('joinNetwork.joinChat.title')}</h3>
                        <p className="text-orange-400 text-sm">{t('joinNetwork.joinChat.subtitle')}</p>
                      </div>
                      <ExternalLink className="w-5 h-5 text-neutral-400 group-hover:text-orange-400 transition-colors" />
                    </div>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {t("joinNetwork.joinChat.text")}
                </p>
              </a>

              <Link
                href="/technology/storage-rent"
                className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <TrendingUp className="w-6 h-6 text-orange-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{t('joinNetwork.learnEconomics.title')}</h3>
                        <p className="text-orange-400 text-sm">{t('joinNetwork.learnEconomics.subtitle')}</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-orange-400 transition-colors" />
                    </div>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {t("joinNetwork.learnEconomics.text")}
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* Cross-Promotion */}
        <section className="py-12 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-black/60 border border-white/10 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                  <Coins className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <p className="text-white font-semibold">{t('joinNetwork.holdLongTerm.title')}</p>
                  <p className="text-neutral-400 text-sm">{t('joinNetwork.holdLongTerm.description')}</p>
                </div>
              </div>
              <Link 
                href="/hodlers"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500/10 border border-orange-500/30 rounded-xl text-orange-400 hover:bg-orange-500/20 hover:border-orange-400/50 transition-all font-medium text-sm whitespace-nowrap"
              >
                {t("joinNetwork.holdLongTerm.cta")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Topic Cluster Related Content */}
        <ClusterRelatedContent 
          currentUrl="/miners"
          title={t("related.title")}
          subtitle={t("related.text")}
          maxItems={6}
          showPillarLink={false}
        />

        {/* Email Capture Form */}
        <FinalCTASimple 
          title={t("newsletter.title")}
          description={t("newsletter.text")}
        />

      </div>
      
      {/* Back to Top button for long page */}
      <BackToTop />
    </BackgroundWrapper>
  )
}
