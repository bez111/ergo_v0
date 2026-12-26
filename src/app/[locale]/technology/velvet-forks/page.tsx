 

import { Button } from "@/components/ui/button"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { useTranslations } from "next-intl"
import { GitBranch,Shield,Lock,CheckCircle,Layers,RefreshCw,Settings,Users,TrendingUp,Terminal } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { FaqList } from "@/components/faq-list"

// Feature icons mapping
const featureIcons = [RefreshCw, TrendingUp, Settings, Users, Shield, CheckCircle] as const
const useCaseIcons = [Layers, Lock, Terminal] as const
const howItWorksIcons = [GitBranch, Users, CheckCircle, TrendingUp] as const

export default function VelvetForksPage() {
  const t = useTranslations("technologyPages.velvetForks")


  // Build data arrays from translations
  const features = Array.from({ length: 6 }, (_, i) => ({
    title: t(`features.${i}.title`),
    description: t(`features.${i}.description`),
    icon: featureIcons[i]!,
  }))

  const useCases = Array.from({ length: 3 }, (_, i) => ({
    title: t(`useCases.${i}.title`),
    description: t(`useCases.${i}.description`),
    icon: useCaseIcons[i]!,
  }))

  const howItWorks = Array.from({ length: 4 }, (_, i) => ({
    title: t(`howItWorks.${i}.title`),
    description: t(`howItWorks.${i}.description`),
    icon: howItWorksIcons[i]!,
  }))

  const quickStartSteps = Array.from({ length: 3 }, (_, i) => ({
    number: t(`quickStart.steps.${i}.number`),
    title: t(`quickStart.steps.${i}.title`),
    description: t(`quickStart.steps.${i}.description`),
  }))

  const faqs = Array.from({ length: 4 }, (_, i) => ({
    question: t(`faq.${i}.question`),
    answer: t(`faq.${i}.answer`),
  }))

  return (
    <>
      <BackgroundWrapper>
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: "Technology", href: "/technology" },
              { name: t("title"), href: "/technology/velvet-forks" },
            ]}
            className="mb-8"
          />
        </div>

        <div>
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
                  <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-8 py-3 rounded-xl"><Link href="/docs/miners/governance/forking/velvet-forks">
                      {t("buttons.readDocumentation")}
                    </Link></Button>
                  <Button asChild variant="outline" className="border-neutral-700 text-neutral-300 hover:bg-orange-500/10 hover:border-orange-500/50 hover:text-orange-400 px-8 py-3 rounded-xl"><Link href="/technology">
                      {t("buttons.exploreOther")}
                    </Link></Button>
                </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-white">{t("quickStart.title")}</h2>
                  </div>
                  <div className="space-y-4">
                    {quickStartSteps.map((item) => (
                      <div key={item.number} className="flex items-center gap-4 p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                        <div className="w-8 h-8 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400 font-bold text-sm">
                          {item.number}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-white text-lg">{item.title}</h3>
                          <p className="text-sm text-neutral-400">{item.description}</p>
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
          <section className="py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("featuresTitle")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("featuresSubtitle")}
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
          <section className="py-16 px-4 bg-neutral-900/20">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("howItWorksTitle")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("howItWorksSubtitle")}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {howItWorks.map((step, index) => (
                  <div key={step.title} className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full relative">
                    <div className="absolute -top-3 -left-3 w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-black font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center mb-4 mt-2">
                      <step.icon className="w-6 h-6 text-orange-400" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4 text-white">{step.title}</h3>
                    <p className="text-neutral-300 leading-relaxed">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div>
          <section className="py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("comparisonTitle")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("comparisonSubtitle")}
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <h3 className="text-xl font-semibold mb-4 text-red-400">{t("comparison.hardFork.title")}</h3>
                  <p className="text-neutral-400 text-sm mb-6">{t("comparison.hardFork.description")}</p>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-green-400 font-semibold mb-2">Pros</h4>
                      <ul className="space-y-1">
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {t("comparison.hardFork.pros.0")}
                        </li>
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {t("comparison.hardFork.pros.1")}
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-red-400 font-semibold mb-2">Cons</h4>
                      <ul className="space-y-1">
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <Shield className="w-4 h-4 text-red-400" />
                          {t("comparison.hardFork.cons.0")}
                        </li>
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <Shield className="w-4 h-4 text-red-400" />
                          {t("comparison.hardFork.cons.1")}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                  <h3 className="text-xl font-semibold mb-4 text-yellow-400">{t("comparison.softFork.title")}</h3>
                  <p className="text-neutral-400 text-sm mb-6">{t("comparison.softFork.description")}</p>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-green-400 font-semibold mb-2">Pros</h4>
                      <ul className="space-y-1">
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {t("comparison.softFork.pros.0")}
                        </li>
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {t("comparison.softFork.pros.1")}
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-red-400 font-semibold mb-2">Cons</h4>
                      <ul className="space-y-1">
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <Shield className="w-4 h-4 text-red-400" />
                          {t("comparison.softFork.cons.0")}
                        </li>
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <Shield className="w-4 h-4 text-red-400" />
                          {t("comparison.softFork.cons.1")}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm border-orange-400/40">
                  <h3 className="text-xl font-semibold mb-4 text-orange-400">{t("comparison.velvetFork.title")}</h3>
                  <p className="text-neutral-400 text-sm mb-6">{t("comparison.velvetFork.description")}</p>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-green-400 font-semibold mb-2">Pros</h4>
                      <ul className="space-y-1">
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {t("comparison.velvetFork.pros.0")}
                        </li>
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {t("comparison.velvetFork.pros.1")}
                        </li>
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          {t("comparison.velvetFork.pros.2")}
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-yellow-400 font-semibold mb-2">Trade-offs</h4>
                      <ul className="space-y-1">
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-yellow-400" />
                          {t("comparison.velvetFork.tradeoffs.0")}
                        </li>
                        <li className="text-neutral-300 text-sm flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-yellow-400" />
                          {t("comparison.velvetFork.tradeoffs.1")}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div>
          <section className="py-16 px-4 bg-neutral-900/20">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("useCasesTitle")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("useCasesSubtitle")}
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8">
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
          <section className="py-16 px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("faqTitle")}
                </h2>
                <p className="text-xl text-neutral-400">
                  {t("faqSubtitle")}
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
