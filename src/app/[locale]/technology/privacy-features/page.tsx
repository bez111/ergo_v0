import { useTranslations } from "next-intl"
import { Card,CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Eye,Shield,Shuffle,Vote,CheckCircle,Lock } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import PrivacyComparisonTable from "@/components/privacy-comparison-table"
import { GlossaryLink } from "@/components/glossary/GlossaryLink"
import { FaqList } from "@/components/faq-list"

export default function PrivacyFeaturesPage() {
  const t = useTranslations("technology.privacyFeatures")


  const TECHNOLOGIES = [
    {
      icon: <Shield className="w-8 h-8" aria-hidden="true" focusable="false" />,
      title: t("technologies.sigmaProtocols.title"),
      titleComponent: <GlossaryLink slug="sigma-protocols">{t("technologies.sigmaProtocols.title")}</GlossaryLink>,
      description: t("technologies.sigmaProtocols.description"),
      features: [
        t("technologies.sigmaProtocols.features.zeroKnowledge"),
        t("technologies.sigmaProtocols.features.ringSignatures"),
        t("technologies.sigmaProtocols.features.thresholdSignatures"),
        t("technologies.sigmaProtocols.features.composablePrivacy"),
      ],
    },
    {
      icon: <Shuffle className="w-8 h-8" aria-hidden="true" focusable="false" />,
      title: t("technologies.ergoMixer.title"),
      description: t("technologies.ergoMixer.description"),
      features: [
        t("technologies.ergoMixer.features.nonCustodial"),
        t("technologies.ergoMixer.features.onChain"),
        t("technologies.ergoMixer.features.tokenSupport"),
        t("technologies.ergoMixer.features.configurableAnonymity"),
      ],
    },
    {
      icon: <Eye className="w-8 h-8" aria-hidden="true" focusable="false" />,
      title: t("technologies.stealthAddresses.title"),
      description: t("technologies.stealthAddresses.description"),
      features: [
        t("technologies.stealthAddresses.features.oneTime"),
        t("technologies.stealthAddresses.features.standard"),
        t("technologies.stealthAddresses.features.ergoMixer"),
        t("technologies.stealthAddresses.features.receiver"),
      ],
    },
  ]

  const USE_CASES = [
    {
      title: t("useCases.privateTransactions.title"),
      description: t("useCases.privateTransactions.description"),
      icon: <Shuffle className="w-6 h-6" aria-hidden="true" focusable="false" />,
    },
    {
      title: t("useCases.groupAccess.title"),
      description: t("useCases.groupAccess.description"),
      icon: <Lock className="w-6 h-6" aria-hidden="true" focusable="false" />,
    },
    {
      title: t("useCases.anonymousVoting.title"),
      description: t("useCases.anonymousVoting.description"),
      icon: <Vote className="w-6 h-6" aria-hidden="true" focusable="false" />,
    },
    {
      title: t("useCases.privateNfts.title"),
      description: t("useCases.privateNfts.description"),
      icon: <Eye className="w-6 h-6" aria-hidden="true" focusable="false" />,
    },
  ]

  const FAQS = [
    {
      question: t("faq.privacyLevel.question"),
      answer: t("faq.privacyLevel.answer"),
    },
    {
      question: t("faq.suspicious.question"),
      answer: t("faq.suspicious.answer"),
    },
    {
      question: t("faq.criminals.question"),
      answer: t("faq.criminals.answer"),
    },
    {
      question: t("faq.auditProof.question"),
      answer: t("faq.auditProof.answer"),
    },
  ]

  const privacyLevels = (["basic", "enhanced", "maximum"] as const).map((level) => ({
    level: t(`privacyLevels.${level}.title`),
    description: t(`privacyLevels.${level}.description`),
  }))

  return (
    <>
<BackgroundWrapper>
        <div className="min-h-screen text-white">
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: "Technology", href: "/technology" },
              { name: t("title"), href: "/technology/privacy-features" },
            ]}
            className="mb-8"
          />
        </div>

          <div className="container mx-auto px-4 py-16 relative z-10">
            {/* Hero Section */}
            <div>
              <div className="max-w-7xl mx-auto mb-16">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div>
                    <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">{t("title")}</h1>
                    <p className="text-lg text-neutral-400 mb-8 max-w-2xl leading-relaxed">
                      {t("description")}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl">
                        <Link href="/topics/ergo-privacy">{t("buttons.explorePrivacy")}</Link>
                      </Button>
                      <Button asChild variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:border-orange-400/40 px-6 py-3 rounded-xl">
                        <Link href="/learn/glossary/ergomixer">{t("buttons.tryErgoMixer")}</Link>
                      </Button>
                    </div>
                  </div>
                  <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                    <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                      <h2 className="text-2xl font-bold mb-6 text-center text-white">{t("privacyLevels.title")}</h2>
                      <div className="space-y-4">
                        {privacyLevels.map((level) => (
                          <Link
                            key={level.level}
                            href="/docs/ecosystem/privacy"
                            className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300 block"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                                <Shield className="w-6 h-6" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-white text-lg">{level.level}</h3>
                                <p className="text-neutral-400 text-sm mt-1">{level.description}</p>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Section */}
            <div>
              <div className="max-w-7xl mx-auto mb-16" id="what">
                <div className="text-center mb-16">
                  <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">{t("technologiesSection.title")}</h2>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {TECHNOLOGIES.map((tech) => (
                    <Card key={tech.title} className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                            {tech.icon}
                          </div>
                          <h3 className="text-xl font-bold text-white">{tech.title}</h3>
                        </div>
                        <p className="text-neutral-200 leading-relaxed mb-4">{tech.description}</p>
                        <div className="space-y-2">
                          {tech.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <CheckCircle className="w-4 h-4 text-orange-400 flex-shrink-0" />
                              <span className="text-neutral-300 text-sm">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            {/* Privacy Comparison Table */}
            <div>
              <div className="max-w-7xl mx-auto mb-16">
                <PrivacyComparisonTable />
              </div>
            </div>

            {/* Use Cases Section */}
            <div>
              <div className="max-w-7xl mx-auto mb-16" id="use-cases">
                <div className="text-center mb-16">
                  <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">{t("useCasesSection.title")}</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                  {USE_CASES.map((useCase) => (
                    <Card key={useCase.title} className="group bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full hover:shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1">
                      <CardContent className="p-8">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-400 group-hover:bg-orange-500/30 group-hover:text-orange-300 transition-all duration-300">
                            {useCase.icon}
                          </div>
                          <h3 className="text-2xl font-bold text-white group-hover:text-orange-400 transition-colors duration-300">{useCase.title}</h3>
                        </div>
                        <p className="text-neutral-200 leading-relaxed group-hover:text-neutral-100 transition-colors duration-300">{useCase.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>

            {/* FAQ Section */}
            <div>
              <div id="faq" className="max-w-4xl mx-auto mb-16">
                <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">
                  {t("faq.title")}
                </h2>

                <div className="space-y-4">
                  <FaqList items={FAQS} />
                </div>
              </div>
            </div>

          </div>
        </div>
      </BackgroundWrapper>
    </>
  )
}
