import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
ArrowRight,
Check,
Code,
Shield,
TrendingUp,
Smartphone,
DollarSign,
Users,
Zap,
Eye,
Scale,
Database,
Key,
Clock,
Layers,
Target,
BookOpen,
} from "lucide-react";
import type { ComparisonData } from "@/data/comparisons";
import type { InfographicCard } from "@/lib/infographics";
import { RelatedInfographics,RelatedPosts,type PostCard } from "@/components/related-cards";
import { BackgroundWrapper } from "@/components/home/background-wrapper";
import { Card,CardContent } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { FaqList } from "@/components/faq-list";

interface Props {
  comparison: Omit<ComparisonData, "sections">;
  /** Texts arrive with their glossary links in place. */
  sections: { title: string; content: React.ReactNode; ergoAdvantage: React.ReactNode }[];
  infographics: InfographicCard[];
  posts: PostCard[];
  otherComparisons: Pick<ComparisonData, "slug" | "name" | "color">[];
}

const iconMap: Record<string, React.ElementType> = {
  Code,
  Shield,
  TrendingUp,
  Smartphone,
  DollarSign,
  Users,
  Zap,
  Eye,
  Scale,
  Database,
  Key,
  Clock,
  Layers,
  Target,
  BookOpen,
};

export function ComparePageClient({ comparison, sections, infographics, posts, otherComparisons }: Props) {
  const t = useTranslations("comparePageClient")

  return (
    <BackgroundWrapper>
      <div className="container mx-auto px-4 py-16">
        <div>
          <div className="max-w-5xl mx-auto">
            {/* Breadcrumbs */}
            <div className="mb-6">
              <Breadcrumbs
                type="compare"
                currentTitle={`Ergo vs ${comparison.name}`}
              />
            </div>

            {/* Hero Section */}
            <section className="mb-16">
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-4 mb-6">
                  {/* Ergo Logo */}
                  <div className="w-16 h-16 shrink-0 bg-orange-500/20 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-orange-400">E</span>
                  </div>
                  <span className="text-3xl text-neutral-400">{t("heroVs")}</span>
                  {/* Competitor Logo */}
                  <div
                    className="w-16 h-16 shrink-0 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${comparison.color}20` }}
                  >
                    <span
                      className="text-2xl font-bold"
                      style={{ color: comparison.color }}
                    >
                      {comparison.name.charAt(0)}
                    </span>
                  </div>
                </div>

                <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">
                  {t("heroTitle")}{" "}
                  <span style={{ color: comparison.color }}>{comparison.name}</span>
                </h1>
                <p className="text-xl text-neutral-300 max-w-3xl mx-auto">
                  {comparison.summary.headline}
                </p>
              </div>

              {/* Key Points Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {comparison.summary.points.map((point, idx) => {
                  const IconComponent = iconMap[point.icon] || Shield;
                  return (
                    <div
                      key={idx}
                      className="bg-black/60 border border-white/10 rounded-xl p-5 hover:border-orange-400/40 transition-colors h-full flex flex-col"
                    >
                      <IconComponent className="w-8 h-8 text-orange-400 mb-3" />
                      <h2 className="font-semibold text-white mb-2">{point.title}</h2>
                      <p className="text-sm text-neutral-400">
                        {point.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Comparison Matrix */}
            <section data-reveal className="mb-16">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-white">
                {t("sections.featureComparison")} <span className="text-orange-400">{t("sections.featureComparisonHighlight")}</span>
              </h2>

              <div>
                <Card className="bg-black/70 border border-white/10 rounded-2xl overflow-hidden">
                  <CardContent className="p-0">
                    <div tabIndex={0} className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-white/10">
                            <th className="text-left p-4 font-semibold text-neutral-400 w-1/3">
                              {t("sections.featureComparison")}
                            </th>
                            <th className="text-left p-4 font-semibold text-orange-400 w-1/3">
                              Ergo
                            </th>
                            <th
                              className="text-left p-4 font-semibold w-1/3"
                              style={{ color: comparison.color }}
                            >
                              {comparison.name}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {comparison.matrixRows.map((row, idx) => (
                            <tr
                              key={idx}
                              className="border-b border-white/5 hover:bg-white/5 transition-colors"
                            >
                              <td className="p-4 font-medium text-white">
                                {row.feature}
                              </td>
                              <td className="p-4">
                                <div className="flex items-start gap-2">
                                  {row.ergoAdvantage && (
                                    <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                                  )}
                                  <span
                                    className={
                                      row.ergoAdvantage
                                        ? "text-green-400"
                                        : "text-neutral-300"
                                    }
                                  >
                                    {row.ergo}
                                  </span>
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex items-start gap-2">
                                  {row.ergoAdvantage === false && (
                                    <Check
                                      className="w-5 h-5 flex-shrink-0 mt-0.5"
                                      style={{ color: comparison.color }}
                                    />
                                  )}
                                  <span className="text-neutral-400">
                                    {row.competitor}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="p-4 bg-black/30 border-t border-white/5">
                      <p className="text-xs text-neutral-400 text-center">
                        <Check className="w-4 h-4 text-green-400 inline mr-1" />
                        {t("sections.advantageNote")}{" "}
                        {comparison.updatedDate || comparison.publishDate}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Detailed Sections */}
            <section data-reveal className="mb-16">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-white">
                {t("sections.deepDive")} <span className="text-orange-400">{t("sections.deepDiveHighlight")}</span>
              </h2>

                <div className="space-y-6">
                  {sections.map((section, idx) => (
                    <div key={idx} className="bg-black/60 border border-white/10 rounded-2xl p-6 hover:border-orange-400/30 transition-colors">
                      <h3 className="text-xl font-bold text-white mb-4">
                        {section.title}
                      </h3>
                      <p className="text-neutral-400 mb-4 leading-relaxed">
                        {section.content}
                      </p>
                      <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4">
                        <div className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="text-xs font-semibold text-orange-400 uppercase tracking-wider">
                              {t("sections.ergoAdvantage")}
                            </span>
                            <p className="text-white mt-1">{section.ergoAdvantage}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
            </section>

            {posts.length > 0 && (
              <section className="mb-16">
                <h2 className="mb-8 text-center text-2xl font-bold text-white md:text-3xl">
                  {t("sections.relatedArticles")} <span className="text-orange-400">{t("sections.relatedArticlesHighlight")}</span>
                </h2>
                <RelatedPosts posts={posts} />
              </section>
            )}

            {infographics.length > 0 && (
              <section className="mb-16">
                <h2 className="mb-8 text-center text-2xl font-bold text-white md:text-3xl">
                  {t("sections.relatedInfographics")} <span className="text-orange-400">{t("sections.relatedInfographicsHighlight")}</span>
                </h2>
                <RelatedInfographics items={infographics} />
              </section>
            )}

            {/* FAQ Section */}
            <section data-reveal className="mb-16">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 text-white">
                {t("sections.faq")} <span className="text-orange-400">{t("sections.faqHighlight")}</span>
              </h2>

              <div className="space-y-4">
                <FaqList items={comparison.faq} />
              </div>
            </section>

            {/* Other Comparisons */}
            <section data-reveal className="mb-16">
              <h2 className="text-2xl font-bold text-center mb-6 text-white">
                {t("sections.moreComparisons")} <span className="text-orange-400">{t("sections.moreComparisonsHighlight")}</span>
              </h2>

              <div className="flex flex-wrap justify-center gap-3">
                {otherComparisons.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/compare/ergo-vs-${c.slug}`}
                    className="inline-flex items-center gap-2 bg-black/60 border border-white/10 
                               hover:border-orange-400/40 px-4 py-2 rounded-full transition-colors
                               text-neutral-300 hover:text-white"
                  >
                    <span
                      className="w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ backgroundColor: `${c.color}30`, color: c.color }}
                    >
                      {c.name.charAt(0)}
                    </span>
                    {t("heroVs")} {c.name}
                  </Link>
                ))}
              </div>
            </section>

            {/* CTA Section */}
            <section data-reveal>
              <div className="bg-black border border-white/10 rounded-2xl p-8 text-center">
                <h2 className="text-2xl font-bold text-white mb-4">
                  {t("cta.title")}
                </h2>
                <p className="text-neutral-300 mb-6 max-w-xl mx-auto">
                  {t("cta.description")}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href="/wallet"
                    className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-black font-semibold px-6 py-3 rounded-xl transition-colors"
                  >
                    {t("cta.getWallet")}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/docs/developers"
                    className="inline-flex items-center justify-center gap-2 border border-white/20 text-white hover:bg-white/10 px-6 py-3 rounded-xl transition-colors"
                  >
                    {t("cta.startBuilding")}
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </BackgroundWrapper>
  );
}
