import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Code,Shield,Zap,ArrowRight,Layers,BookOpen,Database,Box,Timer,Play } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { FaqList } from "@/components/faq-list"

export default function ErgoScriptPage() {
  const t = useTranslations("learn.ergoscriptPage")
  const tUse = useTranslations("use")

  const features = [
    {
      title: t("features.items.0.title"),
      description: t("features.items.0.description"),
      icon: Shield,
    },
    {
      title: t("features.items.1.title"),
      description: t("features.items.1.description"),
      icon: Box,
    },
    {
      title: t("features.items.2.title"),
      description: t("features.items.2.description"),
      icon: Code,
    },
    {
      title: t("features.items.3.title"),
      description: t("features.items.3.description"),
      icon: Database,
    },
    {
      title: t("features.items.4.title"),
      description: t("features.items.4.description"),
      icon: Layers,
    },
    {
      title: t("features.items.5.title"),
      description: t("features.items.5.description"),
      icon: Zap,
    },
  ]

  const tutorials = [
    {
      title: t("tutorials.items.0.title"),
      description: t("tutorials.items.0.description"),
      level: "beginner",
      difficulty: t("tutorials.items.0.difficulty"),
      time: t("tutorials.items.0.time"),
      link: "/docs/developers/ergoscript-languages/examples/simple-p2s-app",
    },
    {
      title: t("tutorials.items.1.title"),
      description: t("tutorials.items.1.description"),
      level: "intermediate",
      difficulty: t("tutorials.items.1.difficulty"),
      time: t("tutorials.items.1.time"),
      link: "/patterns/ergo-fungible-token-minting-eip4",
    },
    {
      title: t("tutorials.items.2.title"),
      description: t("tutorials.items.2.description"),
      level: "advanced",
      difficulty: t("tutorials.items.2.difficulty"),
      time: t("tutorials.items.2.time"),
      link: "/docs/developers/infrastructure/wallets/multisig",
    },
    {
      title: t("tutorials.items.3.title"),
      description: t("tutorials.items.3.description"),
      level: "intermediate",
      difficulty: t("tutorials.items.3.difficulty"),
      time: t("tutorials.items.3.time"),
      link: "/technology/oracle-pools",
    },
  ]

  const faqs = [
    {
      question: t("faqs.0.question"),
      answer: t("faqs.0.answer")
    },
    {
      question: t("faqs.1.question"),
      answer: t("faqs.1.answer")
    },
    {
      question: t("faqs.2.question"),
      answer: t("faqs.2.answer")
    },
    {
      question: t("faqs.3.question"),
      answer: t("faqs.3.answer")
    },
    {
      question: t("faqs.4.question"),
      answer: t("faqs.4.answer")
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
              { name: "Learn", href: "/learn" },
              { name: t("title"), href: "/learn/ergoscript" }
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
                  <p className="text-base text-neutral-400 mb-8 max-w-2xl leading-relaxed">
                    {t("intro")}
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl border border-orange-500/50 transition-all duration-300">
                      <a href="https://ergoplatform.org/docs/AdvancedErgoScriptTutorial.pdf" target="_blank" rel="noopener noreferrer">{t("buttons.startLearning")}</a>
                  </Button>
                    <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl transition-all duration-300">
                      <a href="https://github.com/ScorexFoundation/sigmastate-interpreter" target="_blank" rel="noopener noreferrer">{t("buttons.viewOnGithub")}</a>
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
                        href="/docs/developers/tooling/playgrounds"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Play className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.playgroundTitle")}</h3>
                          </div>
                        </div>
                      </Link>
                      
                      <Link
                        href="/technology/ergoscript"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <BookOpen className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.documentationTitle")}</h3>
                          </div>
                        </div>
                      </Link>
                      
                      <Link
                        href="/technology/ergoscript"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Code className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.examplesTitle")}</h3>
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
                  {t("codeExamples.title")}
            </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("codeExamples.subtitle")}
                </p>
              </div>

              <Tabs defaultValue="basics" className="w-full">
                <TabsList className="w-full bg-black/60 border border-white/20 rounded-2xl p-1">
                  <TabsTrigger value="basics" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("codeExamples.tabs.basics")}
                  </TabsTrigger>
                  <TabsTrigger value="advanced" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("codeExamples.tabs.advanced")}
                  </TabsTrigger>
                  <TabsTrigger value="defi" className="data-[state=active]:bg-white/10 data-[state=active]:text-orange-400 data-[state=active]:border data-[state=active]:border-orange-400/50 text-neutral-400 hover:text-white rounded-xl transition-all duration-300">
                    {t("codeExamples.tabs.defi")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="basics" className="mt-8">
                  <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-white">{t("codeExamples.basic.title")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-neutral-950/50 rounded-lg p-4">
                        <pre tabIndex={0} className="text-sm text-orange-300 overflow-x-auto">
                          <code>{`{
  // Simple payment to a public key
  val recipientPK = PK("9f4QF8AD1nQ3nJahQVkMj8hFSVVzVom77b52JU7EW71Zexg6N8v")
  
  // Check that the output goes to the recipient
  val validRecipient = OUTPUTS(0).propositionBytes == recipientPK.propBytes
  
  // Check minimum amount
  val validAmount = OUTPUTS(0).value >= 1000000L // 0.001 ERG
  
  sigmaProp(validRecipient && validAmount)
}`}</code>
                        </pre>
                        </div>
                      <p className="text-neutral-400">
                        {t("codeExamples.basic.text")}
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="advanced" className="mt-8">
                  <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-white">{t("codeExamples.multisig.title")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-neutral-950/50 rounded-lg p-4">
                        <pre tabIndex={0} className="text-sm text-orange-300 overflow-x-auto">
                          <code>{`{
  // Multi-sig with timelock fallback
  val alice = PK("9f4QF8AD1nQ3nJahQVkMj8hFSVVzVom77b52JU7EW71Zexg6N8v")
  val bob   = PK("9f5QF8AD1nQ3nJahQVkMj8hFSVVzVom77b52JU7EW71Zexg6N8w")
  val carol = PK("9f6QF8AD1nQ3nJahQVkMj8hFSVVzVom77b52JU7EW71Zexg6N8x")
  
  val lockTime = 1000000L // Block height
  
  // Either 2-of-3 multisig OR timelock + alice
  val multiSig = atLeast(2, Coll(alice, bob, carol))
  val timelock = alice && (HEIGHT > lockTime)
  
  sigmaProp(multiSig || timelock)
}`}</code>
                        </pre>
                      </div>
                      <p className="text-neutral-400">
                        {t("codeExamples.multisig.text")}
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="defi" className="mt-8">
                  <Card className="bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="text-white">{t("codeExamples.dex.title")}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-neutral-950/50 rounded-lg p-4">
                        <pre tabIndex={0} className="text-sm text-orange-300 overflow-x-auto">
                          <code>{`{
  // DEX order: sell tokenA for tokenB at specific rate
  val tokenAId = fromBase64("tokenA_id_here")
  val tokenBId = fromBase64("tokenB_id_here")
  
  val rate = 1000L // 1 tokenA = 1000 nanoERG worth of tokenB
  val sellerPK = PK("seller_public_key")
  
  val tokenAAmount = SELF.tokens(0)._2
  val expectedTokenB = tokenAAmount * rate
  
  val validSwap = {
    val output = OUTPUTS(0)
    output.propositionBytes == sellerPK.propBytes &&
    output.tokens.exists { (id, amount) =>
      id == tokenBId && amount >= expectedTokenB
    }
  }
  
  sigmaProp(validSwap)
}`}</code>
                        </pre>
                      </div>
                      <p className="text-neutral-400">
                        {t("codeExamples.dex.text")}
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
          </div>
        </section>

          {/* Tutorials Section */}
          <section id="tutorials" data-reveal className="py-16 px-4 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
                  {t("tutorials.title")}
                </h2>
                <p className="text-xl text-neutral-400 max-w-3xl mx-auto">
                  {t("tutorials.subtitle")}
                </p>
                </div>

              <div className="grid md:grid-cols-2 gap-8">
                {tutorials.map((tutorial) => (
                  <div key={tutorial.title} data-reveal className="motion-reduce:transform-none">
                    <Link 
                      href={tutorial.link}
                      className="block h-full group focus:outline-none focus:ring-2 focus:ring-orange-500/60 rounded-3xl"
                    >
                      <Card className="relative bg-black/80 border-white/10 rounded-3xl backdrop-blur-sm h-full hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-orange-500/10 cursor-pointer">
                        <Badge className="absolute top-4 right-4 bg-orange-500/20 text-orange-400 border-orange-500/30 z-10">
                          Soon
                        </Badge>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-white group-hover:text-orange-400 transition-colors">{tutorial.title}</CardTitle>
                            <div className="flex items-center gap-2">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                tutorial.level === 'beginner'
                                  ? 'bg-green-500/20 text-green-400' 
                                  : tutorial.level === 'intermediate'
                                  ? 'bg-yellow-500/20 text-yellow-400'
                                  : 'bg-red-500/20 text-red-400'
                              }`}>
                                {tutorial.difficulty}
                              </span>
                              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-orange-400 transition-colors" />
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-neutral-400">{tutorial.description}</p>
                          <div className="flex items-center gap-2">
                            <Timer className="w-4 h-4 text-orange-400" />
                            <span className="text-sm text-neutral-300">{tutorial.time}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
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
                {tUse("whatsNext.title")}
            </h2>
              <p className="text-xl text-center text-neutral-300 mb-12">
                {t("next.subtitle")}
              </p>
              <div className="grid md:grid-cols-2 gap-6">
                <Link 
                  href="/docs/developers/tooling/playgrounds"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <Play className="w-6 h-6 text-orange-400" />
            </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("quickStart.playgroundTitle")}</h3>
                      <p className="text-orange-400 text-sm">{t("next.playground.subtitle")}</p>
          </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("next.playground.description")}
                  </p>
                  </Link>
                
                <Link 
                  href="/docs/developers"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <BookOpen className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("next.docs.title")}</h3>
                      <p className="text-orange-400 text-sm">{t("next.docs.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("next.docs.description")}
                  </p>
                  </Link>
                  </div>
            </div>
          </section>

          {/* Email Capture Form */}
          <FinalCTASimple 
            title={t("email.title")}
            description={t("email.description")}
          />

      </div>
    </div>
      </BackgroundWrapper>
    </>
  )
}
