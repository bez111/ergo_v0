import { getTranslations } from "next-intl/server"
import {
  ArrowRight,
  BarChart3,
  Book,
  Bot,
  Box,
  CircleDollarSign,
  Coins,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  Globe,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Rocket,
  Settings,
  type LucideIcon,
} from "lucide-react"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FaqItem } from "@/components/faq-item"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { categoryColors, technologyTopics } from "@/data/technology-topics"
import { Link } from "@/i18n/navigation"

export interface TechnologyFaqItem {
  question: string
  answer: string
  href?: string
}

const USE_CASES: [string, LucideIcon][] = [["defi", Coins], ["privacy", Lock], ["infrastructure", Rocket]]
const LAYERS: [string, LucideIcon[]][] = [
  ["layer1", [Layers, Cpu, Database, Lock, Box]],
  ["layer2", [Rocket, InfinityIcon, Eye, Settings, CircleDollarSign]],
]
const RESOURCE_ICONS = [Book, ExternalLink, ExternalLink, ArrowRight]

const card = "h-full rounded-xl border-white/10 bg-black/80"
const tab = "flex-1 rounded-md border border-white/20 bg-black px-4 py-2 text-white hover:border-primary/40 hover:bg-black/90 data-[state=active]:border-primary/60 data-[state=active]:bg-primary/20 data-[state=active]:text-primary"

export async function TechnologyHub({ locale, faq }: { locale: string; faq: TechnologyFaqItem[] }) {
  const t = await getTranslations({ locale, namespace: "technology.hub" })
  const topicText = (await getTranslations({ locale })).raw("technologyTopicsData") as Record<string, {
    title: string
    description: string
    shortDescription?: string
    details: { title: string; description: string }[]
  } | undefined>
  const resources = t.raw("resources") as { title: string; href: string }[]

  return (
    <BackgroundWrapper>
      <div className="relative min-h-screen overflow-hidden text-white">
        <div className="container relative z-10 mx-auto px-4 py-16">
          <Breadcrumbs items={[{ name: "Technology", href: "/technology" }]} variant="hidden" />

          <section className="mx-auto max-w-7xl px-4 pb-16 pt-32 text-center">
            <h1 className="mb-6 pb-2 text-5xl font-bold leading-snug md:text-7xl">{t("hero.title")}</h1>
            <p className="mx-auto max-w-3xl text-xl leading-relaxed text-neutral-300 md:text-2xl">{t("hero.description")}</p>
            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <Button asChild className="rounded-xl bg-orange-500 px-8 py-4 text-lg font-semibold text-black hover:bg-orange-600">
                <Link href="/technology/map">
                  <Globe aria-hidden="true" /> {t("buttons.exploreTechMap")} <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl border-white/40 px-8 py-4 text-lg text-white hover:border-orange-400/60 hover:bg-white/10">
                <Link href="/compare">
                  <BarChart3 aria-hidden="true" /> {t("buttons.compareErgo")}
                </Link>
              </Button>
            </div>
          </section>

          <ul className="mx-auto mb-20 grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {technologyTopics.map((topic) => {
              const text = topicText[topic.slug] ?? topic
              return (
                <li key={topic.slug}>
                  <Link href={`/technology/${topic.slug}`} prefetch={false} className="block h-full rounded-xl transition-transform duration-200 hover:scale-[1.03]">
                    <Card className={`${card} flex flex-col backdrop-blur-sm transition-colors duration-300 hover:border-orange-500/50`}>
                      <CardHeader className="pb-3">
                        <div className="flex min-h-[100px] items-start gap-3 text-left">
                          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-neutral-800">
                            <topic.icon className="h-6 w-6 text-orange-400" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h2 className="line-clamp-2 text-lg font-bold leading-tight tracking-tight text-white">{text.title}</h2>
                              <span className="flex shrink-0 flex-wrap justify-end gap-1">
                                {topic.status === "research" && (
                                  <Badge className="border border-orange-500/30 bg-orange-500/10 px-1.5 py-0 text-[9px] font-medium text-orange-400">{t("badges.research")}</Badge>
                                )}
                                <Badge className={`border px-1.5 py-0 text-[9px] font-medium ${categoryColors[topic.category]}`}>{t(`categoryLabels.${topic.category}`)}</Badge>
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-sm text-neutral-400">{text.shortDescription || text.description}</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="flex-1 space-y-1.5 pt-0">
                        {topic.details.slice(0, 3).map((detail, index) => (
                          <div key={detail.title} className="flex items-start gap-2 rounded-lg bg-neutral-900/60 p-2">
                            <detail.icon className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold leading-tight text-white">{text.details[index]?.title ?? detail.title}</p>
                              <p className="line-clamp-1 text-xs text-neutral-400">{text.details[index]?.description ?? detail.description}</p>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </Link>
                </li>
              )
            })}
          </ul>

          <Tabs defaultValue="usecases" className="mb-8">
            <TabsList className="flex w-full gap-2 bg-transparent p-0">
              <TabsTrigger value="usecases" className={tab}>{t("tabs.useCases")}</TabsTrigger>
              <TabsTrigger value="architecture" className={tab}>{t("tabs.architecture")}</TabsTrigger>
              <TabsTrigger value="resources" className={tab}>{t("tabs.resources")}</TabsTrigger>
            </TabsList>

            <div className="mt-8 min-h-[420px]">
              <TabsContent value="usecases" className="m-0">
                <div className="grid gap-8 md:grid-cols-3">
                  {USE_CASES.map(([key, Icon]) => (
                    <Card key={key} className={card}>
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-3 text-xl text-white">
                          <Icon className="h-5 w-5 text-orange-400" aria-hidden="true" /> {t(`useCasesTab.${key}.title`)}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <ul className="space-y-2">
                          {(t.raw(`useCasesTab.${key}.items`) as string[]).map((item) => (
                            <li key={item} className="flex items-start gap-3 rounded-lg bg-neutral-900/60 p-3">
                              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
                              <span className="text-sm text-neutral-200">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="architecture" className="m-0">
                <Card className={card}>
                  <CardHeader>
                    <CardTitle className="text-white">{t("architectureTab.title")}</CardTitle>
                    <p className="mt-1 text-sm text-neutral-400">
                      <span className="font-semibold text-white">{t("architectureTab.leadIn")}</span> {t("architectureTab.description")}
                    </p>
                  </CardHeader>
                  <CardContent className="grid gap-6 md:grid-cols-2">
                    {LAYERS.map(([key, icons]) => (
                      <Card key={key} className="rounded-xl border-neutral-700 bg-neutral-900/60">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-xl text-orange-400">{t(`architectureTab.${key}.title`)}</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <ul className="space-y-2 text-neutral-300">
                            {(t.raw(`architectureTab.${key}.items`) as { label: string }[]).map(({ label }, index) => {
                              const Icon = icons[index] ?? Layers
                              return (
                                <li key={label} className="flex items-start gap-3">
                                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" /> {label}
                                </li>
                              )
                            })}
                          </ul>
                        </CardContent>
                      </Card>
                    ))}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="resources" className="m-0">
                <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                  {resources.map(({ title, href }, index) => {
                    const Icon = RESOURCE_ICONS[index] ?? ArrowRight
                    const external = /^https?:/.test(href)
                    const content = (
                      <Card className={`${card} transition-colors group-hover:border-orange-500/50`}>
                        <CardTitle className="flex items-center gap-3 p-6 text-xl text-white">
                          <Icon className="h-5 w-5 shrink-0 text-orange-400" aria-hidden="true" /> {title}
                        </CardTitle>
                      </Card>
                    )
                    return (
                      <li key={href}>
                        {external
                          ? <a href={href} target="_blank" rel="noopener noreferrer" className="group block h-full">{content}</a>
                          : <Link href={href} className="group block h-full">{content}</Link>}
                      </li>
                    )
                  })}
                </ul>
              </TabsContent>
            </div>
          </Tabs>

          <section aria-labelledby="technology-faq" className="mx-auto mb-20 max-w-5xl">
            <h2 id="technology-faq" className="mb-6 text-center text-4xl font-bold">{t("faqTitle")}</h2>
            <div className="space-y-4">
              {faq.map(({ question, answer, href }) => (
                <FaqItem key={question} question={question}>
                  <p>{answer}</p>
                  {href && <p className="mt-3"><Link href={href}>{topicText[href.split("/").pop() ?? ""]?.title ?? href}</Link></p>}
                </FaqItem>
              ))}
            </div>
          </section>

          <section className="mx-auto mt-8 max-w-6xl">
            <h2 className="mb-6 text-center text-3xl font-bold md:text-4xl">{t("whatsNext.title")}</h2>
            <p className="mb-12 text-center text-xl text-neutral-300">{t("whatsNext.description")}</p>
            <div className="grid gap-6 md:grid-cols-2">
              {([["docs", "/docs", Book], ["ecosystem", "/ecosystem", Rocket]] as const).map(([key, href, Icon]) => (
                <Link key={key} href={href} className="block rounded-3xl border border-white/10 bg-black/80 p-8 transition-colors duration-300 hover:border-orange-400/40 hover:bg-black/90">
                  <span className="mb-4 flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/20">
                      <Icon className="h-6 w-6 text-orange-400" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-xl font-bold text-white">{t(`whatsNext.${key}.title`)}</span>
                      <span className="text-sm text-orange-400">{t(`whatsNext.${key}.subtitle`)}</span>
                    </span>
                  </span>
                  <span className="text-neutral-300">{t(`whatsNext.${key}.description`)}</span>
                </Link>
              ))}
            </div>
          </section>

          <div className="mx-auto max-w-6xl px-4 py-12">
            <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-orange-600/5 p-6 md:flex-row">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/25 bg-orange-500/15">
                  <Bot className="h-5 w-5 text-orange-400" aria-hidden="true" />
                </span>
                <div>
                  <p className="mb-0.5 text-sm font-semibold text-white">{t("agentStrip.title")}</p>
                  <p className="text-sm text-neutral-400">{t("agentStrip.description")}</p>
                </div>
              </div>
              <Link href="/agent-economy/architecture" className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-orange-600">
                {t("agentStrip.link")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <FinalCTASimple title={t("finalCta.title")} description={t("finalCta.description")} />
        </div>
      </div>
    </BackgroundWrapper>
  )
}
