 

import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import {
Code,
Shield,
Zap,
ExternalLink,
ArrowRight,
Lock,
CheckCircle,
Microscope,
ShieldCheck,
Layers,
FileText,
KeyRound,
Puzzle,Coins,
Eye,
ArrowLeftRight,
BookOpen,
Terminal,
Users
} from "lucide-react"
import { Link } from "@/i18n/navigation"
import { CopyButton } from "@/components/ui/copy-button"
import { FaqList } from "@/components/faq-list"

const LANGUAGES = ["ergoscript", "solidity", "plutus", "bitcoin", "move"] as const

/** One cell per language, in the order of LANGUAGES. `name` is a proper name that is the same in every language. */
const LANGUAGE_ROWS = [
  { feature: "platformType", cells: [{ name: "eUTXO" }, "accountsEvm", { name: "eUTXO" }, { name: "UTXO" }, "accountsOrObjects"] },
  { feature: "languageBase", cells: ["scalaLike", "jsLike", { name: "Haskell" }, "forthLike", "rustLike"] },
  { feature: "turingComplete", cells: ["noEveryScriptEnds", "yesGas", "yesUnits", "no", "yesGas"] },
  { feature: "typeSafety", cells: ["staticTypes", "staticTypes", "staticTypesHaskell", "noTypes", "staticTypesResources"] },
  { feature: "security", cells: ["noSharedState", "sharedState", "noSharedState", "fewFeatures", "resourcesKept"] },
  { feature: "customCrypto", cells: ["sigmaBuiltIn", "librariesPrecompiles", "chosenCurves", "signaturesHashes", "standardModules"] },
  { feature: "formalVerification", cells: ["stainless", "smtChecker", "agdaHaskell", "miniscript", { name: "Move Prover" }] },
  { feature: "transactionCosts", cells: ["knownBeforeSigning", "gasPrice", "knownBeforeSigning", "blockSpace", "gasPrice"] },
] as const

export default function ErgoScriptPage() {
  const t = useTranslations("technology.ergoscript")
  const tErgoscriptOld = useTranslations("technology.ergoscriptOld")

  const features = [
    {
      title: t("features.0.title"),
      description: t("features.0.description"),
      icon: Shield,
    },
    {
      title: t("features.1.title"),
      description: t("features.1.description"),
      icon: Lock,
    },
    {
      title: t("features.2.title"),
      description: t("features.2.description"),
      icon: Zap,
    },
    {
      title: t("features.3.title"),
      description: t("features.3.description"),
      icon: Code,
    },
    {
      title: t("features.4.title"),
      description: t("features.4.description"),
      icon: CheckCircle,
    },
    {
      title: t("features.5.title"),
      description: t("features.5.description"),
      icon: Code,
    },
  ]

  // Use hardcoded features with icons instead of translation data
  const keyFeatures = features

  const faqs = [
    {
      question: t("faq.items.0.question"),
      answer: t("faq.items.0.answer"),
    },
    {
      question: t("faq.items.1.question"),
      answer: t("faq.items.1.answer"),
    },
    {
      question: t("faq.items.2.question"),
      answer: t("faq.items.2.answer"),
    },
    {
      question: t("faq.items.3.question"),
      answer: t("faq.items.3.answer"),
    },
  ]

  return (
    <>
      
      <BackgroundWrapper>
        <div className="min-h-screen text-white relative overflow-hidden motion-reduce:animate-none">

        {/* Breadcrumbs */}
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: t("breadcrumbs.technology"), href: "/technology" },
              { name: t("breadcrumbs.ergoscript"), href: "/technology/ergoscript" }
            ]}
            className="mb-8"
          />
        </div>

        <div className="relative z-10 motion-reduce:animate-none pb-24">
        {/* Hero Section */}
          <section data-reveal className="pt-28 md:pt-32 pb-12 md:pb-16 px-4 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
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
                      <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl">
                        <Link href="/docs/developers/ergoscript-languages">
                          {t("quickStart.learnErgoScript")}
                        </Link>
                      </Button>
                      <Button
                        asChild
                        variant="outline"
                        className="border-white/20 text-white hover:bg-white/10 hover:border-orange-400/40 px-6 py-3 rounded-xl"
                      >
                        <a href="https://wallet.plutomonkey.com/p2s/" target="_blank" rel="noopener noreferrer">
                          {t("buttons.tryPlayground")}
                        </a>
                      </Button>
                  </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <h2 className="text-2xl font-bold mb-6 text-center text-white">
                    {t("quickStart.title")}
                  </h2>
                  <div className="grid grid-cols-1 gap-4">
                    <a
                      href="https://wallet.plutomonkey.com/p2s/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                          <Terminal className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white text-lg">{t("quickStartSection.items.0.title")}</h3>
                          <p className="text-neutral-400 text-sm">{t("quickStartSection.items.0.description")}</p>
                        </div>
                      </div>
                    </a>
                    
                    <Link
                      href="/docs"
                      className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white text-lg">{t("quickStartSection.items.1.title")}</h3>
                          <p className="text-neutral-400 text-sm">{t("quickStartSection.items.1.description")}</p>
                        </div>
                      </div>
                    </Link>
                    
                    <a
                      href="https://discord.com/invite/ergo-platform-668903786361651200"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                          <Users className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-white text-lg">{t("quickStartSection.items.2.title")}</h3>
                          <p className="text-neutral-400 text-sm">{t("quickStartSection.items.2.description")}</p>
                        </div>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
          </section>

          {/* Rest of the content */}
          <div className="container mx-auto px-4 relative z-10">
            <div className="flex flex-col gap-16 md:gap-24">
              {/* Key Features Section */}
              <section id="features" data-reveal className="px-4">
                <div className="max-w-7xl mx-auto">
                  <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">
              {t("sections.keyFeatures")}
            </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {keyFeatures.map((feature) => (
                  <div key={feature.title} data-reveal className="motion-reduce:transform-none motion-reduce:transition-none transition-transform duration-200 hover:-translate-y-[5px]">
                      <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 hover:border-orange-500/50 transition-colors h-full">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                              <feature.icon className="w-6 h-6 text-orange-400" />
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
            </section>

        {/* Tabs Section */}
        <div>
                <Tabs defaultValue="features">
                  <TabsList className="flex w-full gap-2 bg-transparent p-0 mb-6">
              <TabsTrigger
                value="features"
                    className="flex-1 rounded-md border border-neutral-700 bg-neutral-900/60 px-4 py-2 text-neutral-300 hover:bg-neutral-900 data-[state=active]:border-orange-500/50 data-[state=active]:text-orange-400 data-[state=active]:bg-orange-500/10"
              >
                    {t("tabs.deepDive")}
              </TabsTrigger>
              <TabsTrigger
                value="usecases"
                    className="flex-1 rounded-md border border-neutral-700 bg-neutral-900/60 px-4 py-2 text-neutral-300 hover:bg-neutral-900 data-[state=active]:border-orange-500/50 data-[state=active]:text-orange-400 data-[state=active]:bg-orange-500/10"
              >
                {t("tabs.useCases")}
              </TabsTrigger>
              <TabsTrigger
                value="resources"
                    className="flex-1 rounded-md border border-neutral-700 bg-neutral-900/60 px-4 py-2 text-neutral-300 hover:bg-neutral-900 data-[state=active]:border-orange-500/50 data-[state=active]:text-orange-400 data-[state=active]:bg-orange-500/10"
              >
                {t("tabs.resources")}
              </TabsTrigger>
            </TabsList>

                {/* Fixed container for all tab contents */}
                <div className="mt-6 min-h-0 md:min-h-[420px]">
                  <TabsContent value="features" className="m-0">
                    <div className="grid lg:grid-cols-2 gap-6 h-full">
                {/* Security Features Card */}
                      <div>
                        <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <Shield className="w-6 h-6 text-orange-400" />
                        </div>
                              <CardTitle className="text-2xl font-bold text-white">{t("keyFeatures.0.title")}</CardTitle>
                      </div>
                            <p className="text-neutral-300 leading-relaxed">
                        {t("securityCard.description")}
                      </p>
                    </CardHeader>
                          <CardContent className="pt-4">
                            <div className="space-y-3">
                        {[
                          {
                            title: t("securityCard.items.0.title"),
                                  description: t("securityCard.items.0.description"),
                                  icon: Microscope,
                          },
                          {
                                  title: t("securityCard.items.1.title"),
                                  description: t("securityCard.items.1.description"),
                                  icon: ShieldCheck,
                          },
                          {
                                  title: t("securityCard.items.2.title"),
                                  description: t("securityCard.items.2.description"),
                                  icon: Zap,
                          },
                        ].map((feature) => (
                                <div
                            key={feature.title}
                                  className="flex items-start gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-all duration-300"
                          >
                                  <feature.icon className="w-5 h-5 text-orange-400 mt-0.5" aria-hidden="true" />
                            <div>
                              <h4 className="font-semibold text-white mb-1">{feature.title}</h4>
                                    <p className="text-neutral-400 text-sm">{feature.description}</p>
                            </div>
                                </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                      </div>

                {/* Developer Experience Card */}
                      <div>
                        <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <Code className="w-6 h-6 text-orange-400" />
                        </div>
                              <CardTitle className="text-2xl font-bold text-white">{t("developerCard.title")}</CardTitle>
                      </div>
                            <p className="text-neutral-300 leading-relaxed">
                        {t("developerCard.description")}
                      </p>
                    </CardHeader>
                          <CardContent className="pt-4">
                            <div className="space-y-3">
                        {[
                          {
                                  title: t("developerCard.items.0.title"),
                                  description: t("developerCard.items.0.description"),
                                  icon: FileText,
                          },
                          {
                                  title: t("developerCard.items.1.title"),
                                  description: t("developerCard.items.1.description"),
                                  icon: KeyRound,
                          },
                          {
                                  title: t("developerCard.items.2.title"),
                                  description: t("developerCard.items.2.description"),
                                  icon: Puzzle,
                          },
                        ].map((feature) => (
                                <div
                            key={feature.title}
                                  className="flex items-start gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-all duration-300"
                          >
                                  <feature.icon className="w-5 h-5 text-orange-400 mt-0.5" aria-hidden="true" />
                            <div>
                              <h4 className="font-semibold text-white mb-1">{feature.title}</h4>
                                    <p className="text-neutral-400 text-sm">{feature.description}</p>
                            </div>
                                </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
              </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="usecases" className="m-0">
                    <div className="grid lg:grid-cols-2 gap-6 h-full">
                      {/* DeFi & Finance Card */}
                      <div>
                        <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <Coins className="w-6 h-6 text-orange-400" />
                              </div>
                              <CardTitle className="text-2xl font-bold text-white">{t("defiCard.title")}</CardTitle>
                            </div>
                            <p className="text-neutral-300 leading-relaxed">
                              {t("defiCard.description")}
                    </p>
                          </CardHeader>
                          <CardContent className="pt-4">
                            <div className="space-y-2">
                              {[
                                { name: t("defiCard.items.0.name"), icon: Shield },
                                { name: t("defiCard.items.1.name"), icon: KeyRound },
                                { name: t("defiCard.items.2.name"), icon: Eye },
                                { name: t("defiCard.items.3.name"), icon: Coins },
                              ].map((useCase) => (
                                <div
                                  key={useCase.name}
                                  className="flex items-start gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-colors"
                                >
                                  <useCase.icon className="w-5 h-5 text-orange-400 mt-0.5" />
                                  <span className="text-neutral-200 text-sm">{useCase.name}</span>
                                </div>
                              ))}
                    </div>
                  </CardContent>
                </Card>
                      </div>

                      {/* Privacy & Governance Card */}
                      <div>
                        <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <Lock className="w-6 h-6 text-orange-400" />
                              </div>
                              <CardTitle className="text-2xl font-bold text-white">{t("privacyCard.title")}</CardTitle>
                            </div>
                            <p className="text-neutral-300 leading-relaxed">
                              {t("privacyCard.description")}
                            </p>
                </CardHeader>
                          <CardContent className="pt-4">
                            <div className="space-y-2">
                              {[
                                { name: t("privacyCard.items.0.name"), icon: Eye },
                                { name: t("privacyCard.items.1.name"), icon: Users },
                                { name: t("privacyCard.items.2.name"), icon: Puzzle },
                                { name: t("privacyCard.items.3.name"), icon: ArrowLeftRight },
                              ].map((useCase) => (
                                <div
                                  key={useCase.name}
                                  className="flex items-start gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-colors"
                      >
                                  <useCase.icon className="w-5 h-5 text-orange-400 mt-0.5" />
                                  <span className="text-neutral-200 text-sm">{useCase.name}</span>
                                </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
                      </div>
                    </div>
            </TabsContent>

                  <TabsContent value="resources" className="m-0">
                    <div className="grid lg:grid-cols-2 gap-6 h-full">
                      {/* Learning Resources Card */}
                      <div>
                        <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <BookOpen className="w-6 h-6 text-orange-400" />
                              </div>
                              <CardTitle className="text-2xl font-bold text-white">{t("learningCard.title")}</CardTitle>
                            </div>
                            <p className="text-neutral-300 leading-relaxed">
                              {t("learningCard.description")}
                            </p>
                  </CardHeader>
                          <CardContent className="pt-4">
                            <div className="space-y-2">
                              {[
                                { name: t("learningCard.items.0.name"), url: "https://wallet.plutomonkey.com/p2s/", external: true },
                                { name: t("learningCard.items.1.name"), url: "https://docs.ergoplatform.com/ergo-script/", external: true },
                                { name: t("learningCard.items.2.name"), url: "/docs/developers/tutorials", external: false },
                                { name: t("learningCard.items.3.name"), url: "/playbooks", external: false },
                              ].map((resource) => (
                                <div key={resource.name}>
                                  <Link href={resource.url} {...(resource.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                                    <div className="flex items-center gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-colors cursor-pointer">
                                      <BookOpen className="w-5 h-5 text-orange-400" />
                                      <span className="text-neutral-200 text-sm flex-1">{resource.name}</span>
                                      {resource.external ? (
                                        <ExternalLink className="w-4 h-4 text-neutral-400" />
                                      ) : (
                                        <ArrowRight className="w-4 h-4 text-neutral-400" />
                                      )}
                                    </div>
                    </Link>
                                </div>
                              ))}
                            </div>
                  </CardContent>
                </Card>
                      </div>

                      {/* Developer Tools Card */}
                      <div>
                        <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                                <Terminal className="w-6 h-6 text-orange-400" />
                              </div>
                              <CardTitle className="text-2xl font-bold text-white">{t("toolsCard.title")}</CardTitle>
                            </div>
                            <p className="text-neutral-300 leading-relaxed">
                              {t("toolsCard.description")}
                            </p>
                  </CardHeader>
                          <CardContent className="pt-4">
                            <div className="space-y-2">
                              {[
                                { name: t("toolsCard.items.0.name"), url: "https://github.com/ergoplatform/ergo-appkit", external: true },
                                { name: t("toolsCard.items.1.name"), url: "https://github.com/ergoplatform/sigmastate-interpreter", external: true },
                                { name: t("toolsCard.items.2.name"), url: "/docs/developers/tooling", external: false },
                                { name: t("toolsCard.items.3.name"), url: "https://github.com/ergoplatform/ergo-ts", external: true },
                              ].map((tool) => (
                                <div key={tool.name}>
                                  <Link href={tool.url} {...(tool.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                                    <div className="flex items-center gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-colors cursor-pointer">
                                      <Terminal className="w-5 h-5 text-orange-400" />
                                      <span className="text-neutral-200 text-sm flex-1">{tool.name}</span>
                                      {tool.external ? (
                                        <ExternalLink className="w-4 h-4 text-neutral-400" />
                                      ) : (
                                        <ArrowRight className="w-4 h-4 text-neutral-400" />
                                      )}
                                    </div>
                    </Link>
                                </div>
                              ))}
                            </div>
                  </CardContent>
                </Card>
                      </div>
              </div>
            </TabsContent>
                </div>
          </Tabs>
        </div>

        {/* Comparison Section */}
        <div>
                <div id="comparison" className="max-w-7xl mx-auto">
                  <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">
              {t("sections.howCompares")}
            </h2>

                  <div className="grid lg:grid-cols-2 gap-6 mb-12">
                  {/* ErgoScript's Key Advantages Card */}
                  <div>
                    <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-orange-400" />
                          </div>
                          <CardTitle className="text-2xl font-bold text-white">{t("keyAdvantages.title")}</CardTitle>
                        </div>
                        <p className="text-neutral-300 leading-relaxed">
                          {t("keyAdvantages.description")}
                        </p>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          {[
                            {
                              title: tErgoscriptOld("eutxo_extended_bitcoin_model"),
                              description: tErgoscriptOld("like_bitcoin_script_works_with"),
                              icon: Layers
                            },
                            {
                              title: tErgoscriptOld("no_shared_state_no_global_variables"),
                              description: tErgoscriptOld("eliminates_the_reentrancy_vulnerability_class"),
                              icon: ShieldCheck
                            },
                            {
                              title: tErgoscriptOld("cryptography_first_design"),
                              description: tErgoscriptOld("sigma_protocols_and_zero_knowledge"),
                              icon: Lock
                            },
                            {
                              title: tErgoscriptOld("predictable_execution_costs"),
                              description: tErgoscriptOld("script_execution_cost_is_statically"),
                              icon: Zap
                            }
                          ].map((advantage) => (
                            <div
                              key={advantage.title}
                              className="flex items-start gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-colors"
                            >
                              <advantage.icon className="w-5 h-5 text-orange-400 mt-0.5" aria-hidden="true" />
                              <div>
                                <h3 className="font-semibold text-white mb-1">{advantage.title}</h3>
                                <p className="text-neutral-400 text-sm">{advantage.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Philosophy & Design Card */}
                  <div>
                    <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-lg flex items-center justify-center">
                            <Code className="w-6 h-6 text-orange-400" />
                          </div>
                          <CardTitle className="text-2xl font-bold text-white">{t("philosophy.title")}</CardTitle>
                        </div>
                        <p className="text-neutral-300 leading-relaxed">
                          {t("philosophy.description")}
                        </p>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="space-y-3">
                          {[
                            {
                              title: t("philosophy.items.0.title"),
                              description: t("philosophy.items.0.description"),
                              icon: Shield
                            },
                            {
                              title: t("philosophy.items.1.title"),
                              description: t("philosophy.items.1.description"),
                              icon: FileText
                            },
                            {
                              title: t("philosophy.items.2.title"),
                              description: t("philosophy.items.2.description"),
                              icon: Puzzle
                            },
                            {
                              title: t("philosophy.items.3.title"),
                              description: t("philosophy.items.3.description"),
                              icon: Microscope
                            }
                          ].map((concept) => (
                            <div
                              key={concept.title}
                              className="flex items-start gap-3 p-3 bg-neutral-900/60 rounded-lg hover:bg-orange-500/10 transition-colors"
                            >
                              <concept.icon className="w-5 h-5 text-orange-400 mt-0.5" aria-hidden="true" />
                              <div>
                                <h3 className="font-semibold text-white mb-1">{concept.title}</h3>
                                <p className="text-neutral-400 text-sm">{concept.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

            {/* Comparison Table */}
                <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 mb-12 overflow-hidden">
              <CardHeader>
                    <CardTitle className="text-white text-center">
                  {t("comparison.title")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div tabIndex={0} className="overflow-x-auto">
                  <table className="w-full text-sm">
                      <caption className="sr-only">{t("comparison.title")}</caption>
                    <thead>
                      <tr className="border-b border-neutral-700">
                        <th scope="col" className="text-left p-4 font-semibold text-orange-400">{t("comparisonTable.headers.feature")}</th>
                        {LANGUAGES.map((language) => (
                          <th key={language} scope="col" className={`text-left p-4 font-semibold ${language === "ergoscript" ? "text-orange-400" : "text-neutral-200"}`}>
                            {t(`comparisonTable.headers.${language}`)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="text-neutral-300">
                      {LANGUAGE_ROWS.map(({ feature, cells }) => (
                        <tr key={feature} className="border-b border-neutral-800 hover:bg-neutral-800/30">
                          <th scope="row" className="p-4 text-left font-medium">{t(`comparisonTable.rows.${feature}`)}</th>
                          {cells.map((cell, index) => (
                            <td key={LANGUAGES[index]} className={index === 0 ? "p-4 text-orange-200" : "p-4"}>
                              {typeof cell === "string" ? t(`languageTable.${cell}`) : cell.name}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

                {/* Code Example Comparison - Simplified */}
                <div className="mt-12">
                  <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 overflow-hidden">
                    <CardHeader className="text-center">
                      <CardTitle className="text-white">
                        {t("comparison.codeComparison.title")}
                  </CardTitle>
                      <p className="text-neutral-300 text-sm">
                        {t("codeComparison.subtitle")}
                      </p>
                </CardHeader>
                    <CardContent className="p-0">
                      <div className="grid md:grid-cols-2">
                        <div className="p-6 border-r border-neutral-700">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-orange-400">{t("codeComparison.ergoscript.title")}</h3>
                            <CopyButton text={t("comparison.codeComparison.ergoscript.code")} size="sm" />
                  </div>
                          <pre tabIndex={0} className="bg-neutral-950/80 p-4 rounded-lg text-sm font-mono text-neutral-200 overflow-x-auto">
                            <code>atLeast(2, Coll(
  proveDlog(A),
  proveDlog(B), 
  proveDlog(C)
))</code>
                          </pre>
                          <p className="text-xs text-neutral-400 mt-2 italic">
                            {t("codeComparison.ergoscript.description")}
                    </p>
                  </div>
                        <div className="p-6">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-blue-400">{t("codeComparison.solidity.title")}</h3>
                            <CopyButton text={`require(validSignatures >= 2, "Need 2+ sigs");\nfor (uint i = 0; i < signers.length; i++) {\n  if (verify(signers[i], signature[i])) {\n    validSignatures++;\n  }\n}`} size="sm" />
                  </div>
                          <pre tabIndex={0} className="bg-neutral-950/80 p-4 rounded-lg text-sm font-mono text-neutral-200 overflow-x-auto">
                            {(() => {
                              const solidity = `require(validSignatures >= 2, "Need 2+ sigs");\nfor (uint i = 0; i < signers.length; i++) {\n  if (verify(signers[i], signature[i])) {\n    validSignatures++;\n  }\n}`;
                              return <code>{solidity}</code>;
                            })()}
                          </pre>
                          <p className="text-xs text-neutral-400 mt-2 italic">
                            {t("codeComparison.solidity.description")}
                    </p>
                  </div>
                  </div>
                </CardContent>
              </Card>
                </div>
          </div>
        </div>

            {/* FAQ Section */}
            <div>
                <div id="faq" className="max-w-4xl mx-auto">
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
        </div>
        </div>
      </BackgroundWrapper>
    </>
  )
}
