import { ArrowRight, Code } from "lucide-react"
import { getTranslations } from "next-intl/server"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { ClientMessages } from "@/components/i18n/client-messages"
import { RelatedPosts } from "@/components/related-cards"
import { categoryColors, getRelatedTechnologies } from "@/data/technology-topics"
import { Link } from "@/i18n/navigation"
import { patternsForTechnology, postsForTechnology } from "@/lib/related-content"

/** Frame of a technology page: the texts for its client part, and links to related pages below it. */
export async function TechnologyFrame({ locale, slug, messages = [], children }: {
  locale: string
  slug: string
  messages?: readonly string[]
  children: React.ReactNode
}) {
  const t = await getTranslations({ locale })
  const topicText = t.raw("technologyTopicsData") as Record<string, { title: string; shortDescription?: string } | undefined>
  const topics = getRelatedTechnologies(slug).slice(0, 3)
  const patterns = patternsForTechnology(slug, 3)
  const posts = postsForTechnology(slug, 2)

  return (
    <ClientMessages locale={locale} pick={messages}>
      {children}
      {/* The page background is fixed and sits at z-index 1 and 2. */}
      <div className="relative z-10 mx-auto max-w-6xl space-y-16 px-4 pt-16">
        {topics.length > 0 && (
          <section>
            <h2 className="mb-12 text-center text-4xl font-bold text-white">{t("technologyPages.velvetForks.relatedTitle")}</h2>
            <div className={`grid gap-6 ${topics.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
              {topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/technology/${topic.slug}`}
                  className="group block h-full rounded-3xl border border-white/10 bg-black/80 p-6 backdrop-blur-sm transition-colors duration-300 hover:border-orange-400/40 hover:bg-black/90"
                >
                  <span className="mb-4 flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-orange-500/20 transition-colors group-hover:bg-orange-500/30">
                      <topic.icon className="h-6 w-6 text-orange-400 group-hover:text-orange-300" aria-hidden="true" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-xl font-bold text-white transition-colors group-hover:text-orange-400">{topicText[topic.slug]?.title ?? topic.title}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-xs ${categoryColors[topic.category]}`}>{t(`technology.hub.categoryLabels.${topic.category}`)}</span>
                    </span>
                    <ArrowRight className="h-5 w-5 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-orange-400" aria-hidden="true" />
                  </span>
                  <span className="text-neutral-300">{topicText[topic.slug]?.shortDescription ?? topic.shortDescription ?? topic.description}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {patterns.length > 0 && (
          <section>
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">{t("patternPage.relatedPatterns")}</h2>
              <Link href="/patterns" className="flex items-center gap-2 text-sm font-medium text-orange-400 transition-colors hover:text-orange-300">
                {t("ecosystem.projectPage.sections.viewAll")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className={`grid gap-4 ${patterns.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
              {patterns.map((pattern) => (
                <Link
                  key={pattern.slug}
                  href={`/patterns/${pattern.slug}`}
                  className="group flex h-full items-start gap-3 rounded-xl border border-white/10 bg-neutral-900/60 p-4 transition-colors duration-300 hover:border-orange-500/30 hover:bg-neutral-900/80"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-500/20 bg-orange-500/10">
                    <Code className="h-5 w-5 text-orange-400" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-white transition-colors group-hover:text-orange-400">{pattern.title}</span>
                    <span className="mt-1 line-clamp-2 text-sm text-neutral-400">{pattern.seoDescription}</span>
                    <span className="mt-2 inline-block rounded bg-neutral-800 px-2 py-0.5 text-xs text-neutral-300">{t(`patternPage.difficulty.${pattern.difficulty.toLowerCase()}`)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {posts.length > 0 && (
          <section>
            <h2 className="mb-6 text-center text-2xl font-bold text-white md:text-3xl">{t("ecosystem.projectPage.sections.relatedArticles")}</h2>
            <RelatedPosts posts={posts} />
          </section>
        )}

        <FinalCTASimple title={t("technology.map.ui.emailCapture.title")} description={t("technology.map.ui.emailCapture.description")} />
      </div>
    </ClientMessages>
  )
}
