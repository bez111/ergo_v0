import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { Card,CardContent } from "@/components/ui/card"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { BookOpen,Users,ExternalLink,FileText,Shield,Database,Eye,GitBranch,ShieldCheck,Terminal } from "lucide-react"

export default function ResearchClient() {
  const t = useTranslations("learn.researchPage")
  const tUse = useTranslations("use")
  const tResearch = useTranslations("learn.research")

  const keyPapers = [
    {
      title: t("keyPapers.0.title"),
      description: t("keyPapers.0.description"),
      url: "/api/pdf/documents/Ergo- A Resilient Platform For Contractual Money.pdf",
      category: "Core Protocol",
      icon: FileText,
    },
    {
      title: t("keyPapers.1.title"),
      description: t("keyPapers.1.description"),
      url: "/api/pdf/documents/ErgoScript, a Cryptocurrency Scripting Language Supporting Noninteractive Zero-Knowledge Proofs.pdf",
      category: "Cryptography",
      icon: Shield,
    },
    {
      title: t("keyPapers.2.title"),
      description: t("keyPapers.2.description"),
      url: "/api/pdf/documents/Multi-Stage Contracts in the UTXO Model.pdf",
      category: "Architecture",
      icon: Database,
    },
    {
      title: t("keyPapers.3.title"),
      description: t("keyPapers.3.description"),
      url: "/api/pdf/documents/Advanced ErgoScript Tutorial.pdf",
      category: "Development",
      icon: Terminal,
    },
    {
      title: t("keyPapers.4.title"),
      description: t("keyPapers.4.description"),
      url: "/api/pdf/documents/Zerojoin- Combining Zerocoin and CoinJoin.pdf",
      category: "Privacy",
      icon: Eye,
    },
    {
      title: t("keyPapers.5.title"),
      description: t("keyPapers.5.description"),
      url: "/api/pdf/documents/Non-Interactive Proofs of Proof-of-Work.pdf",
      category: "Cryptography",
      icon: ShieldCheck,
    },
  ]

  const researchCategories = [
    {
      title: t("categories.coreProtocol"),
      icon: Shield,
      color: "text-orange-400",
      papers: [
        { title: t("keyPapers.0.title"), url: "/api/pdf/documents/Ergo- A Resilient Platform For Contractual Money.pdf" },
        { title: "The Ergo Platform Project Overview", url: "/api/pdf/documents/The Ergo Platform Project Overview.pdf" },
        { title: "Multi-Stage Contracts in the UTXO Model", url: "/api/pdf/documents/Multi-Stage Contracts in the UTXO Model.pdf" },
      ],
    },
    {
      title: t("categories.privacy"),
      icon: Eye,
      color: "text-orange-400",
      papers: [
        { title: "ErgoScript & Noninteractive Zero-Knowledge Proofs", url: "/api/pdf/documents/ErgoScript, a Cryptocurrency Scripting Language Supporting Noninteractive Zero-Knowledge Proofs.pdf" },
        { title: t("keyPapers.5.title"), url: "/api/pdf/documents/Non-Interactive Proofs of Proof-of-Work.pdf" },
        { title: "Zerojoin: Combining Zerocoin and CoinJoin", url: "/api/pdf/documents/Zerojoin- Combining Zerocoin and CoinJoin.pdf" },
        { title: "Succinct, Non-Interactive Share Proofs", url: "/api/pdf/documents/Succinct, Non-Interactive Share Proofs.pdf" },
      ],
    },
    {
      title: t("categories.economics"),
      icon: Database,
      color: "text-orange-400",
      papers: [
        { title: "Dexy: Algorithmic Stablecoin Design", url: "/api/pdf/documents/Dexy - A Stablecoin Based On Algorithmic Central Bank.pdf" },
        { title: "A Systematic Approach To Cryptocurrency Fees", url: "/api/pdf/documents/A Systematic Approach To Cryptocurrency Fees.pdf" },
        { title: "Crowdfunded Smart Contract Pools Research", url: "/api/pdf/documents/Ergo Hackathon- Crowdfunded Smart Contract Pools Research and Conceptualization.pdf" },
      ],
    },
    {
      title: t("categories.consensus"),
      icon: Terminal,
      color: "text-orange-400",
      papers: [
        { title: "Revisiting Difficulty Control for Blockchain Systems", url: "/api/pdf/documents/Revisiting Difficulty Control for Blockchain Systems.pdf" },
        { title: "Bypassing Non-Outsourceable Proof-of-Work Schemes", url: "/api/pdf/documents/Bypassing Non-Outsourceable Proof-of-Work Schemes Using Collateralized Smart Contracts.pdf" },
        { title: "Soft Power: Upgrading Chain Macroeconomic Policy", url: "/api/pdf/documents/Soft Power- Upgrading Chain Macroeconomic Policy Through Soft Forks.pdf" },
      ],
    },
    {
      title: t("categories.advanced"),
      icon: FileText,
      color: "text-orange-400",
      papers: [
        { title: "Self-Reproducing Coins as Universal Turing Machine", url: "/api/pdf/documents/Self-Reproducing Coins as Universal Turing Machine.pdf" },
        { title: "EDRAX: Stateless Transaction Validation", url: "/api/pdf/documents/EDRAX- A Cryptocurrency with Stateless Transaction Validation.pdf" },
        { title: "Multi-mode Cryptocurrency Systems", url: "/api/pdf/documents/Multi-mode Cryptocurrency Systems.pdf" },
        { title: "Know Your Assumptions", url: "/api/pdf/documents/Know Your Assumptions .pdf" },
      ],
    },
  ]

  const developerResources = [
    { title: t("developerResources.items.0.title"), url: "https://ergoplatform.org/docs/ErgoScript.pdf", icon: FileText },
    { title: "ErgoTree Specification", url: "https://ergoplatform.org/docs/ErgoTree.pdf", icon: FileText },
    { title: t("developerResources.items.2.title"), url: "https://github.com/ergoplatform/ergo", icon: GitBranch },
    { title: t("developerResources.items.3.title"), url: "https://github.com/ergoplatform/sigma-rust", icon: Shield },
    { title: t("developerResources.items.4.title"), url: "https://ergoplatform.org/en/blog/2021-05-12-ergomixer/", icon: Eye },
  ]

  return (
    <>

      <BackgroundWrapper>
        <div className="container mx-auto px-4 py-16">

        {/* Breadcrumbs (hidden visually, present for screen readers) */}
        <div className="sr-only">
          <Breadcrumbs
            items={[
              { name: "Learn", href: "/learn" },
              { name: t("schema.breadcrumbs.research"), href: "/learn/research" },
            ]}
          />
        </div>

        <div className="relative z-10 motion-reduce:animate-none">
          {/* Hero Section */}
          <section data-reveal className="pt-28 md:pt-32 pb-12 md:pb-16 px-4 motion-reduce:transform-none">
            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                  <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">{t("schema.breadcrumbs.research")}</h1>
                  <p className="text-xl md:text-2xl text-neutral-300 mb-8 max-w-2xl">
                    {tResearch("academic_groundwork_and_technical_papers")}
                  </p>
                  <p className="text-lg text-neutral-400 mb-8 max-w-2xl leading-relaxed">
                    {tResearch("curated_links_to_whitepapers_formal")}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl border border-orange-500/50 transition-all duration-300"><a href="#key-docs">
                        {t("keyDocuments")}
                      </a></Button>
                    <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl transition-all duration-300"><Link href="/start/community">
                        {t("buttons.community")}
                      </Link></Button>
                  </div>
                </div>
                <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                  <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                    <h2 className="text-2xl font-bold mb-6 text-center text-white">
                      {t("quickStart.title")}
                    </h2>
                    <div className="grid grid-cols-1 gap-4">
                      <a
                        href="https://ergoplatform.org/docs/whitepaper.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <FileText className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.readWhitepaper")}</h3>
                          </div>
                        </div>
                      </a>
                      
                      <a
                        href="#key-docs"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <BookOpen className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.exploreLibrary")}</h3>
                          </div>
                        </div>
                      </a>
                      
                      <Link
                        href="/start/community"
                        className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                            <Users className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white text-lg">{t("quickStart.joinCommunity")}</h3>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Key Documents */}
          <section id="key-docs" data-reveal className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                  <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">{t("keyDocuments")}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {keyPapers.map((paper) => (
                      <div key={paper.title}>
                        <Card className="bg-black/80 border-white/10 backdrop-blur-sm rounded-3xl h-full">
                          <CardContent className="p-6 h-full flex flex-col">
                            <div className="flex items-start gap-4 mb-4">
                              <paper.icon className="w-8 h-8 text-orange-400" />
                              <div>
                                <h3 className="text-xl font-bold text-white">{paper.title}</h3>
                                <span className="text-xs text-neutral-400">{paper.category}</span>
                              </div>
                            </div>
                            <p className="text-neutral-300 mb-6 flex-1">{paper.description}</p>
                            <Button asChild variant="outline" className="mt-auto border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl transition-all duration-300">
                              <a href={paper.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                                {t("readPaper")}
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            </Button>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

          {/* Research by Category */}
          <section data-reveal className="py-20 px-4">
                <div className="max-w-7xl mx-auto">
                  <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">{tResearch("research_by_category")}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {researchCategories.map((category) => (
                      <div key={category.title}>
                        <Card className="bg-black/80 border-white/10 backdrop-blur-sm rounded-3xl h-full">
                          <CardContent className="p-6">
                            <div className="flex items-center gap-3 mb-6">
                              <category.icon className={`w-5 h-5 ${category.color} flex-shrink-0`} />
                              <h3 className="text-lg font-bold text-white">{category.title}</h3>
                            </div>
                            <ul className="space-y-3">
                              {category.papers.map((paper) => (
                                <li key={paper.title}>
                                  <a
                                    href={paper.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group flex items-center justify-between text-sm text-neutral-400 hover:text-orange-400 transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
                                      <FileText className="w-4 h-4 text-neutral-600 flex-shrink-0" />
                                      <span className="flex-1 leading-snug">{paper.title}</span>
                                    </div>
                                    <ExternalLink className="w-4 h-4 text-neutral-600 opacity-50 group-hover:opacity-100 group-hover:text-orange-400 transition-all" />
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Developer Resources */}
              <section data-reveal className="py-20 px-4">
                <div className="max-w-4xl mx-auto">
                  <h2 className="text-4xl font-bold text-center mb-10 md:mb-12 text-white">{t("developerResources.title")}</h2>
                  
                  <Card className="bg-black/80 border-white/10 backdrop-blur-sm rounded-3xl hover:border-orange-400/40 transition-all duration-300">
                    <CardContent className="p-8">
                      <div className="space-y-4">
                        {developerResources.map((resource) => (
                          <div key={resource.title} className="flex items-center space-x-6 hover:translate-x-2 transition-transform">
                            <Card className="flex-1 bg-black/60 border-white/20 backdrop-blur-sm rounded-2xl hover:border-orange-400/40 transition-all duration-300">
                              <CardContent className="p-6">
                                <a
                                  href={resource.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center space-x-4 group"
                                >
                                  <span className="text-orange-400">{<resource.icon className="w-6 h-6" />}</span>
                                  <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-white group-hover:text-orange-400 transition-colors">{resource.title}</h3>
                                  </div>
                                  <ExternalLink className="w-5 h-5 text-neutral-400 group-hover:text-orange-400 transition-colors" />
                                </a>
                              </CardContent>
                            </Card>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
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
                  href="/start/community"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("next.community.title")}</h3>
                      <p className="text-orange-400 text-sm">{t("next.community.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("next.community.description")}
                  </p>
                </Link>
                
                <a 
                  href="https://github.com/ergoplatform"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 cursor-pointer block"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 shrink-0 bg-orange-500/20 rounded-xl flex items-center justify-center">
                      <GitBranch className="w-6 h-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">{t("next.github.title")}</h3>
                      <p className="text-orange-400 text-sm">{t("next.github.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-neutral-300">
                    {t("next.github.description")}
                  </p>
                </a>
              </div>
            </div>
          </section>

          {/* Email Capture */}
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