"use client"

import React,{ useState } from "react"
import { Dialog,DialogContent,DialogDescription,DialogTitle } from "@/components/ui/dialog"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Card,CardContent,CardHeader,CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs,TabsContent,TabsList,TabsTrigger } from "@/components/ui/tabs"
import {
Code,
Shield,
Cpu,
Database,
Network,
Lock,
Zap,
Layers,
GitBranch,
Coins,Info,
ArrowRight,
Sparkles,
Box,
FileText,
Users,
CheckCircle,
AlertCircle,
BookOpen,
Lightbulb,
Target,
TrendingUp
} from "lucide-react"
import { Link } from "@/i18n/navigation"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { FaqList } from "@/components/faq-list"

interface TechnologyNode {
  id: string
  name: string
  description: string
  category: "core" | "consensus" | "features" | "infrastructure"
  position: { x: number; y: number }
  icon: React.ElementType
  color: string
  connections: string[]
  details?: string[]
  specifications?: string[]
  useCases?: string[]
}

// FAQ Section Component
function FAQSection({ title, items }: { title: string; items: { question: string; answer: string }[] }) {
  return (
    <section aria-labelledby="faq-heading" data-reveal className="max-w-5xl mx-auto py-16 px-4">
      
      <h2 id="faq-heading" className="text-4xl font-bold text-center mb-8 text-white">
        {title}
      </h2>
      <div className="space-y-4">
        <FaqList items={items} />
      </div>
    </section>
  )
}

export default function TechnologyMapClient() {
  const t = useTranslations("technology.map")

  const technologies: TechnologyNode[] = [
    {
      id: "eutxo",
      name: t("nodes.eutxo.name"),
      description: t("nodes.eutxo.description"),
      category: "core",
      position: { x: 20, y: 20 },
      icon: Box,
      color: "from-orange-500/20 to-orange-600/20",
      connections: ["ergoscript", "native-tokens", "storage-rent"],
      details: [
        t("nodes.eutxo.details.0"),
        t("nodes.eutxo.details.1"),
        t("nodes.eutxo.details.2"),
        t("nodes.eutxo.details.3")
      ],
      specifications: [
        t("nodes.eutxo.specifications.0"),
        t("nodes.eutxo.specifications.1"),
        t("nodes.eutxo.specifications.2")
      ],
      useCases: [
        t("nodes.eutxo.useCases.0"),
        t("nodes.eutxo.useCases.1"),
        t("nodes.eutxo.useCases.2")
      ]
    },
    {
      id: "ergoscript",
      name: t("nodes.ergoscript.name"),
      description: t("nodes.ergoscript.description"),
      category: "core",
      position: { x: 50, y: 30 },
      icon: Code,
      color: "from-orange-500/20 to-orange-600/20",
      connections: ["sigma-protocols", "eutxo", "ergotree"],
      details: [
        t("nodes.ergoscript.details.0"),
        t("nodes.ergoscript.details.1"),
        t("nodes.ergoscript.details.2"),
        t("nodes.ergoscript.details.3")
      ],
      specifications: [
        t("nodes.ergoscript.specifications.0"),
        t("nodes.ergoscript.specifications.1"),
        t("nodes.ergoscript.specifications.2")
      ],
      useCases: [
        t("nodes.ergoscript.useCases.0"),
        t("nodes.ergoscript.useCases.1"),
        t("nodes.ergoscript.useCases.2")
      ]
    },
    {
      id: "ergotree",
      name: t("nodes.ergotree.name"),
      description: t("nodes.ergotree.description"),
      category: "core", 
      position: { x: 50, y: 50 },
      icon: FileText,
      color: "from-orange-500/20 to-orange-600/20",
      connections: ["ergoscript", "eutxo"],
      details: [
        t("nodes.ergotree.details.0"),
        t("nodes.ergotree.details.1"),
        t("nodes.ergotree.details.2"),
        t("nodes.ergotree.details.3")
      ]
    },
    {
      id: "sigma-protocols",
      name: t("nodes.sigma-protocols.name"),
      description: t("nodes.sigma-protocols.description"),
      category: "features",
      position: { x: 80, y: 20 },
      icon: Lock,
      color: "from-green-500/20 to-green-600/20",
      connections: ["ergoscript", "privacy", "multisig"],
      details: [
        t("nodes.sigma-protocols.details.0"),
        t("nodes.sigma-protocols.details.1"),
        t("nodes.sigma-protocols.details.2"),
        t("nodes.sigma-protocols.details.3")
      ],
      specifications: [
        t("nodes.sigma-protocols.specifications.0"),
        t("nodes.sigma-protocols.specifications.1"),
        t("nodes.sigma-protocols.specifications.2")
      ],
      useCases: [
        t("nodes.sigma-protocols.useCases.0"),
        t("nodes.sigma-protocols.useCases.1"),
        t("nodes.sigma-protocols.useCases.2")
      ]
    },
    {
      id: "autolykos",
      name: t("nodes.autolykos.name"),
      description: t("nodes.autolykos.description"),
      category: "consensus",
      position: { x: 20, y: 70 },
      icon: Shield,
      color: "from-blue-500/20 to-blue-600/20",
      connections: ["mining", "difficulty", "security"],
      details: [
        t("nodes.autolykos.details.0"),
        t("nodes.autolykos.details.1"),
        t("nodes.autolykos.details.2"),
        t("nodes.autolykos.details.3")
      ],
      specifications: [
        t("nodes.autolykos.specifications.0"),
        t("nodes.autolykos.specifications.1"),
        t("nodes.autolykos.specifications.2")
      ]
    },
    {
      id: "nipopows",
      name: t("nodes.nipopows.name"),
      description: t("nodes.nipopows.description"),
      category: "infrastructure",
      position: { x: 80, y: 70 },
      icon: Zap,
      color: "from-purple-500/20 to-purple-600/20",
      connections: ["light-clients", "autolykos", "verification"],
      details: [
        t("nodes.nipopows.details.0"),
        t("nodes.nipopows.details.1"),
        t("nodes.nipopows.details.2"),
        t("nodes.nipopows.details.3")
      ],
      specifications: [
        t("nodes.nipopows.specifications.0"),
        t("nodes.nipopows.specifications.1"),
        t("nodes.nipopows.specifications.2")
      ],
      useCases: [
        t("nodes.nipopows.useCases.0"),
        t("nodes.nipopows.useCases.1"),
        t("nodes.nipopows.useCases.2")
      ]
    },
    {
      id: "storage-rent",
      name: t("nodes.storage-rent.name"),
      description: t("nodes.storage-rent.description"),
      category: "features",
      position: { x: 50, y: 80 },
      icon: Database,
      color: "from-green-500/20 to-green-600/20",
      connections: ["eutxo", "economics", "miners"],
      details: [
        t("nodes.storage-rent.details.0"),
        t("nodes.storage-rent.details.1"),
        t("nodes.storage-rent.details.2"),
        t("nodes.storage-rent.details.3")
      ],
      specifications: [
        t("nodes.storage-rent.specifications.0"),
        t("nodes.storage-rent.specifications.1"),
        t("nodes.storage-rent.specifications.2")
      ]
    },
    {
      id: "native-tokens",
      name: t("nodes.native-tokens.name"),
      description: t("nodes.native-tokens.description"),
      category: "features",
      position: { x: 20, y: 50 },
      icon: Coins,
      color: "from-green-500/20 to-green-600/20",
      connections: ["eutxo", "nfts", "defi"],
      details: [
        t("nodes.native-tokens.details.0"),
        t("nodes.native-tokens.details.1"),
        t("nodes.native-tokens.details.2"),
        t("nodes.native-tokens.details.3")
      ],
      useCases: [
        t("nodes.native-tokens.useCases.0"),
        t("nodes.native-tokens.useCases.1"),
        t("nodes.native-tokens.useCases.2")
      ]
    }
  ]

  const transactionSteps = [
    {
      id: "creation",
      title: t("transactionLifecycle.steps.creation.title"),
      description: t("transactionLifecycle.steps.creation.description"),
      icon: FileText,
      color: "text-orange-400"
    },
    {
      id: "validation", 
      title: t("transactionLifecycle.steps.validation.title"),
      description: t("transactionLifecycle.steps.validation.description"),
      icon: CheckCircle,
      color: "text-green-400"
    },
    {
      id: "mining",
      title: t("transactionLifecycle.steps.mining.title"), 
      description: t("transactionLifecycle.steps.mining.description"),
      icon: Cpu,
      color: "text-blue-400"
    },
    {
      id: "finalization",
      title: t("transactionLifecycle.steps.finalization.title"),
      description: t("transactionLifecycle.steps.finalization.description"),
      icon: Lock,
      color: "text-purple-400"
    },
    {
      id: "proof",
      title: t("transactionLifecycle.steps.proof.title"),
      description: t("transactionLifecycle.steps.proof.description"),
      icon: Zap,
      color: "text-yellow-400"
    }
  ]

  const dappPatterns = [
    {
      id: "dex",
      title: t("dappPatterns.dex.title"),
      description: t("dappPatterns.dex.description"),
      steps: [
        t("dappPatterns.dex.steps.0"),
        t("dappPatterns.dex.steps.1"), 
        t("dappPatterns.dex.steps.2"),
        t("dappPatterns.dex.steps.3")
      ],
      diagram: `
      graph LR
        A[Order Box A] --> M[Matcher]
        B[Order Box B] --> M
        M --> C[Swap Execution]
        C --> D[New Box A]
        C --> E[New Box B]
      `
    },
    {
      id: "oracle",
      title: t("dappPatterns.oracle.title"),
      description: t("dappPatterns.oracle.description"),
      steps: [
        t("dappPatterns.oracle.steps.0"),
        t("dappPatterns.oracle.steps.1"),
        t("dappPatterns.oracle.steps.2"),
        t("dappPatterns.oracle.steps.3")
      ],
      diagram: `
      graph TD
        O1[Oracle 1] --> P[Pool Contract]
        O2[Oracle 2] --> P
        O3[Oracle 3] --> P
        P --> V[Verified Data Box]
        V --> D[dApp Consumption]
      `
    },
    {
      id: "dao",
      title: t("dappPatterns.dao.title"), 
      description: t("dappPatterns.dao.description"),
      steps: [
        t("dappPatterns.dao.steps.0"),
        t("dappPatterns.dao.steps.1"),
        t("dappPatterns.dao.steps.2"),
        t("dappPatterns.dao.steps.3")
      ],
      diagram: `
      graph TB
        P[Proposal Box] --> V[Voting Period]
        V --> Q{Quorum Met?}
        Q -->|Yes| E[Execute]
        Q -->|No| T[Timeout]
        E --> R[Result Box]
        T --> R
      `
    }
  ]

  const faqItems = [
    {
      question: t("faq.items.0.question"),
      answer: t("faq.items.0.answer")
    },
    {
      question: t("faq.items.1.question"),
      answer: t("faq.items.1.answer")
    },
    {
      question: t("faq.items.2.question"),
      answer: t("faq.items.2.answer")
    },
    {
      question: t("faq.items.3.question"),
      answer: t("faq.items.3.answer")
    },
    {
      question: t("faq.items.4.question"),
      answer: t("faq.items.4.answer")
    },
    {
      question: t("faq.items.5.question"),
      answer: t("faq.items.5.answer")
    },
    {
      question: t("faq.items.6.question"),
      answer: t("faq.items.6.answer")
    },
    {
      question: t("faq.items.7.question"),
      answer: t("faq.items.7.answer")
    }
  ]

  const glossaryTerms = [
    { term: "eUTXO", definition: t("glossary.terms.eutxo") },
    { term: "Box", definition: t("glossary.terms.box") },
    { term: "ErgoScript", definition: t("glossary.terms.ergoscript") },
    { term: "ErgoTree", definition: t("glossary.terms.ergotree") },
    { term: "Sigma Protocol", definition: t("glossary.terms.sigmaProtocol") },
    { term: "Autolykos", definition: t("glossary.terms.autolykos") },
    { term: "NIPoPoW", definition: t("glossary.terms.nipopow") },
    { term: t("nodes.storage-rent.name"), definition: t("glossary.terms.storageRent") },
    { term: "Native Token", definition: t("glossary.terms.nativeToken") },
    { term: "Light Client", definition: t("glossary.terms.lightClient") }
  ]
  const [activeCategory, setActiveCategory] = useState<string>("all")
  const [selectedNode, setSelectedNode] = useState<TechnologyNode | null>(null)
  const [activeTab, setActiveTab] = useState("overview")

  const categories = [
    { id: "all", name: t("categories.all"), icon: Sparkles },
    { id: "core", name: t("categories.core"), icon: Code },
    { id: "consensus", name: t("categories.consensus"), icon: Shield },
    { id: "features", name: t("categories.features"), icon: Coins },
    { id: "infrastructure", name: t("categories.infrastructure"), icon: Network }
  ]
  const connectionName = (id: string) => technologies.find((tech) => tech.id === id)?.name ?? id.replaceAll("-", " ")
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name ?? id

  const filteredTechnologies = activeCategory === "all" 
    ? technologies 
    : technologies.filter(tech => tech.category === activeCategory)

  return (
    <BackgroundWrapper>
      <div className="container mx-auto px-4 py-16">
        <div className="relative z-10 pb-24">
        {/* Hero Section */}
        <section className="pt-28 pb-10 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">{t("title")}</h1>
                <p className="text-lg md:text-xl text-neutral-300 mb-8 max-w-2xl">{t("subtitle")}</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl border border-orange-500/50">
                    <Link href="/technology">{t("ui.actions.exploreAllTechnology")}</Link>
                  </Button>
                  <Button asChild variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 px-6 py-3 rounded-xl">
                    <Link href="/docs">{t("ui.actions.developerDocs")}</Link>
                  </Button>
                </div>
              </div>
              <div className="relative z-10 transition-transform duration-200 hover:scale-[1.02]">
                <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                  <h3 className="text-2xl font-bold mb-6 text-center text-white">{t("ui.sections.coreTechnologies")}</h3>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                          <Box className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white text-lg">{t("nodes.eutxo.name")}</h4>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 flex items-center justify-center rounded-md bg-orange-500/20 border border-orange-500/30 text-orange-400 flex-shrink-0">
                          <Code className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white text-lg">{t("nodes.ergoscript.name")}</h4>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 flex items-center justify-center rounded-md bg-blue-500/20 border border-blue-500/30 text-blue-400 flex-shrink-0">
                          <Shield className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white text-lg">Autolykos PoW</h4>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 flex items-center justify-center rounded-md bg-green-500/20 border border-green-500/30 text-green-400 flex-shrink-0">
                          <Lock className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-white text-lg">{t("nodes.sigma-protocols.name")}</h4>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Technology Map */}
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12">Interactive Technology Map</h2>
            
            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <Button
                    key={category.id}
                    variant={activeCategory === category.id ? "default" : "outline"}
                    onClick={() => setActiveCategory(category.id)}
                    className={`${
                      activeCategory === category.id
                        ? "bg-orange-500 hover:bg-orange-600 text-black"
                        : "border-neutral-700 text-neutral-300 hover:bg-orange-500/10"
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {category.name}
                  </Button>
                )
              })}
            </div>

            {/* Technology Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {filteredTechnologies.map((tech) => {
                const Icon = tech.icon
                return (
                  <Card
                    key={tech.id}
                    className="relative h-full border-white/10 bg-black/80 backdrop-blur-sm transition-colors hover:border-orange-400/40"
                  >
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-3xl bg-gradient-to-r ${tech.color}`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-white">
                            {/* The ::after layer makes the whole card clickable. */}
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              onClick={() => setSelectedNode(tech)}
                              className="text-left after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"
                            >
                              {tech.name}
                            </button>
                          </CardTitle>
                          <Badge variant="outline" className="mt-1">
                            {categoryName(tech.category)}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-neutral-300 mb-4">{tech.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {tech.connections.slice(0, 3).map((connection) => (
                          <Badge key={connection} variant="secondary" className="text-xs">
                            {connectionName(connection)}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Legend */}
            <Card className="bg-black/80 border-white/10 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  <Info className="w-5 h-5 text-orange-400" />
                  {t("legend.title")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-gradient-to-r from-orange-500/20 to-orange-600/20" />
                    <span className="text-neutral-400">{t("legend.core")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-gradient-to-r from-blue-500/20 to-blue-600/20" />
                    <span className="text-neutral-400">{t("legend.consensus")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-gradient-to-r from-green-500/20 to-green-600/20" />
                    <span className="text-neutral-400">{t("legend.features")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded bg-gradient-to-r from-purple-500/20 to-purple-600/20" />
                    <span className="text-neutral-400">{t("legend.infrastructure")}</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <svg width="40" height="2">
                      <line x1="0" y1="1" x2="40" y2="1" stroke="#f97316" strokeWidth="2" />
                    </svg>
                    <span className="text-neutral-400">{t("legend.directConnection")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg width="40" height="2">
                      <line x1="0" y1="1" x2="40" y2="1" stroke="#525252" strokeWidth="1" strokeDasharray="5,5" />
                    </svg>
                    <span className="text-neutral-400">{t("legend.relation")}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Transaction Lifecycle */}
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12">{t("transactionLifecycle.title")}</h2>
            <div className="grid md:grid-cols-5 gap-6">
              {transactionSteps.map((step, index) => {
                const Icon = step.icon
                return (
                  <div key={step.id} className="text-center">
                    <div className="relative mb-4">
                      <div className="w-16 h-16 mx-auto bg-black/80 border-2 border-white/20 rounded-full flex items-center justify-center">
                        <Icon className={`w-8 h-8 ${step.color}`} />
                      </div>
                      {index < transactionSteps.length - 1 && (
                        <ArrowRight className="absolute top-1/2 -right-8 transform -translate-y-1/2 w-6 h-6 text-neutral-600 hidden md:block" />
                      )}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-neutral-400">{step.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* dApp Patterns */}
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12">{t("dappPatterns.title")}</h2>
            <div className="grid lg:grid-cols-3 gap-8">
              {dappPatterns.map((pattern) => (
                <Card key={pattern.id} className="bg-black/80 border-white/10 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-white">{pattern.title}</CardTitle>
                    <p className="text-neutral-400">{pattern.description}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {pattern.steps.map((step, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs font-semibold text-orange-400">{index + 1}</span>
                          </div>
                          <span className="text-sm text-neutral-300">{step}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Strengths & Trade-offs */}
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12">{t("strengths.title")}</h2>
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="bg-black/80 border-green-700/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-green-400 flex items-center gap-2">
                    <CheckCircle className="w-6 h-6" />
                    {t("strengths.advantages.title")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Target className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.advantages.predictable.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.advantages.predictable.description")}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.advantages.verifiable.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.advantages.verifiable.description")}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.advantages.parallel.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.advantages.parallel.description")}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-green-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.advantages.cryptography.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.advantages.cryptography.description")}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-black/80 border-orange-700/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-orange-400 flex items-center gap-2">
                    <AlertCircle className="w-6 h-6" />
                    {t("strengths.tradeoffs.title")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-orange-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.tradeoffs.learning.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.tradeoffs.learning.description")}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Layers className="w-5 h-5 text-orange-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.tradeoffs.ux.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.tradeoffs.ux.description")}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Database className="w-5 h-5 text-orange-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.tradeoffs.storage.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.tradeoffs.storage.description")}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-orange-400 mt-1" />
                    <div>
                      <div className="font-semibold">{t("strengths.tradeoffs.ecosystem.title")}</div>
                      <div className="text-sm text-neutral-400">{t("strengths.tradeoffs.ecosystem.description")}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <FAQSection title={t("faq.title")} items={faqItems} />

        {/* Glossary */}
        <section className="py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-center mb-12">{t("glossary.title")}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {glossaryTerms.map((item, index) => (
                <div key={index} className="p-4 bg-black/60 border border-white/20 rounded-3xl">
                  <div className="font-semibold text-orange-400 mb-1">{item.term}</div>
                  <div className="text-sm text-neutral-300">{item.definition}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Further Reading */}
        <section className="py-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-8">{t("furtherReading.title")}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link href="/technology/ergoscript" className="block">
                <Card className="h-full bg-black/80 border-white/10 hover:border-orange-400/40 transition-colors">
                  <CardContent className="p-6 text-center">
                    <Code className="w-8 h-8 text-orange-400 mx-auto mb-3" />
                    <div className="font-semibold mb-2">{t("furtherReading.ergoscript")}</div>
                    <div className="text-sm text-neutral-400">{t("furtherReading.descriptions.ergoscript")}</div>
                  </CardContent>
                </Card>
              </Link>
              
              <Link href="/technology/eutxo-model" className="block">
                <Card className="h-full bg-black/80 border-white/10 hover:border-orange-400/40 transition-colors">
                  <CardContent className="p-6 text-center">
                    <Box className="w-8 h-8 text-orange-400 mx-auto mb-3" />
                    <div className="font-semibold mb-2">{t("furtherReading.eutxo")}</div>
                    <div className="text-sm text-neutral-400">{t("furtherReading.descriptions.eutxo")}</div>
                  </CardContent>
                </Card>
              </Link>

              <a href="https://docs.ergoplatform.com" target="_blank" rel="noopener noreferrer" className="block">
                <Card className="h-full bg-black/80 border-white/10 hover:border-orange-400/40 transition-colors">
                  <CardContent className="p-6 text-center">
                    <BookOpen className="w-8 h-8 text-orange-400 mx-auto mb-3" />
                    <div className="font-semibold mb-2">Documentation</div>
                    <div className="text-sm text-neutral-400">{t("furtherReading.descriptions.documentation")}</div>
                  </CardContent>
                </Card>
              </a>

              <a href="https://github.com/ergoplatform" target="_blank" rel="noopener noreferrer" className="block">
                <Card className="h-full bg-black/80 border-white/10 hover:border-orange-400/40 transition-colors">
                  <CardContent className="p-6 text-center">
                    <GitBranch className="w-8 h-8 text-orange-400 mx-auto mb-3" />
                    <div className="font-semibold mb-2">{t("furtherReading.sourceCode")}</div>
                    <div className="text-sm text-neutral-400">{t("furtherReading.descriptions.sourceCode")}</div>
                  </CardContent>
                </Card>
              </a>
            </div>
          </div>
        </section>
      </div>

      {/* Technology Detail Modal */}
      <Dialog open={selectedNode !== null} onOpenChange={(open) => { if (!open) setSelectedNode(null) }}>
        {selectedNode && (
          <DialogContent className="max-h-[80vh] max-w-2xl overflow-y-auto border-white/20 bg-black/90">
            <div className="flex items-center gap-3 pr-8">
              <div className={`p-3 rounded-3xl bg-gradient-to-r ${selectedNode.color}`}>
                <selectedNode.icon className="w-6 h-6 text-white" aria-hidden="true" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-white">{selectedNode.name}</DialogTitle>
                <Badge variant="outline" className="mt-1">
                  {categoryName(selectedNode.category)}
                </Badge>
              </div>
            </div>

            <DialogDescription className="text-lg text-neutral-300">{selectedNode.description}</DialogDescription>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full bg-black/60">
                <TabsTrigger value="overview">{t("ui.modal.tabs.overview")}</TabsTrigger>
                <TabsTrigger value="technical">{t("ui.modal.tabs.technical")}</TabsTrigger>
                <TabsTrigger value="usage">{t("ui.modal.tabs.usage")}</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                {selectedNode.details && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-white mb-3">{t("ui.modal.headings.keyFeatures")}</h4>
                    {selectedNode.details.map((detail, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                        <span className="text-neutral-300">{detail}</span>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="technical" className="mt-6">
                {selectedNode.specifications && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-white mb-3">{t("ui.modal.headings.specifications")}</h4>
                    {selectedNode.specifications.map((spec, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <FileText className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                        <span className="text-neutral-300">{spec}</span>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="usage" className="mt-6">
                {selectedNode.useCases && (
                  <div className="space-y-3">
                    <h4 className="font-semibold text-white mb-3">{t("ui.modal.headings.useCases")}</h4>
                    {selectedNode.useCases.map((useCase, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <Lightbulb className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                        <span className="text-neutral-300">{useCase}</span>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>

            {selectedNode.connections.length > 0 && (
              <div className="mt-6 pt-6 border-t border-neutral-700">
                <h4 className="font-semibold text-white mb-3">{t("ui.modal.headings.connectedTechnologies")}</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedNode.connections.map((connection) => (
                    <Badge key={connection} variant="secondary" className="text-xs">
                      {connectionName(connection)}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </DialogContent>
        )}
      </Dialog>

      {/* Email Capture Form */}
      <FinalCTASimple 
        title={t("ui.emailCapture.title")}
        description={t("ui.emailCapture.description")}
        className=""
      />
      
      </div>
    </BackgroundWrapper>
  )
}
