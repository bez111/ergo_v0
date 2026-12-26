"use client";

 

import { useState,useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
ArrowRight,
Check,
ChevronDown,
BookOpen,
ExternalLink,
FileText,
Wrench,
Link as LinkIcon,
Code,
Shield,
Pickaxe,
Leaf,
Scale,
Globe,
TrendingUp,
Layers,
Zap,
Target,
CheckCircle,
AlertCircle,
Sparkles,
Trophy,
Wallet,
} from "lucide-react";
import type { Playbook } from "@/data/playbooks";
import type { InfographicCard } from "@/lib/infographics";
import { RelatedInfographics,RelatedPosts,type PostCard } from "@/components/related-cards";
import { BackgroundWrapper } from "@/components/home/background-wrapper";
import { Card,CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { FinalCTASimple } from "@/components/home/final-cta-simple";

interface Props {
  playbook: Playbook;
  /** Texts with their glossary links in place. */
  intro: { description: React.ReactNode; problem: React.ReactNode; solution: React.ReactNode };
  infographics: InfographicCard[];
  posts: PostCard[];
  relatedPlaybooks: (Pick<Playbook, "slug" | "title" | "subtitle" | "icon" | "cluster" | "timeToComplete"> & { steps: number })[];
}

const iconMap: Record<string, React.ElementType> = {
  Code,
  Shield,
  Pickaxe,
  Leaf,
  Scale,
  Globe,
  TrendingUp,
  Layers,
  Wallet,
};

const resourceIconMap: Record<string, React.ElementType> = {
  link: LinkIcon,
  tool: Wrench,
  doc: FileText,
  glossary: BookOpen,
  question: Target,
  technology: Zap,
  infographic: Sparkles,
};


const clusterColors: Record<string, string> = {
  defi: "from-orange-500 to-red-500",
  privacy: "from-purple-500 to-blue-500",
  mining: "from-amber-500 to-orange-500",
  sustainability: "from-emerald-500 to-green-500",
  "vc-alternative": "from-green-500 to-teal-500",
  "global-settlement": "from-indigo-500 to-purple-500",
  developer: "from-cyan-500 to-blue-500",
  investor: "from-blue-500 to-cyan-500",
};

export function PlaybookPageClient({ playbook, intro, infographics, posts, relatedPlaybooks }: Props) {
  const t = useTranslations('playbookPage');

  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [activeStep, setActiveStep] = useState<number | null>(0);

  const toggleStep = (index: number) => {
    const newCompleted = new Set(completedSteps);
    if (newCompleted.has(index)) {
      newCompleted.delete(index);
    } else {
      newCompleted.add(index);
      // Auto-advance to next step
      if (index < playbook.steps.length - 1) {
        setActiveStep(index + 1);
      }
    }
    setCompletedSteps(newCompleted);
  };
  const isCompleted = completedSteps.size === playbook.steps.length;

  // Save progress to localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`playbook-progress-${playbook.slug}`);
    try {
      if (saved) setCompletedSteps(new Set(JSON.parse(saved)));
    } catch {
      // The saved progress is damaged: start again.
    }
  }, [playbook.slug]);

  useEffect(() => {
    localStorage.setItem(
      `playbook-progress-${playbook.slug}`,
      JSON.stringify([...completedSteps])
    );
  }, [completedSteps, playbook.slug]);

  return (
    <BackgroundWrapper>
      <div className="min-h-screen text-white">
        <div className="container mx-auto px-4 pt-24 pb-12 relative z-10">
          {/* Breadcrumbs */}
          <div className="mb-6 max-w-4xl mx-auto">
            <Breadcrumbs
              type="playbooks"
              currentTitle={playbook.title}
            />
          </div>

          {/* Hero Section */}
          <section className="pb-12">
            <div className="max-w-4xl mx-auto">
              {/* Title */}
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                {playbook.title}
              </h1>
              <p className="text-xl text-neutral-300 mb-6">{playbook.subtitle}</p>

              {/* Hero Description */}
                <p className="text-neutral-400 leading-relaxed mb-8">
                {intro.description}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3">
                <Button
                  asChild
                  className="bg-orange-500 hover:bg-orange-600 text-black font-semibold"
                >
                  <Link href={playbook.primaryCTA.href}>
                    {playbook.primaryCTA.label}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                {playbook.secondaryCTA && (
                  <Button
                    asChild
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    <Link href={playbook.secondaryCTA.href}>
                      {playbook.secondaryCTA.label}
                    </Link>
                  </Button>
                )}
                <Button
                  asChild
                  variant="ghost"
                  className="text-neutral-400 hover:text-white"
                >
                  <Link href="/playbooks">
                    <span>{t("allPlaybooks")}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </section>

          {/* Problem/Solution - Compact */}
          <section data-reveal className="pb-12">
            <div className="max-w-4xl mx-auto">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-black border border-red-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      <h2 className="font-semibold text-white">{t('problem')}</h2>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed">{intro.problem}</p>
                  </div>
                  <div className="bg-black border border-green-500/20 rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <h2 className="font-semibold text-white">{t('solution')}</h2>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed">{intro.solution}</p>
              </div>
            </div>
            </div>
          </section>

          {/* Steps - Main Content */}
          <section data-reveal className="pb-16">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <span className="w-8 h-8 shrink-0 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-orange-400" />
                </span>
                {t('stepByStepGuide')}
              </h2>

              <div className="space-y-4">
                {playbook.steps.map((step, index) => {
                  const isStepCompleted = completedSteps.has(index);
                  const isActive = activeStep === index;

                  return (
                    <div key={index}>
                      <Card
                        className={`bg-black border rounded-2xl transition-all duration-300 overflow-hidden ${
                          isStepCompleted
                            ? "border-green-500/30"
                            : isActive
                            ? "border-orange-500/40 shadow-lg shadow-orange-500/5"
                            : "border-white/10 hover:border-white/20"
                        }`}
                      >
                        <div className="relative flex items-start gap-4 p-5">
                          <button
                            type="button"
                            onClick={() => toggleStep(index)}
                            aria-pressed={isStepCompleted}
                            aria-label={`${index + 1}. ${step.title}: ${isStepCompleted ? t("completed") : t("markComplete")}`}
                            className={`relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-all ${
                              isStepCompleted
                                ? "bg-green-500 text-black shadow-lg shadow-green-500/20"
                                : isActive
                                ? "border border-orange-500/40 bg-orange-500/20 text-orange-400"
                                : "bg-white/10 text-neutral-400 hover:bg-orange-500/10 hover:text-orange-400"
                            }`}
                          >
                            {isStepCompleted ? (
                              <Check className="h-5 w-5" aria-hidden="true" />
                            ) : (
                              <span className="font-bold">{index + 1}</span>
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <h3 className={`text-lg font-semibold transition-colors ${isStepCompleted ? "text-neutral-400" : "text-white"}`}>
                              {/* The ::after layer makes the whole header row clickable. */}
                              <button
                                type="button"
                                aria-expanded={isActive}
                                aria-controls={`step-${index}`}
                                onClick={() => setActiveStep(isActive ? -1 : index)}
                                className="flex w-full items-center justify-between gap-4 text-left after:absolute after:inset-0 after:content-['']"
                              >
                                <span>{step.title}</span>
                                <span className="flex flex-shrink-0 items-center gap-3">
                                  {step.duration && (
                                    <span className="rounded bg-white/5 px-2 py-1 text-xs font-normal text-neutral-400">
                                      {step.duration}
                                    </span>
                                  )}
                                  <ChevronDown
                                    className={`h-5 w-5 text-neutral-400 transition-transform ${isActive ? "rotate-180" : ""}`}
                                    aria-hidden="true"
                                  />
                                </span>
                              </button>
                            </h3>
                            {!isActive && (
                              <p className="mt-1 line-clamp-2 text-sm text-neutral-400">{step.description}</p>
                            )}
                          </div>
                        </div>

                        {/* Closed steps stay in the HTML, so their text and links can be found. */}
                        <div id={`step-${index}`} hidden={!isActive}>
                              <div className="px-5 pb-5 pt-0 pl-[4.5rem] border-t border-white/5">
                                {/* Full Description */}
                                <p className="text-neutral-300 text-sm leading-relaxed mb-4 pt-4">
                                  {step.description}
                                </p>

                                {/* Resources */}
                            {step.resources && step.resources.length > 0 && (
                                  <div className="space-y-3">
                                    <span className="text-xs text-neutral-400 uppercase tracking-wide font-medium">
                                  {t('resources')}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {step.resources.map((resource, rIndex) => {
                                    const ResourceIcon =
                                      resourceIconMap[resource.type] || LinkIcon;
                                    const isExternal = resource.href.startsWith("http");
                                    return (
                                      <Link
                                        key={rIndex}
                                        href={resource.href}
                                        target={isExternal ? "_blank" : undefined}
                                        rel={isExternal ? "noopener noreferrer" : undefined}
                                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-orange-400/40 hover:bg-orange-500/5 transition-all text-sm group"
                                      >
                                        <ResourceIcon className="w-4 h-4 text-orange-400" />
                                            <span className="text-neutral-300 group-hover:text-white transition-colors">
                                          {resource.title}
                                        </span>
                                        {isExternal && (
                                          <ExternalLink className="w-3 h-3 text-neutral-400" />
                                        )}
                                      </Link>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                                {/* Mark Complete Button */}
                                <div className="mt-5 pt-4 border-t border-white/5">
                                  <button
                                    onClick={() => toggleStep(index)}
                                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                                      isStepCompleted
                                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                                        : "bg-orange-500 text-black hover:bg-orange-600"
                                    }`}
                                  >
                                    {isStepCompleted ? (
                                      <>
                                        <Check className="w-4 h-4" />
                                        {t("completed")}
                                      </>
                                    ) : (
                                      <>
                                        <CheckCircle className="w-4 h-4" />
                                        {t('markComplete')}
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                        </div>
                    </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Related Content Grid */}
          {(infographics.length > 0 || posts.length > 0 || relatedPlaybooks.length > 0) && (
            <section data-reveal className="pb-16">
              <div className="max-w-6xl mx-auto">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-orange-500/20 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-orange-400" />
                  </span>
                  {t("relatedResources")}
                </h2>

                <div className="space-y-8">
                  {posts.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">Articles</h3>
                      <RelatedPosts posts={posts} />
                    </div>
                  )}

                  {infographics.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">Infographics</h3>
                      <RelatedInfographics items={infographics} />
                    </div>
                  )}

                  {/* Related Playbooks – оставляем компактным блоком */}
                  {relatedPlaybooks.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-neutral-400 mb-3 uppercase tracking-wide">
                        {t('relatedPlaybooks')}
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        {relatedPlaybooks.map((related) => {
                          const RelatedIcon = iconMap[related.icon] || BookOpen;
                          return (
                            <Link key={related.slug} href={`/playbooks/${related.slug}`} className="block group h-full">
                              <div className="bg-black/60 border border-white/10 rounded-xl p-4 hover:border-orange-400/40 transition-all hover:bg-black/70 h-full flex flex-col">
                                <div className="flex items-start gap-3 mb-2 flex-1">
                                  <div
                                    className={`w-8 h-8 rounded-lg bg-gradient-to-br ${
                                      clusterColors[related.cluster] || "from-orange-500 to-red-500"
                                    } flex items-center justify-center flex-shrink-0`}
                                  >
                                    <RelatedIcon className="w-4 h-4 text-white" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-white group-hover:text-orange-400 transition-colors line-clamp-2">
                                      {related.title}
                          </h3>
                                    <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                                      {related.subtitle}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                                  <span>{related.timeToComplete}</span>
                                  <span>{related.steps} steps</span>
                                </div>
                          </div>
                    </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Case Studies */}
          {playbook.caseStudies && playbook.caseStudies.length > 0 && (
            <section data-reveal className="pb-16">
              <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-orange-500/20 flex items-center justify-center">
                    <Target className="w-4 h-4 text-orange-400" />
                  </span>
                  Case Studies
                </h2>
                <div className="space-y-4">
                  {playbook.caseStudies.map((caseStudy, index) => {
                    const cardInner = (
                      <Card className="bg-black border border-white/10 rounded-2xl hover:border-orange-400/40 transition-all duration-300">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4">
                          <div>
                              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-orange-400 transition-colors">
                              {caseStudy.title}
                            </h3>
                              <p className="text-neutral-400 text-sm mb-3">
                              {caseStudy.description}
                            </p>
                            {caseStudy.outcome && (
                              <div className="flex items-center gap-2">
                                  <CheckCircle className="w-4 h-4 text-green-400" />
                                <span className="text-green-400 text-sm">
                                  {caseStudy.outcome}
                                </span>
                              </div>
                            )}
                          </div>
                          {caseStudy.link && (
                              <div className="flex-shrink-0 p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                              <ExternalLink className="w-5 h-5 text-neutral-400" />
                              </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                    );

                    return caseStudy.link ? (
                      <Link
                        key={index}
                        href={caseStudy.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group"
                      >
                        {cardInner}
                      </Link>
                    ) : (
                      <div key={index}>{cardInner}</div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Final CTA */}
          <section data-reveal className="py-12">
            <div className="max-w-4xl mx-auto">
              <Card className="bg-black border border-white/10 rounded-3xl overflow-hidden">
                <CardContent className="p-8 text-center">
                  {isCompleted ? (
                    <>
                      <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                        <Trophy className="w-8 h-8 text-green-400" />
                      </div>
                      <h2 className="text-2xl font-bold text-white mb-2">
                        {t("finalCta.completedTitle")}
                      </h2>
                      <p className="text-neutral-400 mb-6">
                        {t("finalCta.completedDescription")}
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl font-bold text-white mb-2">
                {t('finalCta.readyTitle')}
              </h2>
                      <p className="text-neutral-400 mb-6">
                {t("finalCta.readyDescription")}
              </p>
                    </>
                  )}
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href={playbook.primaryCTA.href}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-black font-semibold transition-colors"
                >
                  {playbook.primaryCTA.label}
                      <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/playbooks"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-semibold border border-white/10 transition-colors"
                >
                  {t('browseAllPlaybooks')}
                </Link>
              </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Email Capture */}
          <FinalCTASimple
            title={`Master ${playbook.title}`}
            description="Get weekly playbooks, tutorials, and actionable Ergo guides delivered to your inbox."
          />
        </div>
      </div>
    </BackgroundWrapper>
  );
}
