"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import {
ArrowRight,
CheckCircle,
BookOpen,
FileText,
Layers,
Image as ImageIcon,
Lightbulb,
Code,
HelpCircle,
ExternalLink,
Share2,
Copy,
Check,
Wallet,
Shield,
Pickaxe,
Leaf,
Sparkles,
GraduationCap,
Hammer,
Heart,
Eye,
ChevronDown,Target,
Zap
} from "lucide-react";
import { useState } from "react";
import { TopicHub,TopicResource,TopicTerm,TopicQuestion } from "@/data/topics";
import { RelatedPosts,type PostCard } from "@/components/related-cards";
import { BackgroundWrapper } from "@/components/home/background-wrapper";
import { Card,CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BackToTop } from "@/components/ui/back-to-top";
import { StickyTOC } from "@/components/blog/sticky-toc";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";

interface Props {
  topic: TopicHub;
  relatedTopics: TopicHub[];
  posts: PostCard[];
  nextTopic?: TopicHub | null;
}

const iconMap: Record<string, React.ElementType> = {
  'Wallet': Wallet,
  'Shield': Shield,
  'Pickaxe': Pickaxe,
  'Code': Code,
  'Lightbulb': Lightbulb,
  'Leaf': Leaf
};

const colorMap: Record<string, { bg: string; border: string; text: string; gradient: string }> = {
  'orange': { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', gradient: 'from-orange-500/20' },
  'purple': { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', gradient: 'from-purple-500/20' },
  'amber': { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400', gradient: 'from-amber-500/20' },
  'blue': { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-400', gradient: 'from-blue-500/20' },
  'rose': { bg: 'bg-rose-500/10', border: 'border-rose-500/30', text: 'text-rose-400', gradient: 'from-rose-500/20' },
  'green': { bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-400', gradient: 'from-green-500/20' }
};

const resourceTypeIcons: Record<string, React.ElementType> = {
  'doc': FileText,
  'blog': BookOpen,
  'playbook': Layers,
  'infographic': ImageIcon,
  'glossary': Lightbulb,
  'compare': Code,
  'technology': Code,
  'question': HelpCircle
};

// Learning Path Progress Component
function LearningPath({ colors }: { colors: { bg: string; text: string } }) {
  const t = useTranslations("topicPage.path")
  const steps = [
    { label: t("learn"), section: "#start-here", icon: GraduationCap },
    { label: t("docs"), section: "#build-with-it", icon: Hammer },
    { label: t("why"), section: "#philosophy", icon: Heart },
  ];

  return (
    <div className="flex items-center justify-center gap-2 flex-wrap mb-8">
      {steps.map((step, index) => (
        <button
          key={step.label}
          onClick={() => {
            const el = document.getElementById(step.section.replace('#', ''));
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }}
          className="group flex items-center gap-2 px-4 py-2 bg-black/60 border border-white/10 rounded-full hover:border-orange-500/30 transition-all"
        >
          <span className={`flex items-center justify-center w-6 h-6 shrink-0 rounded-full ${colors.bg} text-xs font-bold ${colors.text}`}>
            {index + 1}
          </span>
          <step.icon className="w-4 h-4 text-neutral-400 group-hover:text-orange-400 transition-colors" />
          <span className="text-sm text-neutral-300 group-hover:text-white transition-colors">{step.label}</span>
          {index < steps.length - 1 && (
            <ArrowRight className="w-3 h-3 text-neutral-600 ml-1" />
          )}
        </button>
      ))}
    </div>
  );
}

// The answer stays in the HTML while the row is closed; the shared name keeps one row open at a time.
function AccordionTerm({ term, colors }: { term: TopicTerm; colors: { text: string } }) {
  const t = useTranslations("topicPage")

  return (
    <details
      name="key-terms"
      className="group overflow-hidden rounded-xl border border-white/10 transition-colors hover:border-orange-500/30"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-black/80 p-4 transition-colors hover:bg-black/90 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-3">
          <Lightbulb className={`h-5 w-5 flex-shrink-0 ${colors.text}`} aria-hidden="true" />
          <span className={`font-semibold ${colors.text}`}>{term.term}</span>
        </span>
        <ChevronDown
          className="h-5 w-5 flex-shrink-0 text-neutral-400 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="bg-black/60 px-4 pb-4 pt-2">
        <p className="text-neutral-300">{term.shortDefinition}</p>
        {term.slug && (
          <Link
            href={`/learn/glossary/${term.slug}`}
            className="mt-3 inline-flex items-center gap-2 text-sm text-orange-400 transition-colors hover:text-orange-300"
          >
            <span>{t("learnMore")}<span className="sr-only">: {term.term}</span></span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        )}
      </div>
    </details>
  );
}

export function TopicPageClient({ topic, relatedTopics, posts, nextTopic }: Props) {
  const t = useTranslations("topicPage")

  const getTocItems = (topic: TopicHub, hasBlogPosts: boolean) => [
    { label: t("overview"), href: "#overview" },
    { label: t("whyDifferent"), href: "#why-different" },
    { label: t("keyDifferentiators"), href: "#differentiators" },
    { label: t("schema.resourceSections.startHere"), href: "#start-here" },
    { label: t("schema.resourceSections.buildWithIt"), href: "#build-with-it" },
    { label: t("schema.resourceSections.philosophy"), href: "#philosophy" },
    ...(hasBlogPosts ? [{ label: t("recommended.title"), href: "#articles" }] : []),
    ...(topic.visuals.length > 0 ? [{ label: t("visualGuides.title"), href: "#visuals" }] : []),
    { label: t("keyTerms"), href: "#key-terms" },
    ...(topic.relatedQuestions.length > 0 ? [{ label: t("commonQuestions.title"), href: "#questions" }] : []),
    { label: t("relatedTopics"), href: "#related" },
  ];
  const [copied, setCopied] = useState(false);
  const Icon = iconMap[topic.icon] || Code;
  const colors = colorMap[topic.color] || colorMap['orange'];
  const tocItems = getTocItems(topic, posts.length > 0);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTagline = '@BuildOnErgo $ERG';
    const twitterText = `${topic.title}\n${shareUrl} ${shareTagline}`;
    
    // Check if mobile (use navigator.share) or desktop (use Twitter URL directly)
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (isMobile && navigator.share) {
      try {
        await navigator.share({
          title: topic.title,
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

  // Get next topic from related topics if not provided
  const actualNextTopic = nextTopic || (relatedTopics.length > 0 ? relatedTopics[0] : null);

  return (
    <BackgroundWrapper>
      {/* Sticky TOC for wide screens */}
      <StickyTOC items={tocItems} title="On This Page" />

      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          
          {/* Breadcrumbs */}
          <div className="mb-6">
            <Breadcrumbs
              items={[
                { name: t("breadcrumbs.topics"), href: '/topics' },
                { name: topic.title, href: `/topics/${topic.slug}` }
              ]}
            />
          </div>

          {/* Hero Section */}
          <header className="mb-8">
            <div className="flex items-start gap-4 mb-6">
              <div className={`p-4 ${colors.bg} rounded-2xl`}>
                <Icon className={`w-8 h-8 ${colors.text}`} />
              </div>
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {topic.title}
                </h1>
                <p className={`text-lg ${colors.text}`}>
                  {topic.subtitle}
                </p>
              </div>
            </div>

            {/* Share buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                size="sm"
                onClick={handleShare}
                className="bg-orange-500 hover:bg-orange-600 text-black border-orange-500 hover:border-orange-600"
              >
                <Share2 className="w-4 h-4 mr-2" />
                {t("share")}
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy} className="border-white/20 text-neutral-300 hover:text-white">
                {copied ? <><Check className="w-4 h-4 mr-2 text-green-400" />Copied</> : <><Copy className="w-4 h-4 mr-2" />{t("copyLink")}</>}
              </Button>
            </div>
          </header>

          {/* Learning Path Progress */}
          <div>
            <LearningPath colors={colors} />
          </div>

          {/* SECTION 1: Overview (Hero Statement) */}
          <section id="overview" className="mb-10 scroll-mt-24">
            <Card className={`bg-black/80 border ${colors.border} rounded-2xl`}>
              <CardContent className="p-8">
                <div className="flex items-center gap-2 mb-4">
                  <Target className={`w-5 h-5 ${colors.text}`} />
                  <span className="text-sm font-medium text-neutral-400 uppercase tracking-wide">{t("coreIdea")}</span>
                </div>
                <blockquote className="text-2xl md:text-3xl font-bold text-white mb-6 leading-tight">
                  “{topic.heroStatement}”
                </blockquote>
                <p className="text-lg text-neutral-300 leading-relaxed">
                  {topic.introduction}
                </p>
              </CardContent>
            </Card>
          </section>

          {/* SECTION 2: Why Ergo Is Different */}
          <section id="why-different" className="mb-10 scroll-mt-24">
            <Card className="bg-black/60 border border-white/10 rounded-2xl">
              <CardContent className="p-8">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className={`w-5 h-5 ${colors.text}`} />
                  <span className="text-sm font-medium text-neutral-400 uppercase tracking-wide">{t("whyDifferent")}</span>
                </div>
                <p className="text-neutral-300 leading-relaxed">
                  {topic.whatMakesUnique}
                </p>
              </CardContent>
            </Card>
          </section>

          {/* SECTION 3: Key Differentiators */}
          <section id="differentiators" className="mb-10 scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Sparkles className={`w-6 h-6 ${colors.text}`} />
              {t("keyDifferentiators")}
            </h2>
            
            <div className="grid md:grid-cols-2 gap-4">
              {topic.keyDifferentiators.map((diff, index) => (
                <div 
                  key={index} 
                  className="flex items-start gap-3 p-4 bg-black/80 border border-white/10 rounded-xl"
                >
                  <CheckCircle className={`w-5 h-5 ${colors.text} flex-shrink-0 mt-0.5`} />
                  <span className="text-neutral-300">{diff}</span>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 4: Start Here */}
          <section id="start-here" className="mb-10 scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <GraduationCap className={`w-6 h-6 ${colors.text}`} />
              {t("schema.resourceSections.startHere")}
            </h2>
            <p className="text-neutral-400 mb-6">{t("startHere.description")}</p>
            
            <div className="grid md:grid-cols-3 gap-4">
              {topic.startHere.map((resource, index) => (
                <ResourceCard key={index} resource={resource} colors={colors} />
              ))}
            </div>
          </section>

          {/* SECTION 5: Build With It */}
          <section id="build-with-it" className="mb-10 scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Hammer className={`w-6 h-6 ${colors.text}`} />
              {t("schema.resourceSections.buildWithIt")}
            </h2>
            <p className="text-neutral-400 mb-6">{t("buildWithIt.description")}</p>
            
            <div className="grid md:grid-cols-2 gap-4">
              {topic.buildWithIt.map((resource, index) => (
                <ResourceCard key={index} resource={resource} colors={colors} compact />
              ))}
            </div>
          </section>

          {/* SECTION 6: Philosophy */}
          <section id="philosophy" className="mb-10 scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Heart className={`w-6 h-6 ${colors.text}`} />
              {t("philosophy.title")}
            </h2>
            <p className="text-neutral-400 mb-6">{t("philosophy.description")}</p>
            
            <div className="grid md:grid-cols-3 gap-4">
              {topic.philosophy.map((resource, index) => (
                <ResourceCard key={index} resource={resource} colors={colors} />
              ))}
            </div>
          </section>

          {/* SECTION 7: Recommended Reading - Featured Articles */}
          {posts.length > 0 && (
            <section id="articles" className="mb-10 scroll-mt-24">
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                <BookOpen className={`w-6 h-6 ${colors.text}`} />
                {t("recommended.title")}
              </h2>
              <p className="text-neutral-400 mb-6">{t("recommended.description")}</p>
              
              <RelatedPosts posts={posts} />
            </section>
          )}

          {/* SECTION 8: Visual Guides - with image previews */}
          {topic.visuals.length > 0 && (
            <section id="visuals" className="mb-10 scroll-mt-24">
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                <Eye className={`w-6 h-6 ${colors.text}`} />
                {t("visualGuides.title")}
              </h2>
              <p className="text-neutral-400 mb-6">{t("visualGuides.description")}</p>

              <div className="grid md:grid-cols-2 gap-4">
                {topic.visuals.map((resource, index) => (
                  <VisualCard key={index} resource={resource} />
                ))}
              </div>
            </section>
          )}

          {/* SECTION 9: Key Terms (Accordion) */}
          <section id="key-terms" className="mb-10 scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Lightbulb className={`w-6 h-6 ${colors.text}`} />
              {t("keyTerms")}
            </h2>
            <p className="text-neutral-400 mb-6">{t("keyTermsDescription")}</p>
            
            <div className="space-y-3">
              {topic.keyTerms.map((term, index) => (
                <AccordionTerm
                  key={index}
                  term={term}
                  colors={colors}
                />
              ))}
            </div>
          </section>

          {/* SECTION 10: Common Questions */}
          {topic.relatedQuestions.length > 0 && (
            <section id="questions" className="mb-10 scroll-mt-24">
              <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                <HelpCircle className={`w-6 h-6 ${colors.text}`} />
                {t("commonQuestions.title")}
              </h2>
              <p className="text-neutral-400 mb-6">{t("commonQuestions.description")}</p>
              
              <div className="space-y-3">
                {topic.relatedQuestions.map((question, index) => (
                  <QuestionCard key={index} question={question} colors={colors} />
                ))}
              </div>
            </section>
          )}

          {/* SECTION 11: Related Topics */}
          {relatedTopics.length > 0 && (
            <section id="related" className="mb-10 scroll-mt-24">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Layers className={`w-6 h-6 ${colors.text}`} />
                {t("relatedTopics")}
              </h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                {relatedTopics.map((related) => {
                  const RelatedIcon = iconMap[related.icon] || Code;
                  const relatedColors = colorMap[related.color] || colorMap['orange'];
                  
                  return (
                    <Link key={related.slug} href={`/topics/${related.slug}`} className="group block">
                      <Card className={`bg-black/80 border ${relatedColors.border} rounded-2xl hover:border-opacity-60 transition-all`}>
                        <CardContent className="p-5">
                          <div className="flex items-center gap-4">
                            <div className={`p-3 ${relatedColors.bg} rounded-xl`}>
                              <RelatedIcon className={`w-5 h-5 ${relatedColors.text}`} />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold text-white group-hover:text-orange-400 transition-colors">
                                {related.title}
                              </h3>
                              <p className="text-sm text-neutral-400">{related.subtitle}</p>
                            </div>
                            <ArrowRight className={`w-5 h-5 ${relatedColors.text} group-hover:translate-x-1 transition-transform`} />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Consolidated CTA + Next Topic */}
          <section className="mt-12">
            <Card className={`bg-gradient-to-br from-black/90 to-black/70 border ${colors.border} rounded-2xl overflow-hidden`}>
              <CardContent className="p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  {/* Left: CTA */}
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-3">
                      {t("cta.title")}
                    </h3>
                    <p className="text-neutral-300 mb-6">
                      {t("cta.description")}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black">
                        <Link href="/start/community">
                          {t("cta.joinCommunity")}
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" className="border-white/20 text-white hover:bg-white/10">
                        <Link href="/topics">
                          {t("cta.exploreAllTopics")}
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {/* Right: Next Topic */}
                  {actualNextTopic && (
                    <div className="border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
                      <p className="text-sm text-neutral-400 mb-3 uppercase tracking-wide">{t("nextTopic")}</p>
                      <Link href={`/topics/${actualNextTopic.slug}`} className="group block">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 ${colorMap[actualNextTopic.color]?.bg || colors.bg} rounded-xl`}>
                            {(() => {
                              const NextIcon = iconMap[actualNextTopic.icon] || Code;
                              return <NextIcon className={`w-6 h-6 ${colorMap[actualNextTopic.color]?.text || colors.text}`} />;
                            })()}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-white group-hover:text-orange-400 transition-colors">
                              {actualNextTopic.title}
                            </h4>
                            <p className="text-sm text-neutral-400">{actualNextTopic.subtitle}</p>
                          </div>
                          <ArrowRight className="w-5 h-5 text-orange-400 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </section>

        </div>
      </div>
      
      {/* Back to Top button for long page */}
      <BackToTop />
    </BackgroundWrapper>
  );
}

// Resource Card Component
function ResourceCard({ 
  resource, 
  colors, 
  compact = false 
}: { 
  resource: TopicResource; 
  colors: { bg: string; border: string; text: string; gradient: string };
  compact?: boolean;
}) {
  const Icon = resourceTypeIcons[resource.type] || FileText;
  const isExternal = resource.url.startsWith('http');
  const href = resource.url;
  const ResourceLink = href.startsWith("/api/") ? "a" : Link;

  return (
    <ResourceLink
      href={href}
      className="group block"
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
    >
      <Card className="bg-black/80 border border-white/10 rounded-2xl hover:border-orange-500/30 transition-all h-full">
        <CardContent className={compact ? "p-4" : "p-5"}>
          <div className="flex items-start gap-3">
            <div className={`p-2 ${colors.bg} rounded-lg group-hover:bg-orange-500/20 transition-colors`}>
              <Icon className={`w-4 h-4 ${colors.text}`} />
            </div>
            <div className="flex-1 min-w-0">
              {resource.badge && (
                <Badge variant="outline" className={`text-xs mb-2 ${colors.border} ${colors.text}`}>
                  {resource.badge}
                </Badge>
              )}
              <h3 className={`font-medium text-white group-hover:text-orange-400 transition-colors ${compact ? 'text-sm' : ''}`}>
                {resource.title}
              </h3>
              {resource.description && !compact && (
                <p className="text-sm text-neutral-400 mt-1 line-clamp-2">
                  {resource.description}
                </p>
              )}
            </div>
            {isExternal ? (
              <ExternalLink className="w-4 h-4 text-neutral-400 group-hover:text-orange-400 flex-shrink-0" />
            ) : (
              <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-orange-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
            )}
          </div>
        </CardContent>
      </Card>
    </ResourceLink>
  );
}

// Question Card Component
function QuestionCard({ 
  question, 
  colors
}: { 
  question: TopicQuestion; 
  colors: { bg: string; border: string; text: string; gradient: string };
}) {
  return (
    <Link 
      href={question.href}
      className="group block"
    >
      <div className="flex items-center justify-between gap-4 p-4 bg-black/80 border border-white/10 rounded-xl hover:border-orange-500/30 transition-all">
        <div className="flex items-center gap-3">
          <HelpCircle className={`w-5 h-5 ${colors.text}`} />
          <span className="text-white group-hover:text-orange-400 transition-colors">
            {question.question}
          </span>
        </div>
        <ArrowRight className="w-5 h-5 text-neutral-400 group-hover:text-orange-400 group-hover:translate-x-1 transition-all" />
      </div>
    </Link>
  );
}

// Visual Card Component - horizontal with image preview
function VisualCard({ resource }: { resource: TopicResource }) {
  // Extract slug from URL like /infographics/some-slug -> some-slug
  const urlParts = resource.url.split('/');
  const slug = urlParts[urlParts.length - 1];
  const imageUrl = `/infographics/${slug}.avif`;
  
  const href = resource.url;

  return (
    <Link href={href} className="group block">
      <div className="flex items-center gap-4 p-4 rounded-xl border border-white/10 hover:border-orange-500/30 transition-all bg-black/60 hover:bg-black/80">
        {/* Square Image Preview */}
        <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-900">
          <Image
            src={imageUrl}
            alt={resource.title}
            fill
            sizes="80px"
            className="object-cover group-hover:scale-110 transition-transform duration-300"
          />
        </div>
        
        {/* Text Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-white group-hover:text-orange-400 transition-colors line-clamp-1 mb-1">
            {resource.title}
          </h3>
          {resource.description && (
            <p className="text-sm text-neutral-400 line-clamp-2">
              {resource.description}
            </p>
          )}
        </div>
        
        {/* Arrow */}
        <ArrowRight className="w-5 h-5 text-neutral-500 group-hover:text-orange-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
      </div>
    </Link>
  );
}
