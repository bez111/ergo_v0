 

import { Button } from "@/components/ui/button"
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Shield,UserCheck,Lock,CheckCircle,Award,Fingerprint,Code,Terminal } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { FaqList } from "@/components/faq-list"

export default function IdentityReputationPage() {
  const t = useTranslations("use.identity")


  const features = [
    {
      title: t("features.selfSovereignIdentity.title"),
      description: t("features.selfSovereignIdentity.description"),
      icon: Fingerprint,
    },
    {
      title: t("features.decentralizedIdentifiers.title"),
      description: t("features.decentralizedIdentifiers.description"),
      icon: UserCheck,
    },
    {
      title: t("features.reputationTokens.title"),
      description: t("features.reputationTokens.description"),
      icon: Award,
    },
    {
      title: t("features.sybilResistance.title"),
      description: t("features.sybilResistance.description"),
      icon: Shield,
    },
    {
      title: t("features.verifiableCredentials.title"),
      description: t("features.verifiableCredentials.description"),
      icon: CheckCircle,
    },
    {
      title: t("features.privacyPreserving.title"),
      description: t("features.privacyPreserving.description"),
      icon: Lock,
    },
  ]

  const useCases = [
    {
      name: t("useCases.daoGovernance.name"),
      description: t("useCases.daoGovernance.description"),
      status: t("useCases.daoGovernance.status"),
      features: [
        t("useCases.daoGovernance.features.feature1"),
        t("useCases.daoGovernance.features.feature2"),
        t("useCases.daoGovernance.features.feature3")
      ],
    },
    {
      name: t("useCases.defiCreditScoring.name"),
      description: t("useCases.defiCreditScoring.description"),
      status: t("useCases.defiCreditScoring.status"),
      features: [
        t("useCases.defiCreditScoring.features.feature1"),
        t("useCases.defiCreditScoring.features.feature2"),
        t("useCases.defiCreditScoring.features.feature3")
      ],
    },
    {
      name: t("useCases.professionalCredentials.name"),
      description: t("useCases.professionalCredentials.description"),
      status: t("useCases.professionalCredentials.status"),
      features: [
        t("useCases.professionalCredentials.features.feature1"),
        t("useCases.professionalCredentials.features.feature2"),
        t("useCases.professionalCredentials.features.feature3")
      ],
    },
  ]

  const faqs = [
    {
      question: t("faq.whatIsSsi.question"),
      answer: t("faq.whatIsSsi.answer")
    },
    {
      question: t("faq.howReputationTokensWork.question"),
      answer: t("faq.howReputationTokensWork.answer")
    },
    {
      question: t("faq.whatAreDids.question"),
      answer: t("faq.whatAreDids.answer")
    },
    {
      question: t("faq.howPrivacyMaintained.question"),
      answer: t("faq.howPrivacyMaintained.answer")
    },
    {
      question: t("faq.canReputationBeUsedForDefi.question"),
      answer: t("faq.canReputationBeUsedForDefi.answer")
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
              { name: t("schema.breadcrumbs.identityReputation"), href: "/use/identity" }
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
                      <Link href="/docs/ecosystem">{t("cta.learnMore")}</Link>
                    </Button>
                    <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl transition-all duration-300">
                      <Link href="/docs/developers">{t("cta.developerDocs")}</Link>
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
                        href="/docs/ecosystem/Standards/Identity-Security"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Fingerprint className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">Identity Standards</h3>
                          </div>
                        </div>
                      </Link>
                      
                      <Link
                        href="/docs/ecosystem/privacy"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Shield className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.privacyEcosystem.name")}</h3>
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
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.buildIdentityApps.name")}</h3>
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
                  <TabsTrigger value="reputation" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("technical.tabs.reputation")}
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

                <TabsContent value="reputation" className="mt-8">
                  <div className="space-y-6">
                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-white">{t("technical.reputation.title")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h3 className="font-semibold text-orange-300 mb-3">{t("technical.reputation.earning.title")}</h3>
                            <ul className="space-y-2 text-neutral-400 text-sm">
                              <li>• {t("technical.reputation.earning.points.point1")}</li>
                              <li>• {t("technical.reputation.earning.points.point2")}</li>
                              <li>• {t("technical.reputation.earning.points.point3")}</li>
                              <li>• {t("technical.reputation.earning.points.point4")}</li>
                            </ul>
                          </div>
                          <div>
                            <h3 className="font-semibold text-orange-300 mb-3">{t("technical.reputation.using.title")}</h3>
                            <ul className="space-y-2 text-neutral-400 text-sm">
                              <li>• {t("technical.reputation.using.points.point1")}</li>
                              <li>• {t("technical.reputation.using.points.point2")}</li>
                              <li>• {t("technical.reputation.using.points.point3")}</li>
                              <li>• {t("technical.reputation.using.points.point4")}</li>
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="text-white">{t("technical.reputation.sybilResistance.title")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="bg-neutral-950/50 rounded-lg p-4">
                          <pre tabIndex={0} className="text-sm text-orange-300 overflow-x-auto">
                            <code>{`Methods for Sybil resistance:

1. Proof of Humanity
2. Social graph analysis
3. Economic stake requirements
4. Time-locked reputation
5. Unique human verification`}</code>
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
  // Non-transferable reputation token
  val reputationNFT = SELF.tokens(0)._1
  val originalHolder = SELF.R4[Coll[Byte]].get
  
  // Reputation metadata
  val reputationScore = SELF.R5[Long].get
  val earnedDate = SELF.R6[Int].get
  val category = SELF.R7[Coll[Byte]].get
  
  // Ensure non-transferability
  val recipientKey = OUTPUTS(0).propositionBytes
  val isOriginalHolder = recipientKey == originalHolder
  
  // Allow burning but not transfer
  val isBurning = OUTPUTS.size == 0
  
  sigmaProp(
    isOriginalHolder || isBurning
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

          {/* Use Cases */}
          <section id="use-cases" data-reveal className="py-16 px-4 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {t("useCases.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("useCases.subtitle")}
                </p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-8">
                {useCases.map((useCase) => (
                  <div key={useCase.name} data-reveal className="motion-reduce:transform-none">
                    <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm h-full hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <CardHeader>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <CardTitle className="text-white">{useCase.name}</CardTitle>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            useCase.status === t("useCases.daoGovernance.status")
                              ? 'bg-purple-500/20 text-purple-400' 
                              : useCase.status === t("useCases.defiCreditScoring.status")
                              ? 'bg-blue-500/20 text-blue-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {useCase.status}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-neutral-400">{useCase.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {useCase.features.map((feature) => (
                            <span key={feature} className="px-2 py-1 bg-neutral-800 rounded text-xs text-neutral-300">
                              {feature}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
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
                
                <Link 
                  href="/docs/introduction/privacy"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <Shield className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("whatsNext.cards.privacyGuide.title")}</h3>
                      <p className="text-orange-400 text-sm">{t("whatsNext.cards.privacyGuide.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("whatsNext.cards.privacyGuide.description")}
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