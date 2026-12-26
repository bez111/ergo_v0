import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"
import {
  ExternalLink,
  Github,
  FileText,
  MessageCircle,
  CheckCircle,
  Clock,
  Beaker,
  Zap,
  Shield,
  Cpu,
  Layers,
  Lock,
  Coins,
  Twitter,
  BookOpen,
  ArrowRight,
  AlertCircle,
} from "lucide-react"
import { FaqList } from "@/components/faq-list"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { AuditStatus, EcosystemProject } from "../_data"
import { RelatedPosts, type PostCard } from "@/components/related-cards"

// Technology icons mapping
const technologyIcons: Record<string, React.ReactNode> = {
  "eUTXO": <Layers className="w-4 h-4" />,
  "ErgoScript": <Cpu className="w-4 h-4" />,
  "Sigma Protocols": <Shield className="w-4 h-4" />,
  "Oracle Pools": <Zap className="w-4 h-4" />,
  "Privacy Features": <Lock className="w-4 h-4" />,
  "Native Tokens": <Coins className="w-4 h-4" />,
  "NiPoPoWs": <Layers className="w-4 h-4" />,
  "Babel Fees": <Coins className="w-4 h-4" />,
  "Autolykos": <Cpu className="w-4 h-4" />,
}

// Technology to page mapping
const technologyLinks: Record<string, string> = {
  "eUTXO": "/technology/eutxo-model",
  "ErgoScript": "/technology/ergoscript",
  "Sigma Protocols": "/technology/privacy-features",
  "Oracle Pools": "/technology/oracle-pools",
  "Privacy Features": "/technology/privacy-features",
  "Native Tokens": "/technology/native-tokens",
  "NiPoPoWs": "/technology/nipopows",
  "Babel Fees": "/blog/babel-fees",
  "Autolykos": "/technology/secure-pow",
}

const AUDIT_COLOR: Record<AuditStatus, string> = {
  "audited": "text-green-400",
  "partial-audit": "text-yellow-400",
  "not-audited": "text-red-400",
  "unknown": "text-neutral-400",
}

interface ProjectClientProps {
  project: EcosystemProject
  categoryLabel: string
  posts: PostCard[]
  relatedProjects: Pick<EcosystemProject, "slug" | "name" | "description" | "status">[]
}

export default function ProjectClient({ project, categoryLabel, posts, relatedProjects }: ProjectClientProps) {
  const t = useTranslations('ecosystem.projectPage')

  const statusConfig = {
    OPERATIONAL: { 
      label: t('status.operational'), 
      color: "bg-green-500/20 text-green-400 border-green-500/30",
      icon: <CheckCircle className="w-4 h-4" />
    },
    TESTING: { 
      label: t('status.testing'), 
      color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      icon: <Clock className="w-4 h-4" />
    },
    PROTOTYPE: { 
      label: t('status.prototype'), 
      color: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      icon: <Beaker className="w-4 h-4" />
    },
    NOT_OPERATING: {
      label: t('status.notOperating'),
      color: "bg-red-500/20 text-red-400 border-red-500/30",
      icon: <Beaker className="w-4 h-4" />
    },
    SUNSET: {
      label: t('status.sunset'),
      color: "bg-red-500/20 text-red-400 border-red-500/30",
      icon: <AlertCircle className="w-4 h-4" />
    },
  }

  const tCheck = useTranslations('ecosystemClient.check')
  const wasChecked = [project.lastVerified, project.verificationSource, project.verificationStatus, project.auditStatus, project.fundsAtRisk].some((fact) => fact !== undefined)
  const source = project.verificationSource ?? "unknown"
  const audit = project.auditStatus ?? "unknown"
  const checks = {
    "ok": { value: t('verification.results.ok'), color: "text-green-400" },
    "redirect": { value: t('verification.results.redirect'), color: "text-yellow-400" },
    "js-only": { value: tCheck('script'), color: "text-yellow-400" },
    "site-down": { value: tCheck('down'), color: "text-red-400" },
    "404": { value: tCheck('gone'), color: "text-red-400" },
    "sunset-notice": { value: tCheck('sunset'), color: "text-red-400" },
    "not-checked": { value: t('verification.results.not-checked'), color: "text-neutral-400" },
  }
  const funds =
    project.fundsAtRisk === undefined ? { value: t('verification.audits.unknown'), color: "text-neutral-400" }
    : project.fundsAtRisk ? { value: t('verification.fundsYes'), color: "text-yellow-400" }
    : { value: t('verification.fundsNo'), color: "text-green-400" }

  const breadcrumbs = [
    { name: t('breadcrumbs.ecosystem'), href: "/ecosystem" },
    { name: project.name, href: `/ecosystem/${project.slug}` },
  ]

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <Breadcrumbs items={breadcrumbs} className="mb-6" />

          {/* Hero Section */}
          <header className="mb-12">
            <div className="flex flex-wrap items-start gap-4 mb-6">
              {/* Title and Badges (icon removed for cleaner headings) */}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
                    {project.name}
                  </h1>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {(() => {
                    const status = statusConfig[project.status]
                    return (
                      <Badge
                        variant="outline"
                        className={`${status?.color ?? "bg-neutral-800 text-neutral-300 border-neutral-700"} flex items-center gap-1.5`}
                      >
                        {status?.icon ?? <CheckCircle className="w-4 h-4" />}
                        {status?.label ?? project.status}
                      </Badge>
                    )
                  })()}
                  <Badge 
                    variant="outline" 
                    className="bg-orange-500/20 text-orange-400 border-orange-500/30"
                  >
                    {categoryLabel}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {project.url && project.url !== "#" && (
                <Button
                  asChild
                  size="sm"
                  className="bg-orange-500 hover:bg-orange-600 text-black border-orange-500 hover:border-orange-600"
                >
                  <a href={project.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    {t('buttons.visitProject')}
                  </a>
                </Button>
              )}
              {project.github && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-white/20 text-neutral-300 hover:text-white"
                >
                  <a href={project.github} target="_blank" rel="noopener noreferrer">
                    <Github className="w-4 h-4 mr-2" />
                    {t('buttons.github')}
                  </a>
                </Button>
              )}
              {project.twitter && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-white/20 text-neutral-300 hover:text-white"
                >
                  <a href={project.twitter} target="_blank" rel="noopener noreferrer">
                    <Twitter className="w-4 h-4 mr-2" />
                    {t('buttons.twitter')}
                  </a>
                </Button>
              )}
              {project.docs && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-white/20 text-neutral-300 hover:text-white"
                >
                  <a href={project.docs} target="_blank" rel="noopener noreferrer">
                    <FileText className="w-4 h-4 mr-2" />
                    {t('buttons.docs')}
                  </a>
                </Button>
              )}
              {project.discord && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-white/20 text-neutral-300 hover:text-white"
                >
                  <a href={project.discord} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    {t('buttons.community')}
                  </a>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                asChild
                className="text-neutral-400 hover:text-white sm:hidden"
              >
                <Link href="/ecosystem">
                  {t('buttons.backToEcosystem')}
                </Link>
              </Button>
            </div>

            {/* Description */}
            <p className="text-lg sm:text-xl text-gray-300 leading-relaxed">
              {project.description}
            </p>

            {/* How and when the entry was checked, so that "Verified" can be judged. */}
            {wasChecked && (
              <div className="mt-6 rounded-xl border border-neutral-800 bg-neutral-900/40 p-4">
                <h2 className="sr-only">{t('verification.title')}</h2>
                <dl className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-5">
                  {[
                    { name: t('verification.verified'), value: project.lastVerified ?? "—", color: "text-neutral-200" },
                    { name: t('verification.source'), value: t(`verification.sources.${source}`), color: "text-neutral-200" },
                    { name: t('verification.result'), ...checks[project.verificationStatus ?? "not-checked"] },
                    { name: t('verification.audit'), value: t(`verification.audits.${audit}`), color: AUDIT_COLOR[audit] },
                    { name: t('verification.funds'), ...funds },
                  ].map(({ name, value, color }) => (
                    <div key={name}>
                      <dt className="mb-1 font-mono uppercase tracking-wider text-neutral-400">{name}</dt>
                      <dd className={color}>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </header>

          {/* Extended Description for SEO */}
          {project.longDescription && (
            <section className="mb-12">
              <div className="prose prose-invert prose-lg max-w-none">
                {project.longDescription.split('\n\n').map((paragraph, index) => (
                  <p key={`para-${index}`} className="text-gray-300 leading-relaxed mb-4">
                    {paragraph.trim()}
                  </p>
                ))}
              </div>
            </section>
          )}

          {/* Features */}
          {project.features && project.features.length > 0 && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6">{t('sections.keyFeatures')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-3 p-4 bg-black rounded-2xl border border-white/10"
                  >
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span className="text-gray-200">{feature}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Technologies Used */}
          {project.technologies && project.technologies.length > 0 && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6">{t('sections.builtWith')}</h2>
              <div className="flex flex-wrap gap-3">
                {project.technologies.map((tech) => {
                  const link = technologyLinks[tech]
                  const icon = technologyIcons[tech] || <Cpu className="w-4 h-4" />
                  
                  if (link) {
                    return (
                      <Link
                        key={tech}
                        href={link}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 rounded-xl border border-orange-500/20 transition-colors"
                      >
                        {icon}
                        {tech}
                      </Link>
                    )
                  }
                  
                  return (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 text-gray-300 rounded-xl border border-white/10"
                    >
                      {icon}
                      {tech}
                    </span>
                  )
                })}
              </div>
            </section>
          )}

          {/* Related Blog Posts */}
          {posts.length > 0 && (
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-orange-400" />
                  {t('sections.relatedArticles')}
                </h2>
                <Link 
                  href="/blog" 
                  className="text-orange-400 hover:text-orange-300 text-sm flex items-center gap-1"
                >
                  {t('sections.viewAll')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <RelatedPosts posts={posts} />
            </section>
          )}

          {/* FAQ Section */}
          {project.faq && project.faq.length > 0 && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6">{t('sections.faq')}</h2>
              <div className="space-y-3">
                <FaqList items={project.faq} />
              </div>
            </section>
          )}

          {/* Related Projects */}
          {relatedProjects.length > 0 && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6">
                {t('sections.relatedProjects', { category: categoryLabel })}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedProjects.map((related) => (
                  <Link
                    key={related.slug}
                    href={`/ecosystem/${related.slug}`}
                    className="group"
                  >
                    <Card className="h-full bg-black border border-white/10 hover:bg-black/95 hover:border-orange-500/30 transition-all">
                      <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-3 text-white group-hover:text-orange-400 transition-colors">
                          {related.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-400 text-sm line-clamp-2">
                          {related.description}
                        </p>
                        <div className="mt-3">
                          {(() => {
                            const status = statusConfig[related.status]
                            return (
                              <Badge
                                variant="outline"
                                className={status?.color ?? "bg-neutral-800 text-neutral-300 border-neutral-700"}
                              >
                                {status?.label ?? related.status}
                              </Badge>
                            )
                          })()}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* CTA */}
          <div>
            <FinalCTASimple 
              title={t('cta.title')}
              description={t('cta.description')}
            />
          </div>
        </div>
      </div>
    </BackgroundWrapper>
  )
}
