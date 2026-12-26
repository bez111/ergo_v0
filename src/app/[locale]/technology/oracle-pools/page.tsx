 

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import OracleComparisonTable from "@/components/oracle-comparison-table"
import { Shield,CheckCircle,Globe,Activity,TrendingUp,Users,BarChart3,DollarSign } from "lucide-react"
import { FaqList } from "@/components/faq-list"

export default function OraclePoolsPage() {
  const t = useTranslations("technology.oraclePools")
  const tFeatures = useTranslations("technology.features")

  const features = [
    {
      title: t("featuresArray.0.title"),
      description: t("featuresArray.0.description"),
      icon: TrendingUp,
    },
    {
      title: t("featuresArray.1.title"),
      description: t("featuresArray.1.description"),
      icon: Globe,
    },
    {
      title: t("featuresArray.2.title"),
      description: tFeatures("oraclePools.features.2.description"),
      icon: Users,
    },
    {
      title: tFeatures("oraclePools.features.3.title"),
      description: tFeatures("oraclePools.features.3.description"),
      icon: Shield,
    },
    {
      title: tFeatures("oraclePools.features.4.title"),
      description: tFeatures("oraclePools.features.4.description"),
      icon: CheckCircle,
    },
    {
      title: tFeatures("oraclePools.features.5.title"),
      description: tFeatures("oraclePools.features.5.description"),
      icon: Activity,
    },
  ]

  const oraclePools = [
    {
      name: tFeatures("oraclePools.oraclePools.0.name"),
      status: "Live",
      providers: 14,
      updateFreq: tFeatures("oraclePools.oraclePools.0.updateFreq"),
      deviation: "0.5%",
    },
    {
      name: tFeatures("oraclePools.oraclePools.1.name"),
      status: "Live",
      providers: 12,
      updateFreq: tFeatures("oraclePools.oraclePools.1.updateFreq"),
      deviation: "0.5%",
    },
    {
      name: tFeatures("oraclePools.oraclePools.2.name"),
      status: "Live",
      providers: 10,
      updateFreq: tFeatures("oraclePools.oraclePools.2.updateFreq"),
      deviation: "1%",
    },
    {
      name: tFeatures("oraclePools.oraclePools.3.name"),
      status: "Testing",
      providers: 8,
      updateFreq: tFeatures("oraclePools.oraclePools.3.updateFreq"),
      deviation: "0.25%",
    },
  ]

  const technicalDetails = [
    {
      title: tFeatures("oraclePools.technicalDetails.0.title"),
      content: tFeatures("oraclePools.technicalDetails.0.content"),
    },
    {
      title: tFeatures("oraclePools.technicalDetails.1.title"),
      content: tFeatures("oraclePools.technicalDetails.1.content"),
    },
    {
      title: tFeatures("oraclePools.technicalDetails.2.title"),
      content: tFeatures("oraclePools.technicalDetails.2.content"),
    },
    {
      title: tFeatures("oraclePools.technicalDetails.3.title"),
      content: tFeatures("oraclePools.technicalDetails.3.content"),
    },
  ]

  const useCases = [
    {
      title: tFeatures("oraclePools.useCases.0.title"),
      description: tFeatures("oraclePools.useCases.0.description"),
      link: "https://sigmausd.io",
      icon: DollarSign,
    },
    {
      title: "DEXs on Ergo",
      description: "Decentralized exchanges use oracle price feeds for limit orders and liquidations",
      link: "/ecosystem?category=DeFi",
      icon: BarChart3,
    },
    {
      title: tFeatures("oraclePools.useCases.2.title"),
      description: tFeatures("oraclePools.useCases.2.description"),
      link: "/docs/ecosystem/financial",
      icon: Shield,
    },
  ]

  const faqs = [
    {
      question: tFeatures("oraclePools.faqs.0.question"),
      answer: tFeatures("oraclePools.faqs.0.answer")
    },
    {
      question: tFeatures("oraclePools.faqs.1.question"),
      answer: tFeatures("oraclePools.faqs.1.answer")
    },
    {
      question: tFeatures("oraclePools.faqs.2.question"),
      answer: tFeatures("oraclePools.faqs.2.answer")
    },
    {
      question: tFeatures("oraclePools.faqs.3.question"),
      answer: tFeatures("oraclePools.faqs.3.answer")
    },
    {
      question: tFeatures("oraclePools.faqs.4.question"),
      answer: tFeatures("oraclePools.faqs.4.answer")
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
              { name: tFeatures("oraclePools.breadcrumbs.oraclePools"), href: "/technology/oracle-pools" }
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
                  <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-8 py-3 rounded-xl"><a href="https://oracle-core.ergoplatform.com/" target="_blank" rel="noopener noreferrer">
                      {t("buttons.exploreOracles")}
                    </a></Button>
                  <Button asChild variant="outline" className="border-neutral-700 text-neutral-300 hover:bg-orange-500/10 hover:border-orange-500/50 hover:text-orange-400 px-8 py-3 rounded-xl"><a href="https://github.com/ergoplatform/oracle-core" target="_blank" rel="noopener noreferrer">
                      {t("buttons.readDocs")}
                    </a></Button>
                </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-white">{tFeatures("oraclePools.quickStart.title")}</h2>
                  </div>
                  <div className="space-y-4">
                    {[
                      {
                        number: "01",
                        title: tFeatures("oraclePools.quickStart.steps.0.title"),
                        description: tFeatures("oraclePools.quickStart.steps.0.description"),
                        link: "https://oracle-core.ergoplatform.com/"
                      },
                      {
                        number: "02", 
                        title: tFeatures("oraclePools.quickStart.steps.1.title"),
                        description: tFeatures("oraclePools.quickStart.steps.1.description"),
                        link: "/docs"
                      },
                      {
                        number: "03",
                        title: tFeatures("oraclePools.quickStart.steps.2.title"),
                        description: tFeatures("oraclePools.quickStart.steps.2.description"),
                        link: "https://discord.gg/ergo-platform-668903786361651200"
                      },
                    ].map((item) => (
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
          {/* Features Section */}
          <section id="features" className="py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {tFeatures("oraclePools.featuresSection.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {tFeatures("oraclePools.featuresSection.subtitle")}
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
          {/* Technical Details Section */}
          <section id="technical" className="py-16 px-4 bg-neutral-900/20">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {tFeatures("oraclePools.technicalSection.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {tFeatures("oraclePools.technicalSection.subtitle")}
                </p>
              </div>

              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="w-full bg-neutral-900/50 border border-neutral-700">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-orange-500 data-[state=active]:text-black">
                    {tFeatures("oraclePools.tabs.overview")}
                  </TabsTrigger>
                  <TabsTrigger value="pools" className="data-[state=active]:bg-orange-500 data-[state=active]:text-black">
                    {tFeatures("oraclePools.tabs.pools")}
                  </TabsTrigger>
                  <TabsTrigger value="details" className="data-[state=active]:bg-orange-500 data-[state=active]:text-black">
                    {tFeatures("oraclePools.tabs.details")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-8">
                  <div className="grid md:grid-cols-2 gap-8">
                    {technicalDetails.map((detail) => (
                      <div key={detail.title} data-reveal className="motion-reduce:transform-none">
                        <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm h-full hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                          <h3 className="text-white text-xl font-semibold mb-4">{detail.title}</h3>
                          <p className="text-neutral-300 leading-relaxed">
                            {detail.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="pools" className="mt-8">
                  <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                    <h3 className="text-white text-xl font-semibold mb-2">{tFeatures("oraclePools.livePools.title")}</h3>
                    <p className="text-neutral-400 mb-6">{tFeatures("oraclePools.livePools.subtitle")}</p>
                      <div tabIndex={0} className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-neutral-700">
                              <th className="text-left py-3 px-4 text-neutral-300">{tFeatures("oraclePools.livePools.tableHeaders.pool")}</th>
                              <th className="text-left py-3 px-4 text-neutral-300">{tFeatures("oraclePools.livePools.tableHeaders.status")}</th>
                              <th className="text-left py-3 px-4 text-neutral-300">{tFeatures("oraclePools.livePools.tableHeaders.providers")}</th>
                              <th className="text-left py-3 px-4 text-neutral-300">{tFeatures("oraclePools.livePools.tableHeaders.updateFreq")}</th>
                              <th className="text-left py-3 px-4 text-neutral-300">{tFeatures("oraclePools.livePools.tableHeaders.deviation")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {oraclePools.map((pool) => (
                              <tr key={pool.name} className="border-b border-neutral-800">
                                <td className="py-3 px-4 text-white font-medium">{pool.name}</td>
                                <td className="py-3 px-4">
                                  <span className={`px-2 py-1 rounded-full text-xs ${
                                    pool.status === 'Live' 
                                      ? 'bg-green-500/20 text-green-400' 
                                      : 'bg-yellow-500/20 text-yellow-400'
                                  }`}>
                                    {pool.status}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-neutral-400">{pool.providers}</td>
                                <td className="py-3 px-4 text-neutral-400">{pool.updateFreq}</td>
                                <td className="py-3 px-4 text-neutral-400">{pool.deviation}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                  </div>
                </TabsContent>

                <TabsContent value="details" className="mt-8">
                  <div className="space-y-8">
                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="text-white text-xl font-semibold mb-4">{tFeatures("oraclePools.implementation.architecture.title")}</h3>
                      <div className="space-y-4">
                        <div className="text-neutral-400 leading-relaxed">
                          <p className="mb-4">
                            {tFeatures("oraclePools.implementation.architecture.description")}
                          </p>
                          <ul className="list-disc list-inside space-y-2 ml-4">
                            <li>{tFeatures("oraclePools.implementation.architecture.items.0")}</li>
                            <li>{tFeatures("oraclePools.implementation.architecture.items.1")}</li>
                            <li>{tFeatures("oraclePools.implementation.architecture.items.2")}</li>
                            <li>{tFeatures("oraclePools.implementation.architecture.items.3")}</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm">
                      <h3 className="text-white text-xl font-semibold mb-4">{tFeatures("oraclePools.implementation.integration.title")}</h3>
                        <div className="text-neutral-400 leading-relaxed">
                          <p className="mb-4">
                            {tFeatures("oraclePools.implementation.integration.description")}
                          </p>
                          <ul className="list-disc list-inside space-y-2 ml-4">
                            <li>{tFeatures("oraclePools.implementation.integration.items.0")}</li>
                            <li>{tFeatures("oraclePools.implementation.integration.items.1")}</li>
                            <li>{tFeatures("oraclePools.implementation.integration.items.2")}</li>
                            <li>{tFeatures("oraclePools.implementation.integration.items.3")}</li>
                          </ul>
                        </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </section>
        </div>

        <div>
          {/* Oracle Comparison Section */}
          <section className="py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <OracleComparisonTable />
            </div>
          </section>
        </div>

        <div>
          {/* Use Cases Section */}
          <section className="py-16 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {tFeatures("oraclePools.useCasesSection.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {tFeatures("oraclePools.useCasesSection.subtitle")}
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
          {/* FAQ Section */}
          <section id="faq" className="py-16 px-4 bg-neutral-900/20"
          >
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {tFeatures("oraclePools.faqSection.title")}
                </h2>
                <p className="text-xl text-neutral-400">
                  {tFeatures("oraclePools.faqSection.subtitle")}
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