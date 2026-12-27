 

import React from "react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import {
  AlertTriangle, ArrowRight, CheckCircle, Clock, Code, Coins, ExternalLink, Eye, Lock,
  Shield, TrendingUp, Users, Wallet, X, Zap,
} from "lucide-react"

import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Card,CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { ClusterRelatedContent } from "@/components/seo/cluster-related-content"
import { PersonaPathPanel } from "@/components/persona-path-panel"
import {
  networkMetrics, formatHashrate, formatSupplyShort, formatBlockTime, METRICS_VERIFIED_AT, METRICS_VERIFIED_SOURCE,
} from "@/lib/network-metrics"
import { FaqList } from "@/components/faq-list"

export function HoldersClient() {
  const locale = useLocale()
  const t = useTranslations('holdersPage')


  const breadcrumbItems = [
    { name: t('breadcrumbs.home'), href: "/" },
    { name: t('breadcrumbs.hodlers'), href: "/hodlers" }
  ]

  const heroComparisons = [
    {
      icon: Zap,
      title: t('heroComparisons.0.title'),
      ergo: t('heroComparisons.0.ergo'),
      others: t('heroComparisons.0.others')
    },
    {
      icon: Shield,
      title: t('heroComparisons.1.title'),
      ergo: t('heroComparisons.1.ergo'),
      others: t('heroComparisons.1.others')
    },
    {
      icon: TrendingUp,
      title: t('heroComparisons.2.title'),
      ergo: t('heroComparisons.2.ergo'),
      others: t('heroComparisons.2.others')
    }
  ]

  // Core value propositions for holders
  const coreValues = [
    {
      icon: Shield,
      title: t('coreValues.soundMoney.title'),
      description: t('coreValues.soundMoney.description'),
      highlight: t('coreValues.soundMoney.highlight')
    },
    {
      icon: Code,
      title: t('coreValues.smartContracts.title'),
      description: t('coreValues.smartContracts.description'),
      highlight: t('coreValues.smartContracts.highlight')
    },
    {
      icon: Lock,
      title: t('coreValues.programmablePrivacy.title'),
      description: t('coreValues.programmablePrivacy.description'),
      highlight: t('coreValues.programmablePrivacy.highlight')
    },
    {
      icon: Users,
      title: t('coreValues.fairAccessible.title'),
      description: t('coreValues.fairAccessible.description'),
      highlight: t('coreValues.fairAccessible.highlight')
    }
  ]

  // Comparison data
  const comparison = [
    {
      criterion: t('comparison.rows.0.criterion'),
      bitcoin: { status: "good", text: t('comparison.rows.0.bitcoin.text') },
      ethereum: { status: "warning", text: t('comparison.rows.0.ethereum.text') },
      monero: { status: "warning", text: t('comparison.rows.0.monero.text') },
      ergo: { status: "good", text: t('comparison.rows.0.ergo.text') }
    },
    {
      criterion: t('comparison.rows.1.criterion'),
      bitcoin: { status: "good", text: t('comparison.rows.1.bitcoin.text') },
      ethereum: { status: "warning", text: t('comparison.rows.1.ethereum.text') },
      monero: { status: "good", text: t('comparison.rows.1.monero.text') },
      ergo: { status: "good", text: t('comparison.rows.1.ergo.text') }
    },
    {
      criterion: t('comparison.rows.2.criterion'),
      bitcoin: { status: "bad", text: t('comparison.rows.2.bitcoin.text') },
      ethereum: { status: "bad", text: t('comparison.rows.2.ethereum.text') },
      monero: { status: "good", text: t('comparison.rows.2.monero.text') },
      ergo: { status: "good", text: t('comparison.rows.2.ergo.text') }
    },
    {
      criterion: t('comparison.rows.3.criterion'),
      bitcoin: { status: "bad", text: t('comparison.rows.3.bitcoin.text') },
      ethereum: { status: "good", text: t('comparison.rows.3.ethereum.text') },
      monero: { status: "bad", text: t('comparison.rows.3.monero.text') },
      ergo: { status: "good", text: t('comparison.rows.3.ergo.text') }
    },
    {
      criterion: t('comparison.rows.4.criterion'),
      bitcoin: { status: "good", text: t('comparison.rows.4.bitcoin.text') },
      ethereum: { status: "warning", text: t('comparison.rows.4.ethereum.text') },
      monero: { status: "good", text: t('comparison.rows.4.monero.text') },
      ergo: { status: "good", text: t('comparison.rows.4.ergo.text') }
    }
  ]

  // A dated snapshot, see network-metrics.ts
  const metrics = [
    { key: "networkHashrate", value: formatHashrate(networkMetrics), icon: Zap },
    { key: "ergSupply", value: formatSupplyShort(networkMetrics), icon: Coins, note: t("metrics.ergSupply.trend", { remaining: networkMetrics.supply.left }) },
    { key: "avgBlockTime", value: formatBlockTime(networkMetrics, locale), icon: Clock },
  ]

  // Use cases for holders
  const useCases = [
    {
      title: t('useCasesSection.items.0.title'),
      description: t('useCasesSection.items.0.description'),
      icon: Wallet,
      links: [
        { text: t("actions.nautilus"), url: "https://github.com/nautls/nautilus-wallet" },
        { text: t("actions.hardware"), url: "/wallet" }
      ]
    },
    {
      title: t('useCasesSection.items.1.title'),
      description: t('useCasesSection.items.1.description'),
      icon: TrendingUp,
      links: [
        { text: t("actions.rosen"), url: "https://rosen.tech" },
        { text: t("actions.defi"), url: "/ecosystem" }
      ]
    },
    {
      title: t('useCasesSection.items.2.title'),
      description: t('useCasesSection.items.2.description'),
      icon: Eye,
      links: [
        { text: t("actions.privacy"), url: "/technology/privacy-features" },
        { text: t("actions.mixer"), url: "/playbooks/private-transaction-ergomixer" }
      ]
    },
    {
      title: t('useCasesSection.items.3.title'),
      description: t('useCasesSection.items.3.description'),
      icon: Shield,
      links: [
        { text: t("actions.mining"), url: "/miners" },
        { text: t("actions.node"), url: "/playbooks/run-ergo-full-node" }
      ]
    }
  ]

  // FAQ for newcomers - plain text answers from translation keys
  const faqs = [
    {
      question: t('faq.questions.4.question'),
      answer: t('faq.questions.4.answer')
    },
    {
      question: t('faq.questions.0.question'),
      answer: t('faq.questions.0.answer')
    },
    {
      question: t('faq.questions.5.question'),
      answer: t('faq.questions.5.answer')
    },
    {
      question: t('faq.questions.6.question'),
      answer: t('faq.questions.6.answer')
    },
    {
      question: t('faq.questions.7.question'),
      answer: t('faq.questions.7.answer')
    },
    {
      question: t('faq.questions.8.question'),
      answer: t('faq.questions.8.answer')
    }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good':
        return <CheckCircle className="w-4 h-4 text-green-400" />
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-400" />
      case 'bad':
        return <X className="w-4 h-4 text-red-400" />
      default:
        return null
    }
  }

  return (
    <BackgroundWrapper>
      <div className="min-h-screen relative pb-24">
        {/* Hidden Breadcrumbs for SEO */}
        <Breadcrumbs items={[...breadcrumbItems, { name: t("breadcrumbs.hodlers"), href: "/hodlers" }]} variant="hidden" />
        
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
                    <Link href="/wallet">{t('hero.cta')}</Link>
                  </Button>
                  <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl">
                    <Link href="#comparison">{t('hero.whyDifferent')}</Link>
                  </Button>
                </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="space-y-4">
                  {heroComparisons.map((item) => (
                    <div key={item.title} className="bg-black/80 border border-white/10 rounded-2xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                          <item.icon className="w-6 h-6 text-orange-400" />
                        </div>
                        <div className="flex-1">
                          <h2 className="text-lg font-bold text-white mb-1">{item.title}</h2>
                          <p className="text-neutral-300 text-sm">{item.ergo}</p>
                        </div>
                      </div>
                    </div>
                  ))}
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
              label: t("path.wallet.label"),
              description: t("path.wallet.text"),
              href: "/wallet",
            },
            {
              label: t("path.privacy.label"),
              description: t("path.privacy.text"),
              href: "/use/privacy",
            },
            {
              label: t("path.erg.label"),
              description: t("path.erg.text"),
              href: "/use/get-erg",
            },
            {
              label: t("path.compare.label"),
              description: t("path.compare.text"),
              href: "/compare",
            },
          ]}
        />

        {/* Core Values Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-6 text-white">
              {t("special.title")}
            </h2>
            <p className="text-xl text-center text-neutral-300 mb-12">
              {t("special.text")}
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {coreValues.map((value) => (
                <Card key={value.title} className="bg-black/80 border-white/10 backdrop-blur-sm rounded-3xl hover:border-orange-500/50 transition-all duration-300 relative overflow-hidden h-full">
                  <CardContent className="p-6 h-full flex flex-col">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 shrink-0 rounded-lg bg-orange-500/20 flex items-center justify-center">
                        <value.icon className="w-6 h-6 text-orange-400" />
                      </div>
                      <h3 className="text-xl font-bold text-white">
                        {value.title}
                      </h3>
                    </div>
                    <p className="text-neutral-300 flex-1 mb-3">
                      {value.description}
                    </p>
                    <Badge variant="outline" className="bg-orange-500/10 border-orange-500/30 text-orange-400 w-fit">
                      {value.highlight}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison Section */}
        <section id="comparison" className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-6 text-white">
              {t('comparison.title')}
            </h2>
            <p className="text-xl text-center text-neutral-300 mb-12">
              {t("comparison.note")}
            </p>
            
            <div tabIndex={0} className="overflow-x-auto scroll-shadow-x">
              <div className="min-w-[800px] bg-black/80 border border-white/10 rounded-3xl p-6">
                <div className="grid grid-cols-5 gap-4">
                  {/* Header */}
                  <div className="font-bold text-white"></div>
                  <div className="text-center">
                    <div className="font-bold text-white mb-2">{t('comparison.headers.bitcoin')}</div>
                    <div className="w-8 h-8 bg-orange-500 rounded-full mx-auto"></div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-white mb-2">{t('comparison.headers.ethereum')}</div>
                    <div className="w-8 h-8 bg-blue-500 rounded-full mx-auto"></div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-white mb-2">{t('comparison.headers.monero')}</div>
                    <div className="w-8 h-8 bg-gray-500 rounded-full mx-auto"></div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-orange-400 mb-2">{t('comparison.headers.ergo')}</div>
                    <div className="w-8 h-8 bg-orange-500 rounded-full mx-auto"></div>
                  </div>

                  {/* Comparison rows */}
                  {comparison.map((row) => (
                    <React.Fragment key={row.criterion}>
                      <div className="font-semibold text-white py-3 border-t border-white/10">
                        {row.criterion}
                      </div>
                      <div className="py-3 border-t border-white/10 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {getStatusIcon(row.bitcoin.status)}
                          <span className="text-neutral-300 text-sm">{row.bitcoin.text}</span>
                        </div>
                      </div>
                      <div className="py-3 border-t border-white/10 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {getStatusIcon(row.ethereum.status)}
                          <span className="text-neutral-300 text-sm">{row.ethereum.text}</span>
                        </div>
                      </div>
                      <div className="py-3 border-t border-white/10 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {getStatusIcon(row.monero.status)}
                          <span className="text-neutral-300 text-sm">{row.monero.text}</span>
                        </div>
                      </div>
                      <div className="py-3 border-t border-white/10 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {getStatusIcon(row.ergo.status)}
                          <span className="text-orange-400 text-sm font-medium">{row.ergo.text}</span>
                        </div>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-center mt-8">
              <Button asChild variant="outline" className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10 hover:border-orange-400/50">
                <Link href="/start/comparison">{t('comparison.deepDive')}</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Live Metrics Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-6 text-white">
              {t("snapshot.title")}
            </h2>
            <p className="mb-12 text-center text-neutral-400">
              {t("snapshot.note")}{" "}
              {t("snapshot.verified", { date: METRICS_VERIFIED_AT, source: METRICS_VERIFIED_SOURCE })}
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
                    <div className="text-neutral-400 text-sm">
                      {t(`metrics.${metric.key}.label`)}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12 text-white">
              {t('useCasesSection.title')}
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8">
              {useCases.map((useCase) => (
                <Card key={useCase.title} className="bg-black/80 border-white/10 backdrop-blur-sm rounded-3xl hover:border-orange-500/50 transition-all duration-300">
                  <CardContent className="p-8">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 shrink-0 rounded-lg bg-orange-500/20 flex items-center justify-center">
                        <useCase.icon className="w-6 h-6 text-orange-400" />
                      </div>
                      <h3 className="text-xl font-bold text-white">
                        {useCase.title}
                      </h3>
                    </div>
                    <p className="text-neutral-300 mb-6">
                      {useCase.description}
                    </p>
                    <div className="space-y-3">
                      {useCase.links.map((link, index) => (
                        <Link
                          key={index}
                          href={link.url}
                          target={link.url.startsWith('http') ? '_blank' : undefined}
                          rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="flex items-center gap-2 text-orange-400 hover:text-orange-300 transition-colors group"
                        >
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          <span>{link.text}</span>
                          {link.url.startsWith('http') && (
                            <ExternalLink className="w-3 h-3" />
                          )}
                        </Link>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-5xl mx-auto py-16 px-4">
          <h2 className="text-4xl font-bold text-center mb-8 text-white">
            {t('faq.title')}
          </h2>
          <div className="space-y-4">
            <FaqList items={faqs} />
          </div>
        </section>

        {/* Choose Your Path Section */}
        <section className="py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-6 text-white">
              {t('chooseYourPath.title')} <span className="text-orange-400">{t('chooseYourPath.titleHighlight')}</span>
            </h2>
            <p className="text-xl text-center text-neutral-300 mb-12">
              {t("chooseYourPath.text")}
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Link 
                href="/use/get-erg"
                className="bg-black/80 border border-white/10 rounded-3xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <Wallet className="w-5 h-5 text-orange-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-orange-400 transition-colors">{t('chooseYourPath.buyHold.title')}</h3>
                </div>
                <p className="text-neutral-400 text-sm">
                  {t('chooseYourPath.buyHold.description')}
                </p>
              </Link>
              
              <Link 
                href="/ecosystem"
                className="bg-black/80 border border-white/10 rounded-3xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <TrendingUp className="w-5 h-5 text-orange-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-orange-400 transition-colors">{t('chooseYourPath.exploreDeFi.title')}</h3>
                </div>
                <p className="text-neutral-400 text-sm">
                  {t('chooseYourPath.exploreDeFi.description')}
                </p>
              </Link>

              <Link 
                href="/miners"
                className="bg-black/80 border border-white/10 rounded-3xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <Zap className="w-5 h-5 text-orange-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-orange-400 transition-colors">{t('chooseYourPath.startMining.title')}</h3>
                </div>
                <p className="text-neutral-400 text-sm">
                  {t('chooseYourPath.startMining.description')}
                </p>
              </Link>

              <Link 
                href="/developers"
                className="bg-black/80 border border-white/10 rounded-3xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <Code className="w-5 h-5 text-orange-400" />
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-orange-400 transition-colors">{t('chooseYourPath.buildDapps.title')}</h3>
                </div>
                <p className="text-neutral-400 text-sm">
                  {t('chooseYourPath.buildDapps.description')}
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
                  <Zap className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <p className="text-white font-semibold">{t('chooseYourPath.interestedInMining.title')}</p>
                  <p className="text-neutral-400 text-sm">{t('chooseYourPath.interestedInMining.description')}</p>
                </div>
              </div>
              <Link 
                href="/miners"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500/10 border border-orange-500/30 rounded-xl text-orange-400 hover:bg-orange-500/20 hover:border-orange-400/50 transition-all font-medium text-sm whitespace-nowrap"
              >
                {t("chooseYourPath.mining")}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Topic Cluster Related Content */}
        <ClusterRelatedContent 
          currentUrl="/hodlers"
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
    </BackgroundWrapper>
  )
}
