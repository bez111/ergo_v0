"use client"

 

import React,{ useEffect,useMemo,useState } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card,CardContent } from "@/components/ui/card"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import {
Search,
CheckCircle,
Clock,
AlertCircle,
ExternalLink,
ChevronLeft,
ChevronRight,
ArrowRightLeft,
DollarSign,
GitBranch,
Shuffle,
Gavel,
Wallet,
Banknote,
Building2,
Eye,
Rocket,
Store,
Gem,
HardDrive,
Shield,
BarChart3,
Gamepad2,
Coins,
Globe,
Megaphone,
Package,
Flower,
RefreshCw,
Bot,
Code,
Wrench,
Microscope,
Database,
CreditCard,
Home,
Layers,
Activity,
ArrowRight,
} from "lucide-react"
import {
projects as rawProjects,
featuredProjects as rawFeatured,
categoryOrder,
statusOrder,
sortProjectsForListing,
ECOSYSTEM_LAST_VERIFIED,
type EcosystemProject,
} from "./_data"

type ProjectStatus = EcosystemProject["status"]

const projectIcons: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  "Spectrum Finance": ArrowRightLeft,
  "SigmaUSD": DollarSign,
  "Rosen Bridge": GitBranch,
  "ErgoMixer": Shuffle,
  "Ergo Auction House": Gavel,
  "Nautilus Wallet": Wallet,
  "DuckPools": Banknote,
  "Paideia": Building2,
  "Oracle Pools": Eye,
  "Ergo Explorer": Activity,
  "ErgoPad": Rocket,
  "SkyHarbor": Store,
  "Mew Finance": Gem,
  "SatErgo": HardDrive,
  "SAFEW": Shield,
  "ErgoWatch": BarChart3,
  "CyberPixels": Gamepad2,
  "SigmaFi": Coins,
  "ErgoRaffle": Globe,
  "Minotaur Wallet": Wallet,
  "GuapSwap": Megaphone,
  "DexyGold": Package,
  "SigmaO": Flower,
  "Blitz TCG": RefreshCw,
  "Sigmaverse": Bot,
  "ErgOne": Code,
  "Hodlbox": Wrench,
  "Lilium": Microscope,
  "TokenJay": Database,
  "Single Tx Swap": CreditCard,
  "Crux Finance": Home,
  "Fleet SDK": Code,
  "AppKit": Wrench,
  "SigmaRust": Database,
  "Gluon": Microscope,
  "ChainCash": CreditCard,
  "SigRSV": DollarSign,
  "EXLE": Home,
}

const statusConfig: Record<ProjectStatus, { icon: React.ReactNode; color: string; /** key in ecosystem.projectPage.status */ label: string }> = {
  OPERATIONAL: {
    icon: <CheckCircle className="w-4 h-4 text-green-400" aria-hidden="true" focusable="false" />,
    color: "text-green-400",
    label: "operational",
  },
  TESTING: {
    icon: <Clock className="w-4 h-4 text-yellow-400" aria-hidden="true" focusable="false" />,
    color: "text-yellow-400",
    label: "testing",
  },
  PROTOTYPE: {
    icon: <AlertCircle className="w-4 h-4 text-orange-400" aria-hidden="true" focusable="false" />,
    color: "text-orange-400",
    label: "prototype",
  },
  NOT_OPERATING: {
    icon: <AlertCircle className="w-4 h-4 text-red-400" aria-hidden="true" focusable="false" />,
    color: "text-red-400",
    label: "notOperating",
  },
  SUNSET: {
    icon: <AlertCircle className="w-4 h-4 text-red-400" aria-hidden="true" focusable="false" />,
    color: "text-red-400",
    label: "sunset",
  },
}

export default function EcosystemClient() {
  const common = useTranslations("common")
  const t = useTranslations("ecosystem")
  const tProj = useTranslations("ecosystemProjects")
  const tEcosystemClient = useTranslations("ecosystemClient")
  const tStatus = useTranslations("ecosystem.projectPage.status")
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("ALL")
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | ProjectStatus>("ALL")
  const [currentFeaturedIndex, setCurrentFeaturedIndex] = useState(0)
  const [isAutoPlay, setIsAutoPlay] = useState(true)

  const projects = useMemo(() => sortProjectsForListing(rawProjects), [])
  const featuredProjects = rawFeatured

  // Auto-play carousel
  useEffect(() => {
    if (!isAutoPlay) return

    const interval = setInterval(() => {
      setCurrentFeaturedIndex((p) => {
        const maxIndex = Math.max(0, featuredProjects.length - 3);
        return p >= maxIndex ? 0 : p + 1;
      })
    }, 4000) // Change slide every 4 seconds

    return () => clearInterval(interval)
  }, [isAutoPlay, featuredProjects.length])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchTerm(searchTerm), 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const filteredProjects = useMemo(() => {
    return projects.filter(
      (project) =>
        project.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) &&
        (selectedCategory === "ALL" || project.category === selectedCategory) &&
        (selectedStatus === "ALL" || project.status === selectedStatus),
    )
  }, [debouncedSearchTerm, selectedCategory, selectedStatus, projects])

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden" style={{ overflowAnchor: "none" }}>
      {/* Hidden Breadcrumbs for SEO */}
      <Breadcrumbs items={[{ name: t("title"), href: "/ecosystem" }]} variant="hidden" />

      <BackgroundWrapper>
        <div className="pt-20">
          {/* SEO Header - visually hidden */}
          <header className="sr-only">
            <h1>{t("title")}</h1>
            <p>{t("subtitle")}</p>
          </header>

          {/* Keeps expectations honest: many projects below work but are not deeply liquid. */}
          <section className="max-w-7xl mx-auto px-4 pt-8">
            <div className="rounded-xl border border-yellow-500/25 bg-yellow-500/5 px-4 py-3 text-sm text-yellow-100/90 leading-snug flex items-start gap-2">
              <span aria-hidden="true">⚠</span>
              <span>
                <strong>{tEcosystemClient("liquidityNotice.title")}</strong>{" "}
                {tEcosystemClient("liquidityNotice.text")}
              </span>
            </div>
          </section>

          {/* Featured */}
          <section className="max-w-7xl mx-auto px-4 py-12">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-bold text-white">{t("featuredProjects.title")}</h2>
              </div>
              <div className="flex items-center gap-4">
                {/* Navigation buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={common("previous")}
                    onClick={() => {
                      setIsAutoPlay(false) // Pause autoplay when manually navigating
                      setCurrentFeaturedIndex((p) => {
                        const maxIndex = Math.max(0, featuredProjects.length - 3);
                        return p === 0 ? maxIndex : p - 1;
                      })
                    }}
                    className="border-neutral-700 text-neutral-200 hover:bg-neutral-900/60 hover:border-orange-500/50 hover:text-orange-400 transition-all duration-200"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" focusable="false" />
                  </Button>

                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={common("next")}
                    onClick={() => {
                      setIsAutoPlay(false) // Pause autoplay when manually navigating
                      setCurrentFeaturedIndex((p) => {
                        const maxIndex = Math.max(0, featuredProjects.length - 3);
                        return p >= maxIndex ? 0 : p + 1;
                      })
                    }}
                    className="border-neutral-700 text-neutral-200 hover:bg-neutral-900/60 hover:border-orange-500/50 hover:text-orange-400 transition-all duration-200"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" focusable="false" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProjects.slice(currentFeaturedIndex, currentFeaturedIndex + 3).map((project) => (
                <div key={project.id}>
                  <Card className="bg-black/80 border border-white/10 rounded-3xl hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300 h-full flex flex-col backdrop-blur-sm">
                    <CardContent className="p-6 flex-1 flex flex-col">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-xl bg-orange-500/20 border border-orange-500/30">
                            {(() => {
                              const IconComponent = projectIcons[project.name] || Activity
                              return <IconComponent className="w-6 h-6 text-orange-400" aria-hidden="true" focusable="false" />
                            })()}
                          </div>
                          <div>
                            <h2 className="text-xl font-bold text-white">{project.name}</h2>
                            <Badge variant="secondary" className="mt-1 bg-neutral-800 text-neutral-300 border-neutral-700">{project.category}</Badge>
                          </div>
                        </div>
                        <div className={`flex items-center gap-2 ${statusConfig[project.status]?.color}`}>
                          {statusConfig[project.status]?.icon}
                        </div>
                      </div>
                      <p className="text-neutral-400 mb-3 flex-1">{(tProj.raw(project.slug) as Record<string, string>)?.description ?? project.description}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-400 font-mono mb-4">
                        <span>{tEcosystemClient("lastChecked", { date: project.lastVerified ?? ECOSYSTEM_LAST_VERIFIED })}</span>
                        {project.verificationStatus === "site-down" && (
                          <span
                            className="px-1.5 py-0.5 rounded border border-red-500/40 bg-red-500/10 text-red-300 normal-case"
                            >
                            {tEcosystemClient("check.down")}
                          </span>
                        )}
                        {project.verificationStatus === "404" && (
                          <span className="px-1.5 py-0.5 rounded border border-red-500/40 bg-red-500/10 text-red-300 normal-case">
                            {tEcosystemClient("check.gone")}
                          </span>
                        )}
                        {project.verificationStatus === "js-only" && (
                          <span className="px-1.5 py-0.5 rounded border border-yellow-500/40 bg-yellow-500/10 text-yellow-300 normal-case">
                            {tEcosystemClient("check.script")}
                          </span>
                        )}
                        {project.verificationStatus === "sunset-notice" && (
                          <span className="px-1.5 py-0.5 rounded border border-red-500/40 bg-red-500/10 text-red-300 normal-case">
                            {tEcosystemClient("check.sunset")}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-2 mt-auto">
                        <Button asChild className="w-full bg-orange-500 hover:bg-orange-400 text-black">
                          <Link href={`/ecosystem/${project.slug}`} className="flex items-center gap-2">
                            <span>{tEcosystemClient("learnMore")}<span className="sr-only">: {project.name}</span></span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" focusable="false" />
                          </Link>
                        </Button>
                        {project.url !== "#" && (
                          <Button asChild variant="outline" className="w-full border-white/30 text-white hover:bg-white/10 hover:border-orange-400/50 hover:text-orange-400 transition-all duration-300">
                            <Link href={project.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                              <span>{tEcosystemClient("visitProject")}<span className="sr-only"> {project.name}</span></span>
                              <ExternalLink className="w-4 h-4" aria-hidden="true" focusable="false" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </section>

          {/* Filters */}
          <div className="bg-black/50 backdrop-blur-lg py-6 px-4">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row gap-4 items-center mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h2 className="text-3xl font-bold text-white">{tEcosystemClient("allProjects")}</h2>
                    <div className="px-3 py-1 bg-neutral-800 border border-neutral-700 rounded-full text-xs text-neutral-400 min-w-[80px] text-center">{t("search.resultsCount", { count: filteredProjects.length })}</div>
                  </div>
                </div>
                <div className="relative w-full md:w-auto md:flex-1" style={{ contain: "layout paint" }}>
                  <Input
                    type="text"
                    placeholder={t("search.placeholder")}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-neutral-900/80 border-neutral-700 pr-12 h-12 rounded-xl focus:border-orange-500/50"
                  />
                  <Search
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 pointer-events-none"
                    aria-hidden="true"
                    focusable="false"
                  />
                  <div className="h-0 md:h-0" />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-center mb-4" style={{ contain: "layout paint" }}>
                {["ALL", ...categoryOrder].map((category) => (
                  <Button
                    key={category}
                    variant="outline"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full backdrop-blur-sm border-neutral-700 text-neutral-200 hover:bg-neutral-900/60 hover:border-orange-500/50 hover:text-orange-400 ${selectedCategory === category ? "bg-orange-500/10 border-orange-500/50 text-orange-400" : ""}`}
                  >
                    {category === "ALL" ? t("filters.all") : t(`filters.${category.toLowerCase()}`)}
                  </Button>
                ))}
              </div>
              <div className="h-2" />
              <div className="flex flex-wrap gap-2 justify-center" style={{ contain: "layout paint" }}>
                {["ALL", ...statusOrder].map((status) => {
                  const label = status === "ALL" ? t("filters.all") : tStatus(statusConfig[status as ProjectStatus].label)
                  return (
                    <Button
                      key={status}
                      variant="outline"
                      onClick={() => setSelectedStatus(status as "ALL" | ProjectStatus)}
                      className={`rounded-full backdrop-blur-sm border-neutral-700 text-neutral-200 hover:bg-neutral-900/60 hover:border-orange-500/50 hover:text-orange-400 ${selectedStatus === status ? "bg-orange-500/10 border-orange-500/50 text-orange-400" : ""}`}
                    >
                      {label}
                    </Button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Projects List */}
          <div className="max-w-7xl mx-auto px-4 pb-12">
            <div className="bg-neutral-900/50 border-0 rounded-xl backdrop-blur-sm p-8">
              {filteredProjects.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-neutral-400">{tEcosystemClient("noProjectsFound")}</p>
                </div>
              ) : (
                <div className="space-y-0">
                  {filteredProjects.map((project) => {
                    return (
                      <div key={project.id}>
                        <Link
                          href={`/ecosystem/${project.slug}`}
                          className="block p-4 rounded-lg hover:bg-neutral-800/30 transition-colors"
                        >
                          <div className="flex flex-col md:grid md:grid-cols-12 md:items-center gap-2 md:gap-4">
                            <div className="md:col-span-3 flex items-center gap-3">
                              <div className="p-2 rounded-lg bg-orange-500/20 border border-orange-500/30 flex-shrink-0">
                                {(() => {
                                  const IconComponent = projectIcons[project.name] || Activity
                                  return <IconComponent className="w-5 h-5 text-orange-400" aria-hidden="true" focusable="false" />
                                })()}
                              </div>
                              <h3 className="font-semibold text-white">{project.name}</h3>
                            </div>
                            <div className="flex items-center gap-2 md:col-span-2">
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-neutral-800 text-neutral-300 border border-neutral-700">{project.category}</span>
                              <div className={`flex items-center gap-1 text-xs md:hidden ${statusConfig[project.status]?.color}`}>
                                {statusConfig[project.status]?.icon}
                                <span>{tStatus(statusConfig[project.status].label)}</span>
                              </div>
                            </div>
                            <div className={`hidden md:flex md:col-span-2 items-center gap-2 text-sm ${statusConfig[project.status]?.color}`}>
                              {statusConfig[project.status]?.icon}
                              <span>{tStatus(statusConfig[project.status].label)}</span>
                            </div>
                            <div className="md:col-span-4 md:col-start-8">
                              <p className="text-sm text-neutral-400 line-clamp-2">{(tProj.raw(project.slug) as Record<string, string>)?.description ?? project.description}</p>
                              {(project.verificationStatus === "site-down" || project.verificationStatus === "404" || project.verificationStatus === "js-only" || project.verificationStatus === "sunset-notice") && (
                                <p className="mt-1 text-[10px] font-mono">
                                  <span
                                    className={`inline-block px-1.5 py-0.5 rounded border normal-case ${
                                      project.verificationStatus === "js-only"
                                        ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-300"
                                        : "border-red-500/40 bg-red-500/10 text-red-300"
                                    }`}
                                    title={tEcosystemClient("lastChecked", { date: project.lastVerified ?? ECOSYSTEM_LAST_VERIFIED })}
                                  >
                                    {project.verificationStatus === "site-down" && tEcosystemClient("check.down")}
                                    {project.verificationStatus === "404" && tEcosystemClient("check.gone")}
                                    {project.verificationStatus === "js-only" && tEcosystemClient("check.script")}
                                    {project.verificationStatus === "sunset-notice" && tEcosystemClient("check.sunset")}
                                  </span>
                                </p>
                              )}
                            </div>
                            <div className="hidden md:flex md:col-span-1 justify-end text-orange-400">
                              <ArrowRight className="w-4 h-4" aria-hidden="true" focusable="false" />
                            </div>
                          </div>
                        </Link>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>


          {/* Related Content */}
          <section className="py-16 px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-4xl font-bold text-center mb-12 text-white">
                {tEcosystemClient("exploreMore")}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link
                  href="/technology"
                  className="group relative bg-black/80 border border-white/10 rounded-2xl md:rounded-3xl p-4 md:p-8 hover:bg-black/90 hover:border-orange-400/50 transition-all duration-300 hover:-translate-y-0.5 text-left"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/30 group-hover:bg-orange-500/20 group-hover:border-orange-500/50 transition-all duration-300 flex items-center justify-center flex-shrink-0">
                      <Layers className="h-6 w-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-xl mb-1">{tEcosystemClient("technology.title")}</h3>
                      <p className="text-orange-400/80 text-sm font-medium">{tEcosystemClient("technology.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-gray-400 leading-relaxed">{tEcosystemClient("technology.description")}</p>
                </Link>

                <Link
                  href="/use"
                  className="group relative bg-black/80 border border-white/10 rounded-2xl md:rounded-3xl p-4 md:p-8 hover:bg-black/90 hover:border-orange-400/50 transition-all duration-300 hover:-translate-y-0.5 text-left"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/30 group-hover:bg-orange-500/20 group-hover:border-orange-500/50 transition-all duration-300 flex items-center justify-center flex-shrink-0">
                      <Activity className="h-6 w-6 text-orange-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-xl mb-1">{tEcosystemClient("useCases.title")}</h3>
                      <p className="text-orange-400/80 text-sm font-medium">{tEcosystemClient("useCases.subtitle")}</p>
                    </div>
                  </div>
                  <p className="text-gray-400 leading-relaxed">{tEcosystemClient("useCases.description")}</p>
                </Link>
              </div>

            </div>
          </section>

          {/* Agent Economy Banner */}
          <div className="max-w-6xl mx-auto px-4 pb-12">
            <div className="bg-gradient-to-r from-orange-500/10 to-orange-600/5 border border-orange-500/30 rounded-3xl p-6 flex flex-col md:flex-row items-center gap-5 justify-between">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/25 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm mb-0.5">{tEcosystemClient("agentBanner.title")}</p>
                  <p className="text-neutral-400 text-sm">{tEcosystemClient("agentBanner.text")}</p>
                </div>
              </div>
              <Link
                href="/demos"
                className="flex-shrink-0 inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-black font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm whitespace-nowrap"
              >
                {tEcosystemClient("agentBanner.cta")} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Email Capture Form */}
          <FinalCTASimple
            title={tEcosystemClient("emailCapture.title")}
            description={tEcosystemClient("emailCapture.description")}
          />

        </div>
      </BackgroundWrapper>
    </div>
  )
}
