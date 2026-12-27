"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import {
ArrowRight,
Check,
Code,
Zap,
Eye,
BookOpen,
Cpu,
Coins,
Pickaxe,
Lightbulb,
Target,
GraduationCap,
Share2,
Copy,
Clock,
} from "lucide-react";
import type { GlossaryTerm,GlossaryCategory } from "@/data/glossary";
import type { TopicHub } from "@/data/topics";
import type { InfographicCard } from "@/lib/infographics";
import { RelatedInfographics,RelatedPosts,type PostCard } from "@/components/related-cards";
import { BackgroundWrapper } from "@/components/home/background-wrapper";
import { FinalCTASimple } from "@/components/home/final-cta-simple";
import { Card,CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { FaqList } from "@/components/faq-list";
import { RelatedQuestions,type RelatedQuestion } from "@/components/seo/RelatedQuestions";

interface Props {
  term: GlossaryTerm;
  category: GlossaryCategory;
  infographics: InfographicCard[];
  posts: PostCard[];
  questions: RelatedQuestion[];
  topics: Pick<TopicHub, "slug" | "title" | "subtitle">[];
  otherTerms: Pick<GlossaryTerm, "slug" | "term">[];
}

const categoryIconMap: Record<string, React.ElementType> = {
  Cpu,
  Code,
  Eye,
  Zap,
  Coins,
  Pickaxe,
  BookOpen,
};

const difficultyColors = {
  beginner: { bg: "bg-green-500/10", text: "text-green-400", border: "border-green-500/20" },
  intermediate: { bg: "bg-yellow-500/10", text: "text-yellow-400", border: "border-yellow-500/20" },
  advanced: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20" },
};

export function GlossaryTermClient({ term, category, infographics, posts, questions, topics, otherTerms }: Props) {
  const t = useTranslations("glossaryTermPage")
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTagline = '@BuildOnErgo $ERG';
    const shareTitle = `What is ${term.term}?`;
    const twitterText = `${shareTitle}\n${shareUrl} ${shareTagline}`;
    
    // Check if mobile (use navigator.share) or desktop (use Twitter URL directly)
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (isMobile && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: twitterText,
        });
      } catch {
        // User cancelled - fallback to Twitter
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`;
        window.open(twitterUrl, '_blank', 'noopener,noreferrer');
      }
    } else {
      // Desktop: always use Twitter URL directly for consistent formatting
      const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`;
      window.open(twitterUrl, '_blank', 'noopener,noreferrer,width=600,height=400');
    }
  };

  const CategoryIcon = categoryIconMap[category.icon] || BookOpen;
  const difficultyStyle = difficultyColors[term.difficulty];

  return (
    <BackgroundWrapper>
      <div className="container mx-auto px-4 py-16">
        <div>
          <div className="max-w-4xl mx-auto">
            {/* Breadcrumbs */}
            <div className="mb-6">
              <Breadcrumbs
                type="glossary"
                currentTitle={term.term}
                category={category.name}
              />
            </div>

            {/* Hero Section - Questions Style */}
            <header className="mb-10">
              {/* Badges Row */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                  <CategoryIcon className="w-3 h-3 mr-1" />
                  {category.name}
                </Badge>
                <Badge className={`${difficultyStyle.bg} ${difficultyStyle.text} ${difficultyStyle.border}`}>
                  <GraduationCap className="w-3 h-3 mr-1" />
                  {term.difficulty.charAt(0).toUpperCase() + term.difficulty.slice(1)}
                </Badge>
                {term.updatedDate && (
                  <Badge variant="outline" className="border-white/20 text-neutral-400 text-xs">
                    <Clock className="w-3 h-3 mr-1" />
                    Updated {new Date(term.updatedDate || term.publishDate).toLocaleDateString("en-US", { timeZone: "UTC" })}
                  </Badge>
                )}
              </div>

              {/* Title */}
              <p className="text-neutral-400 text-lg mb-2">{t("whatIs")}</p>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-6">
                {term.term}
                <span className="text-orange-400">?</span>
              </h1>

              {/* Share + Copy buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  size="sm"
                  onClick={handleShare}
                  className="bg-orange-500 hover:bg-orange-600 text-black border-orange-500 hover:border-orange-600"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  {t("buttons.share")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopy}
                  className="border-white/20 text-neutral-300 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2 text-green-400" />
                      {t("buttons.copied")}
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      {t("buttons.copy")}
                    </>
                  )}
                </Button>
              </div>
            </header>

            {/* Definition Section */}
            <section className="mb-10">
              <Card className="bg-black border border-white/10 rounded-2xl">
                <CardContent className="p-6 md:p-8">
                  {/* Short Definition */}
                  <p className="text-xl md:text-2xl text-white font-medium leading-relaxed mb-6">
                    {term.shortDefinition}
                  </p>
                  
                  {/* Full Definition */}
                  <p className="text-neutral-300 text-lg leading-relaxed">
                    {term.definition}
                  </p>
                </CardContent>
              </Card>
            </section>

            {/* Key Points */}
            {term.keyPoints && term.keyPoints.length > 0 && (
              <section data-reveal className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3">
                  <Lightbulb className="w-6 h-6 text-orange-400" />
                  {t("sections.keyPoints")}
                </h2>

                <div>
                  <Card className="bg-black/60 border-white/10">
                    <CardContent className="p-6">
                      <ul className="space-y-4">
                        {term.keyPoints.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                            <span className="text-neutral-300">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </section>
            )}

            {/* Use Cases */}
            {term.useCases && term.useCases.length > 0 && (
              <section data-reveal className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3">
                  <Target className="w-6 h-6 text-orange-400" />
                  {t("sections.useCases")}
                </h2>

                <div className="grid md:grid-cols-2 gap-4">
                  {term.useCases.map((useCase, idx) => (
                    <div
                      key={idx}
                      className="bg-black/60 border border-white/10 rounded-xl p-4 hover:border-orange-400/30 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-orange-400 font-bold text-sm">{idx + 1}</span>
                        </div>
                        <p className="text-neutral-300">{useCase}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Technical Details */}
            {term.technicalDetails && (
              <section data-reveal className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-white flex items-center gap-3">
                  <Code className="w-6 h-6 text-orange-400" />
                  {t("sections.technicalDetails")}
                </h2>

                <div>
                  <Card className="bg-black/60 border-white/10">
                    <CardContent className="p-6">
                      <p className="text-neutral-300 leading-relaxed font-mono text-sm">
                        {term.technicalDetails}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </section>
            )}

            {infographics.length > 0 && (
              <section className="mb-12">
                <h2 className="mb-6 text-2xl font-bold text-white">
                  {t("sections.relatedInfographics")} <span className="text-orange-400">{t("sections.relatedInfographicsHighlight")}</span>
                </h2>
                <RelatedInfographics items={infographics} />
              </section>
            )}

            {posts.length > 0 && (
              <section className="mb-12">
                <h2 className="mb-6 text-2xl font-bold text-white">
                  {t("sections.relatedArticles")} <span className="text-orange-400">{t("sections.relatedArticlesHighlight")}</span>
                </h2>
                <RelatedPosts posts={posts} />
              </section>
            )}

            {/* FAQ Section */}
            {term.faq.length > 0 && (
              <section data-reveal className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-white">
                  {t("sections.faq")} <span className="text-orange-400">{t("sections.faqHighlight")}</span>
                </h2>

                <div className="space-y-4">
                  <FaqList items={term.faq} />
                </div>
              </section>
            )}

            {/* Related Questions */}
            {questions.length > 0 && (
              <RelatedQuestions
                questions={questions}
                title={`Questions about ${term.term}`}
                className="mb-12"
              />
            )}

            {/* Related Topics */}
            {topics.length > 0 && (
              <section data-reveal className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-white">
                  {t("sections.relatedTopics")} <span className="text-orange-400">{t("sections.relatedTopicsHighlight")}</span>
                </h2>

                <div className="grid md:grid-cols-3 gap-4">
                  {topics.map((topic) => (
                    <div key={topic.slug}>
                      <Link
                        href={`/topics/${topic.slug}`}
                        className="block group h-full"
                      >
                        <div className="bg-black/60 border border-white/10 rounded-xl p-5 hover:border-orange-400/40 transition-all hover:bg-black/70 h-full flex flex-col">
                          <h3 className="font-semibold text-white group-hover:text-orange-400 transition-colors mb-2">
                            {topic.title}
                          </h3>
                          <p className="text-sm text-neutral-400 line-clamp-2 flex-1">
                            {topic.subtitle}
                          </p>
                          <div className="flex items-center gap-1 mt-3 text-orange-400 text-sm">
                            <span>{t("sections.exploreTopic")}</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Other Terms */}
            <section data-reveal className="mb-12">
              <h2 className="text-2xl font-bold mb-6 text-white">
                {t("sections.exploreMoreTerms")} <span className="text-orange-400">{t("sections.exploreMoreTermsHighlight")}</span>
              </h2>

              <div className="flex flex-wrap gap-3">
                {otherTerms.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/learn/glossary/${t.slug}`}
                    className="inline-flex items-center gap-2 bg-black/60 border border-white/10 
                              hover:border-orange-400/40 px-4 py-2 rounded-full transition-colors
                              text-neutral-300 hover:text-white text-sm"
                  >
                    {t.term}
                  </Link>
                ))}
              </div>
            </section>

            {/* Final CTA – styled like playbook ending, shown for boxes term */}
            {term.slug === "boxes" && (
              <section data-reveal className="py-12">
                <div className="max-w-4xl mx-auto">
                  <Card className="bg-black border border-white/10 rounded-3xl overflow-hidden">
                    <CardContent className="p-8 text-center">
                      <h2 className="text-2xl font-bold text-white mb-2">
                        {t("boxesCta.title")}
                      </h2>
                      <p className="text-neutral-400 mb-6">
                        {t("boxesCta.description")}
                      </p>
                      <div className="flex flex-wrap justify-center gap-4">
                        <Link
                          href="/docs/developers"
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-black font-semibold transition-colors"
                        >
                          {t("boxesCta.documentation")}
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                          href="/learn/glossary"
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold border border-white/10 transition-colors"
                        >
                          {t("boxesCta.glossary")}
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </section>
            )}

            {/* Email Capture */}
            <FinalCTASimple
              title={t("emailCapture.title")}
              description={t("emailCapture.description")}
            />
          </div>
        </div>
      </div>
    </BackgroundWrapper>
  );
}
