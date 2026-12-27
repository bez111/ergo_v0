import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getMessages, getTranslations } from 'next-intl/server'
import { projects, getRelatedProjects, techToBlogTagMapping } from "../_data"
import { relatedPosts } from "@/lib/related-content"
import { getLocalizedProjectBySlug, type EcosystemTranslations } from "../ecosystem-i18n"
import ProjectClient from "./ProjectClient"
import { createHubMetadata, createSoftwareAppSchema, describe } from "@/lib/seo"
import { renderSchemaScripts } from "@/components/seo/SEOSchemas"
import { selectPrebuildParams } from "@/lib/build-surface"

async function projectTranslations(locale: string): Promise<EcosystemTranslations | undefined> {
  if (locale === "en") return undefined
  return (await getMessages({ locale }) as { ecosystemData?: EcosystemTranslations }).ecosystemData
}

/** "TOOLS" is short for developer tools; the other names are the same as in the filters of the list. */
function categoryName(t: (key: string) => string, category: string): string {
  return t(category === "TOOLS" ? "sections.tools" : `filters.${category.toLowerCase()}`)
}

// Generate static params for all projects
export async function generateStaticParams() {
  return selectPrebuildParams("ecosystem", projects, (project) => ({ slug: project.slug }))
}

// Generate metadata for each project
export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params
  
  // Get translations for non-English locales
  const project = getLocalizedProjectBySlug(slug, await projectTranslations(locale))
  
  if (!project) {
    return { title: "Project Not Found | Ergo Ecosystem" }
  }

  const t = await getTranslations({ locale, namespace: "ecosystem" })
  const categoryLabel = categoryName(t, project.category)
  return createHubMetadata(
    `/ecosystem/${project.slug}`,
    t("projectPage.seoTitle", { name: project.name, category: categoryLabel }),
    describe(project.longDescription ?? project.description),
    "/og/hubs/ecosystem.jpg",
    [
      project.name,
      categoryLabel,
      "Ergo",
      "Blockchain",
      "dApp",
      ...(project.technologies || []),
      ...(project.features || []).slice(0, 5),
    ],
    locale,
  )
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params
  
  // Get translations for non-English locales
  const translations = await projectTranslations(locale)
  const project = getLocalizedProjectBySlug(slug, translations)

  if (!project) {
    notFound()
  }

  const categoryLabel = categoryName(await getTranslations({ locale, namespace: "ecosystem" }), project.category)

  // SoftwareApplication schema
  const softwareAppSchema = createSoftwareAppSchema({
    name: project.name,
    description: project.description,
    applicationCategory: project.category === "DEFI" || project.category === "WALLETS" ? "FinanceApplication" :
                         project.category === "GAMING" ? "GameApplication" :
                         project.category === "TOOLS" ? "DeveloperApplication" : "WebApplication",
    operatingSystem: "Web, Windows, macOS, Linux, iOS, Android",
    url: project.url !== "#" ? project.url : undefined,
  })

  const schemas = [
    softwareAppSchema,
  ]

  return (
    <>
      {renderSchemaScripts(schemas)}
      <ProjectClient
          project={project}
          categoryLabel={categoryLabel}
          posts={relatedPosts([
            ...(project.relatedTags ?? []),
            ...(project.technologies ?? []).flatMap((name) => techToBlogTagMapping[name] ?? []),
          ], 4)}
          relatedProjects={getRelatedProjects(project, 4).map((item) => {
            const { slug, name, description, status } = getLocalizedProjectBySlug(item.slug, translations) ?? item
            return { slug, name, description, status }
          })}
        />
    </>
  )
}
