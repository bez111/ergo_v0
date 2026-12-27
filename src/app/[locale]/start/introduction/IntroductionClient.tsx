import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import {
Shield,
Cpu,
Code,
Layers,
Lock,
Users,
GitBranch,
TrendingUp,
Wallet,
Compass,
Network,
Zap,
BookOpen,
Database,
Fingerprint,
Award,
Info,
Brain,
Pickaxe,
LineChart,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Alert,AlertDescription } from "@/components/ui/alert"
import { FeatureGrid,CodeSnippet,type FeatureGridItem } from "@/components/ui-kit/patterns"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { FaqList } from "@/components/faq-list"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"

export default function IntroductionClient() {
  const t = useTranslations('startIntroduction')
  const tIntroduction = useTranslations("start.introduction")
  const tIntroductionClient = useTranslations("introductionClient")
  const tQuickstart = useTranslations("quickstartPage")
  // Core principles data for FeatureGrid
  const principlesGridItems: FeatureGridItem[] = [
    {
      icon: Users,
      title: t("introduction.principles.decentralizedFirst.title"),
      description: t("introduction.principles.decentralizedFirst.description"),
      color: "text-orange-400"
    },
    {
      icon: Shield,
      title: t("introduction.principles.secureReliable.title"),
      description: t("introduction.principles.secureReliable.description"),
      color: "text-brand-secondary-400"
    },
    {
      icon: Code,
      title: t("introduction.principles.powerfulContracts.title"),
      description: t("introduction.principles.powerfulContracts.description"),
      color: "text-status-success-500"
    },
    {
      icon: GitBranch,
      title: t("introduction.principles.longTermFocus.title"),
      description: t("introduction.principles.longTermFocus.description"),
      color: "text-status-info-500"
    }
  ]

  // Technologies for feature cards
  const technologies = [
    {
      icon: Cpu,
      href: "/technology/secure-pow",
      title: t("introduction.technologies.pow.title"),
      subtitle: t("introduction.technologies.pow.subtitle"),
      description: t("introduction.technologies.pow.description"),
      badge: t("introduction.technologies.pow.badge")
    },
    {
      icon: Layers,
      href: "/technology/eutxo-model",
      title: t("introduction.technologies.extendedUtxo.title"),
      subtitle: t("introduction.technologies.extendedUtxo.subtitle"),
      description: t("introduction.technologies.extendedUtxo.description"),
      badge: t("introduction.technologies.extendedUtxo.badge")
    },
    {
      icon: Lock,
      href: "/technology/privacy-features",
      title: t("introduction.technologies.sigmaProtocols.title"),
      subtitle: t("introduction.technologies.sigmaProtocols.subtitle"),
      description: t("introduction.technologies.sigmaProtocols.description"),
      badge: t("introduction.technologies.sigmaProtocols.badge")
    }
  ]

  return (
    <BackgroundWrapper>
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { name: 'Start', href: '/start' },
            { name: tIntroduction("schema.breadcrumbs.introduction"), href: '/start/introduction' },
          ]}
          className="mb-8 pt-24"
        />

        {/* What is Ergo Section */}
        <section 
          className="py-16 pt-8"
          id="what-is-ergo"
        >
          {/* Mission Statement - Hero Slogan */}
          <div
            className="text-center mb-16"
          >
            <h1 className="text-4xl sm:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-white">
              {tIntroductionClient("hero.title")}
            </h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8">
              {tIntroductionClient("hero.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div className="bg-black/80 border-white/10 rounded-3xl p-8 backdrop-blur-sm">
              <h2 className="text-3xl sm:text-4xl font-bold mb-6 flex items-center gap-3">
                <Brain className="w-8 h-8 text-orange-400" aria-hidden="true" />
                <span className="text-white">{tIntroductionClient("whatIsErgo.title")} <span className="text-orange-400">{tIntroductionClient("whatIsErgo.titleHighlight")}</span>?</span>
              </h2>
              <p className="text-gray-300 leading-relaxed mb-6">
                {tIntroductionClient("whatIsErgo.description1")}
              </p>
              <p className="text-gray-300 leading-relaxed mb-8">
                {tIntroductionClient("whatIsErgo.description2")}
                <Link href="/technology/eutxo-model" className="underline hover:opacity-80 ml-1">{t("introduction.whatIsErgo.eutxoLink")}</Link>,
                <Link href="/technology/secure-pow" className="underline hover:opacity-80 ml-1">{t("introduction.whatIsErgo.powLink")}</Link>,
                <Link href="/technology/storage-rent" className="underline hover:opacity-80 ml-1">{t("introduction.whatIsErgo.storageRentLink")}</Link>,
                <Link href="/technology/privacy-features" className="underline hover:opacity-80 ml-1">{t("introduction.whatIsErgo.privacyLink")}</Link>.
              </p>
              {/* Why Ergo (keywords) */}
              <div className="mb-6">
                <h3 className="text-white font-semibold mb-2">{t("introduction.whyErgo.title")}</h3>
                <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
                  <li>{t("introduction.whyErgo.eutxo")}</li>
                  <li>{t("introduction.whyErgo.sigma")}</li>
                  <li>{t("introduction.whyErgo.pow")}</li>
                  <li>{t("introduction.whyErgo.storageRent")}</li>
                </ul>
              </div>
              
              {/* Alert with key info */}
              <Alert className="border-orange-500/50 bg-orange-500/20 rounded-xl backdrop-blur-sm shadow-lg">
                <Info className="w-4 h-4 text-orange-400" />
                <div className="ml-3">
                  <h4 className="font-semibold text-orange-400">{t("introduction.keyInnovation.title")}</h4>
                  <AlertDescription className="text-gray-300 text-sm">
                    {tIntroductionClient("keyInnovation.description")}
                  </AlertDescription>
                </div>
              </Alert>
              <div className="mt-4 text-xs text-neutral-400">
                {tIntroductionClient("headings.references")}: <a href="https://ergoplatform.org/docs/ErgoPow.pdf" target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">{t("introduction.references.autolykos")}</a> ·
                <a href="https://github.com/ergoplatform/ergo" target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80 ml-2">{t("introduction.references.ergoGithub")}</a>
              </div>
            </div>

            <div
              className="space-y-4"
            >
              <div className="relative">
                
                {/* Feature highlights */}
                <ul className="space-y-4">
                  {[
                    { icon: Fingerprint, title: t("introduction.featureHighlights.privacyFirst.title"), desc: t("introduction.featureHighlights.privacyFirst.description") },
                    { icon: Database, title: t("introduction.featureHighlights.storageRent.title"), desc: t("introduction.featureHighlights.storageRent.description") },
                    { icon: Network, title: t("introduction.featureHighlights.lightClients.title"), desc: t("introduction.featureHighlights.lightClients.description") },
                    { icon: Award, title: t("introduction.featureHighlights.fairLaunch.title"), desc: t("introduction.featureHighlights.fairLaunch.description") }
                  ].map((feature) => (
                    <li
                      key={feature.title}
                      className="bg-black/80 border-white/10 rounded-3xl p-4 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-500/10 border border-orange-500/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <feature.icon className="w-5 h-5 text-orange-400" aria-hidden="true" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">
                            {feature.title}
                          </h4>
                          <p className="text-gray-400 text-sm">{feature.desc}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Core Principles using FeatureGrid */}
        <section
          className="py-24"
          id="core-principles"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {tIntroductionClient("headings.principles")}
            </h2>
            <p className="text-gray-400 max-w-3xl mx-auto mb-6">
              {tIntroductionClient("corePrinciples.subtitle")}
            </p>
            <div className="bg-black/60 border border-white/20 rounded-2xl p-6">
              <p className="text-center text-base leading-relaxed text-gray-300">
                {tIntroductionClient.rich("corePrinciples.description", {
                  b: (chunks) => <strong className="text-orange-400">{chunks}</strong>,
                })}
              </p>
            </div>
          </div>
          
          <FeatureGrid items={principlesGridItems} columns={4} />
        </section>

        {/* Key Technologies Section */}
        <section
          className="py-16"
          id="key-technologies"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {tIntroductionClient("headings.technologies")}
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              {tIntroductionClient("keyTechnologies.subtitle")}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {technologies.map((tech) => (
              <Link 
                key={tech.title}
                href={tech.href}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded-3xl h-full"
              >
                <Card className="bg-black/80 border-white/10 rounded-3xl p-6 h-full hover:bg-black/90 hover:border-orange-400/40 hover:scale-[1.02] transition-all duration-300 cursor-pointer flex flex-col min-h-[140px]">
                  {/* Header with Icon and Title */}
                  <div className="flex items-center gap-4 mb-3">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/10 border border-orange-500/30 rounded-xl flex items-center justify-center group-hover:bg-orange-500/20 transition-all duration-300">
                      <tech.icon className="w-6 h-6 text-orange-400 group-hover:text-orange-500 transition-colors" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">
                        {tech.title}
                      </h3>
                      <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">{tech.subtitle}</p>
                    </div>
                  </div>
                  
                  {/* Description */}
                  <p className="text-gray-300 text-sm flex-1 group-hover:text-white transition-colors">
                    {tech.description}
                  </p>
                </Card>
              </Link>
            ))}
          </div>

          {/* ErgoScript Code Example */}
          <CodeSnippet
            title={t("introduction.ergoScriptExample.title")}
            filename={t("introduction.ergoScriptExample.filename")}
            copy={{ copy: tQuickstart("copy"), copied: tQuickstart("copied") }}
            code={`{
  val deadline = SELF.R4[Long].get
  sigmaProp(
    if (HEIGHT >= deadline) {
      // After deadline, only recipient can spend
      recipientPK
    } else {
      // Before deadline, only sender can spend
      senderPK
    }
  )
}`}
          />
        </section>

        {/* What Makes Ergo Different Section */}
        <section
          className="py-16 border-t border-b border-neutral-700"
          id="what-makes-different"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {tIntroductionClient("headings.different")}
            </h2>
            <p className="text-lg text-neutral-300 max-w-3xl mx-auto">
              {tIntroductionClient("whatMakesErgoDifferent.subtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: t("introduction.whatMakesErgoDifferent.fairLaunch.title"),
                description: t("introduction.whatMakesErgoDifferent.fairLaunch.description"),
                icon: Shield,
              },
              {
                title: t("introduction.whatMakesErgoDifferent.eutxoErgoScript.title"),
                description: t("introduction.whatMakesErgoDifferent.eutxoErgoScript.description"),
                icon: Zap,
              },
              {
                title: t("introduction.whatMakesErgoDifferent.storageRent.title"),
                description: t("introduction.whatMakesErgoDifferent.storageRent.description"),
                icon: Database,
              },
              {
                title: t("introduction.whatMakesErgoDifferent.researchDriven.title"),
                description: t("introduction.whatMakesErgoDifferent.researchDriven.description"),
                icon: BookOpen,
              },
              {
                title: t("introduction.whatMakesErgoDifferent.robustPrivacy.title"),
                description: t("introduction.whatMakesErgoDifferent.robustPrivacy.description"),
                icon: Lock,
              },
              {
                title: t("introduction.whatMakesErgoDifferent.communityLed.title"),
                description: t("introduction.whatMakesErgoDifferent.communityLed.description"),
                icon: Users,
              },
            ].map((pillar, index) => {
              const Icon = pillar.icon
              return (
                <div
                  key={index}
                  className="bg-black/80 border-white/10 rounded-3xl p-6 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-400/10 rounded-lg flex items-center justify-center mr-4">
                      <Icon className="w-6 h-6 text-orange-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">{pillar.title}</h3>
                  </div>
                  <p className="text-neutral-300 text-sm leading-relaxed">{pillar.description}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Choose Your Path Section */}
        <section className="py-16">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                {tIntroductionClient("chooseYourPath.title")} <span className="text-orange-400">{tIntroductionClient("chooseYourPath.titleHighlight")}</span>
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                {tIntroductionClient("chooseYourPath.subtitle")}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Link 
                href="/miners"
                className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <Pickaxe className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{tIntroductionClient("chooseYourPath.miners.title")}</h3>
                    <p className="text-orange-400 text-sm">{tIntroductionClient("chooseYourPath.miners.subtitle")}</p>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {tIntroductionClient("chooseYourPath.miners.description")}
                </p>
              </Link>

              <Link 
                href="/hodlers"
                className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <LineChart className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{tIntroductionClient("chooseYourPath.holders.title")}</h3>
                    <p className="text-orange-400 text-sm">{tIntroductionClient("chooseYourPath.holders.subtitle")}</p>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {tIntroductionClient("chooseYourPath.holders.description")}
                </p>
              </Link>

              <Link 
                href="/developers"
                className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                    <Code className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors">{tIntroductionClient("chooseYourPath.builders.title")}</h3>
                    <p className="text-orange-400 text-sm">{tIntroductionClient("chooseYourPath.builders.subtitle")}</p>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {tIntroductionClient("chooseYourPath.builders.description")}
                </p>
              </Link>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">FAQ</h2>
            <div className="space-y-4">
              <FaqList
                items={["eutxoModel", "sigmaProtocols", "pow"].map((id) => ({
                  question: t(`introduction.faq.${id}.question`),
                  answer: t(`introduction.faq.${id}.answer`),
                }))}
              />
            </div>
          </div>
        </section>

        {/* What's Next Section */}
        <section className="py-16 border-t border-neutral-800">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                {tIntroductionClient("whatsNext.title")} <span className="text-orange-400">{tIntroductionClient("whatsNext.titleHighlight")}</span>
              </h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                {tIntroductionClient("whatsNext.subtitle")}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Link 
                href="/wallet"
                className="bg-black/80 border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                    <Wallet className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{tIntroductionClient("whatsNext.wallet.title")}</h3>
                    <p className="text-orange-400 text-sm">{tIntroductionClient("whatsNext.wallet.subtitle")}</p>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {tIntroductionClient("whatsNext.wallet.description")}
                </p>
              </Link>

              <Link 
                href="/ecosystem"
                className="bg-black/80 border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                    <Compass className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{tIntroductionClient("whatsNext.ecosystem.title")}</h3>
                    <p className="text-orange-400 text-sm">{tIntroductionClient("whatsNext.ecosystem.subtitle")}</p>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {tIntroductionClient("whatsNext.ecosystem.description")}
                </p>
              </Link>

              <Link 
                href="/compare"
                className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{tIntroductionClient("whatsNext.compare.title")}</h3>
                    <p className="text-orange-400 text-sm">{tIntroductionClient("whatsNext.compare.subtitle")}</p>
                  </div>
                </div>
                <p className="text-neutral-300">
                  {tIntroductionClient("whatsNext.compare.description")}
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* Email Capture */}
        <FinalCTASimple
          title={tIntroductionClient("emailCapture.title")}
          description={tIntroductionClient("emailCapture.description")}
        />

      </div>
    </BackgroundWrapper>
  )
}
