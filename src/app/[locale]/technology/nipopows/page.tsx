
import { Button } from "@/components/ui/button"
import { Link2,Smartphone,Zap,Shield,Network,CheckCircle } from "lucide-react"
import { Link } from "@/i18n/navigation"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { useTranslations } from "next-intl"
import { GlossaryLink } from "@/components/glossary/GlossaryLink"
import { FaqList } from "@/components/faq-list"

export default function NIPOPOWsPage() {
  const t = useTranslations('technology.nipopows')


  const benefits = [
    { icon: <Link2 className="w-8 h-8" aria-hidden="true" />, title: t("benefits.0.title"), description: t("benefits.0.description") },
    { icon: <Smartphone className="w-8 h-8" aria-hidden="true" />, title: t("benefits.1.title"), description: t("benefits.1.description") },
    { icon: <Zap className="w-8 h-8" aria-hidden="true" />, title: t("benefits.2.title"), description: t("benefits.2.description") },
    { icon: <Shield className="w-8 h-8" aria-hidden="true" />, title: t("benefits.3.title"), description: t("benefits.3.description") },
  ] as const

  const comparisonData = [
    { aspect: t("comparisonData.0.aspect"), traditional: t("comparisonData.0.traditional"), nipopows: t("comparisonData.0.nipopows"), advantage: "NIPoPoWs" },
    { aspect: t("comparisonData.1.aspect"), traditional: t("comparisonData.1.traditional"), nipopows: t("comparisonData.1.nipopows"), advantage: "NIPoPoWs" },
    { aspect: t("comparisonData.2.aspect"), traditional: t("comparisonData.2.traditional"), nipopows: t("comparisonData.2.nipopows"), advantage: "NIPoPoWs" },
    { aspect: t("comparisonData.3.aspect"), traditional: t("comparisonData.3.traditional"), nipopows: t("comparisonData.3.nipopows"), advantage: "NIPoPoWs" },
    { aspect: t("comparisonData.4.aspect"), traditional: t("comparisonData.4.traditional"), nipopows: t("comparisonData.4.nipopows"), advantage: "NIPoPoWs" },
    { aspect: t("comparisonData.5.aspect"), traditional: "Implementation-specific", nipopows: t("comparisonData.5.nipopows"), advantage: "NIPoPoWs" },
    { aspect: t("comparisonData.6.aspect"), traditional: t("comparisonData.6.traditional"), nipopows: t("comparisonData.6.nipopows"), advantage: "Depends" },
  ]

  const workingSteps = [
    { step: 1, title: t("quickStart.steps.0.title"), description: t("quickStart.steps.0.description"), icon: <Zap className="w-6 h-6" aria-hidden="true" /> },
    { step: 2, title: t("quickStart.steps.1.title"), description: t("quickStart.steps.1.description"), icon: <Shield className="w-6 h-6" aria-hidden="true" /> },
    { step: 3, title: t("quickStart.steps.2.title"), description: t("quickStart.steps.2.description"), icon: <CheckCircle className="w-6 h-6" aria-hidden="true" /> },
  ]

  const baseFaqs = [
    { question: t("faqs.0.question"), answer: t("faqs.0.answer") },
    { question: t("faqs.1.question"), answer: t("faqs.1.answer") },
    { question: t("faqs.2.question"), answer: t("faqs.2.answer") },
    { question: t("faqs.3.question"), answer: t("faqs.3.answer") },
  ]

  const extraFaqs = [
    { question: t("faqs.4.question"), answer: t("faqs.4.answer") },
    { question: t("faqs.5.question"), answer: t("faqs.5.answer") },
    { question: t("faqs.6.question"), answer: t("faqs.6.answer") },
  ]
  
  const useCases = [
    {
      title: t('useCases.0.title'),
      description: t('useCases.0.description'),
      example: t('useCases.0.example'),
      icon: <Link2 className="w-8 h-8" aria-hidden="true" />,
      href: "https://rosen.tech",
      external: true
    },
    {
      title: t('useCases.1.title'),
      description: t('useCases.1.description'),
      example: t('useCases.1.example'),
      icon: <Smartphone className="w-8 h-8" aria-hidden="true" />,
      href: "/wallet",
      external: false
    },
    {
      title: t('useCases.2.title'),
      description: t('useCases.2.description'),
      example: t('useCases.2.example'),
      icon: <Network className="w-8 h-8" aria-hidden="true" />,
      href: "/technology/oracle-pools",
      external: false
    },
    {
      title: t('useCases.3.title'),
      description: t('useCases.3.description'),
      example: t('useCases.3.example'),
      icon: <Zap className="w-8 h-8" aria-hidden="true" />,
      href: "/docs/introduction/research-whitepapers",
      external: false
    },
    {
      title: t('useCases.4.title'),
      description: t('useCases.4.description'),
      example: t('useCases.4.example'),
      icon: <Shield className="w-8 h-8" aria-hidden="true" />,
      href: "/use/defi",
      external: false
    },
    {
      title: t('useCases.5.title'),
      description: t('useCases.5.description'),
      example: t('useCases.5.example'),
      icon: <CheckCircle className="w-8 h-8" aria-hidden="true" />,
      href: "/docs/ecosystem/financial",
      external: false
    }
  ]

  return (
    <>
<BackgroundWrapper>
        {/* Breadcrumbs */}
        <div className="sr-only">
          <Breadcrumbs
            items={[{ name: "Technology", href: "/technology" }, { name: t("title"), href: "/technology/nipopows" }]}
            className="mb-8"
          />
        </div>
        <div>
          {/* Hero */}
          <section className="pt-28 md:pt-32 pb-12 md:pb-16 px-4">
            <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">{t("fullTitle")}</h1>
                <p className="text-xl md:text-2xl text-neutral-300 mb-6">Succinct proofs of chain work for trust-minimized verification.</p>
                <p className="text-lg text-neutral-400 mb-8">Verify Ergo from mobile, browsers, or other chains using compact proofs instead of full sync. Learn how <GlossaryLink slug="proof-of-work" variant="subtle" hint="A consensus mechanism where miners expend computational energy to secure the network and validate transactions.">Proof-of-Work</GlossaryLink> works in <Link href="/technology/secure-pow" className="underline hover:opacity-80">Secure PoW</Link>.</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-8 py-3 rounded-xl" data-cta="learn-more">
                    <Link href="#what">{t("buttons.learnMore")}</Link>
                  </Button>
                  <Button asChild variant="outline" className="border-neutral-700 text-neutral-300 hover:bg-neutral-900/60 px-8 py-3 rounded-xl" data-cta="view-docs">
                    <a href="/api/pdf/documents/Non-Interactive%20Proofs%20of%20Proof-of-Work.pdf" target="_blank" rel="noopener noreferrer">{t("buttons.viewDocs")}</a>
                  </Button>
                </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <h2 className="text-2xl font-bold mb-6 text-center text-white">
                    {t("quickStart.title")}
                  </h2>
                  <div className="grid grid-cols-1 gap-4">
                    {workingSteps.map(step => (
                      <div key={step.step} className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <div className="w-6 h-6 rounded-full bg-orange-500 text-black font-bold text-sm grid place-items-center">{step.step}</div>
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{step.title}</h3>
                            <p className="text-neutral-400 text-sm">{step.description}</p>
                          </div>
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
          {/* What */}
          <section id="what" className="py-20 px-4">
            <div className="max-w-4xl mx-auto">
              <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                <h2 className="text-3xl font-bold mb-6 text-white">{t("whatSection.title")}</h2>
                <p className="text-neutral-300 text-lg leading-relaxed mb-6"><GlossaryLink slug="nipopows">{t("title")}</GlossaryLink> are cryptographic proofs that let you verify blockchain events without downloading the entire chain — ideal for mobile and cross-chain use via <GlossaryLink slug="light-clients" variant="subtle" hint="Wallet software that verifies blockchain state without downloading the full chain, enabled by NiPoPoWs on Ergo.">{t("benefits.1.title")}</GlossaryLink>.</p>
                <p className="text-neutral-300 text-lg leading-relaxed mb-4">Proof size and verification grow <strong>logarithmically</strong> with chain length via sampling of <strong>superblocks</strong> from headers.</p>
                <p className="text-neutral-300 text-lg leading-relaxed">{t("whatSection.comparison")}</p>
                <ul className="list-disc list-inside text-neutral-400 mt-4">
                  <li>{t("whatSection.notes.0")}</li>
                  <li>{t("whatSection.notes.1")}</li>
                </ul>
              </div>
            </div>
          </section>
        </div>

        <div>
          {/* Why it matters */}
          <section id="benefits" className="py-20 px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-4xl font-bold text-center mb-12 text-white">{t("benefitsSection.title")}</h2>
              <div className="grid md:grid-cols-2 gap-8">
                {benefits.map((benefit) => (
                  <div key={benefit.title} className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <div className="text-orange-400 w-6 h-6" aria-hidden="true">{benefit.icon}</div>
                      </div>
                      <h3 className="text-xl font-semibold text-white">{benefit.title}</h3>
                    </div>
                    <p className="text-neutral-300 leading-relaxed">{benefit.description}</p>
                  </div>
                ))}
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Shield className="w-6 h-6 text-orange-400" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">{t("benefitsSection.reorgResilience.title")}</h3>
                  </div>
                  <p className="text-neutral-300 leading-relaxed">{t("benefitsSection.reorgResilience.description")}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div>
          {/* Comparison */}
          <section id="comparison" className="py-20 px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-4xl font-bold text-center mb-12 text-white">{t("comparisonSection.title")}</h2>
              <p id="comparison-desc" className="text-neutral-300 text-center max-w-3xl mx-auto mb-6">{t("comparisonSection.description")}</p>
              <div className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 mb-12 overflow-hidden">
                <div tabIndex={0} className="overflow-x-auto">
                  <table aria-describedby="comparison-desc" className="w-full text-sm">
                    <caption className="sr-only">{t("comparisonSection.caption")}</caption>
                    <thead>
                      <tr className="border-b border-neutral-700">
                        <th className="text-left p-4 font-semibold text-orange-400">{t("comparisonSection.headers.aspect")}</th>
                        <th className="text-left p-4 font-semibold text-red-400">{t("comparisonSection.headers.traditional")}</th>
                        <th className="text-left p-4 font-semibold text-green-400">{t("comparisonSection.headers.nipopows")}</th>
                      </tr>
                    </thead>
                    <tbody className="text-neutral-300">
                      {comparisonData.map((row) => (
                        <tr key={row.aspect} className="border-b border-neutral-800 hover:bg-neutral-800/30">
                          <th scope="row" className="p-4 font-medium">{row.aspect}</th>
                          <td className="p-4">
                            <span className="text-red-400">{row.traditional}</span>
                          </td>
                          <td className="p-4">
                            <span className="text-green-400">{row.nipopows}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              {/* Color Legend */}
              <div className="mt-4 mb-6">
                <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-400 rounded-full"></div>
                    <span className="text-sm text-neutral-300">{t("comparisonSection.legend.aspects")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-400 rounded-full"></div>
                    <span className="text-sm text-neutral-300">{t("comparisonSection.legend.limitations")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-400 rounded-full"></div>
                    <span className="text-sm text-neutral-300">{t("comparisonSection.legend.advantages")}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div>
          {/* Real use cases */}
          <section id="use-cases" className="py-20 px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-4xl font-bold text-center mb-12 text-white">{t("useCasesSection.title")}</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {useCases.map((useCase) => {
                  const CardComponent = useCase.href ? (
                    useCase.external ? (
                      <a 
                        key={useCase.title}
                        href={`${useCase.href}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="group bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full hover:shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1 cursor-pointer block"
                      >
                        <div className="p-8">
                          <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-400 group-hover:bg-orange-500/30 group-hover:text-orange-300 transition-all duration-300">
                              <div className="w-6 h-6" aria-hidden="true">{useCase.icon}</div>
                            </div>
                            <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors duration-300">{useCase.title}</h3>
                          </div>
                          <p className="text-neutral-200 leading-relaxed group-hover:text-neutral-100 transition-colors duration-300">{useCase.description}</p>
                        </div>
                      </a>
                    ) : (
                      <Link 
                        key={useCase.title}
                        href={useCase.href}
                        className="group bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full hover:shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1 cursor-pointer block"
                      >
                        <div className="p-8">
                          <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-400 group-hover:bg-orange-500/30 group-hover:text-orange-300 transition-all duration-300">
                              <div className="w-6 h-6" aria-hidden="true">{useCase.icon}</div>
                            </div>
                            <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors duration-300">{useCase.title}</h3>
                          </div>
                          <p className="text-neutral-200 leading-relaxed group-hover:text-neutral-100 transition-colors duration-300">{useCase.description}</p>
                        </div>
                      </Link>
                    )
                  ) : (
                    <div 
                      key={useCase.title}
                      className="group bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full hover:shadow-lg hover:shadow-orange-500/10 hover:-translate-y-1"
                    >
                      <div className="p-8">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0 text-orange-400 group-hover:bg-orange-500/30 group-hover:text-orange-300 transition-all duration-300">
                            <div className="w-6 h-6" aria-hidden="true">{useCase.icon}</div>
                          </div>
                          <h3 className="text-xl font-bold text-white group-hover:text-orange-400 transition-colors duration-300">{useCase.title}</h3>
                        </div>
                        <p className="text-neutral-200 leading-relaxed group-hover:text-neutral-100 transition-colors duration-300">{useCase.description}</p>
                      </div>
                    </div>
                  );
                  
                  return CardComponent;
                })}
              </div>
              {/* Developer quick-start */}
              <div className="max-w-6xl mx-auto mt-8">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-6 backdrop-blur-sm hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <h3 className="text-xl font-bold text-white mb-3">{t("useCasesSection.devQuickStart.title")}</h3>
                  <pre tabIndex={0} className="text-sm text-neutral-200 overflow-x-auto bg-neutral-950/60 rounded p-4"><code className="language-ts">{`// TypeScript pseudo: verify NiPoPoW proof against best header
import { verifyProof } from "@ergo/nipopow"; // replace with actual lib

const proof = await fetch("/api/proof?txId=...").then(r => r.json());
const headers = await fetch("/api/headers?from=...").then(r => r.json());

const ok = verifyProof(proof, headers);
if (!ok) throw new Error("Invalid proof");
// continue: accept event / show confirmed state
`}</code></pre>
                  <div className="mt-3 text-sm text-neutral-400">{t("useCasesSection.devQuickStart.note")}</div>
                </div>
              </div>
            </div>
          </section>

        </div>

        <div>
          {/* FAQ */}
          <section className="py-20 px-4" id="faq">
            <div className="max-w-4xl mx-auto" aria-live="polite">
              <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">{t("faqSection.title")}</h2>
              <div className="space-y-4">
                <FaqList items={[...baseFaqs, ...extraFaqs]} />
              </div>
            </div>
          </section>
        </div>

      </BackgroundWrapper>
    </>
  )
}
