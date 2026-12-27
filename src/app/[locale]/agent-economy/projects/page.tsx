import type { Metadata } from "next"
import { AgentPage, MoreLink, Panel, Section } from "@/components/agents/parts"
import { agentProjects, projectsChecked } from "@/data/agent-projects"
import { agentPageMetadata } from "@/lib/seo/agent-page"

const PATH = "/agent-economy/projects"
const STAGES = { "main network": "Main network", "test network": "Test network", "in development": "In development", library: "Library or tool" }

type Params = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale } = await params
  return agentPageMetadata({
    path: PATH,
    locale,
    title: "Projects for AI agents on the Ergo blockchain",
    description: "Marketplaces, payments, runtimes and libraries for AI agents on Ergo: what each project does, how far it is, and how we checked it.",
  })
}

const day = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

export default function ProjectsPage() {
  return (
    <AgentPage
      crumb="Projects"
      path={PATH}
      title="Who builds for AI agents on Ergo"
      intro={<>What each project does and how far it is. We looked at their code, their sites and the blockchain on {day(projectsChecked)}. Being on this list is not a recommendation: look for yourself before you send money anywhere.</>}
    >
      <Section title="The projects">
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          {agentProjects.map((project) => (
            <li key={project.slug}>
              <Panel className="flex h-full flex-col" title={project.name}>
                <p className="text-sm text-orange-300">{STAGES[project.stage]}{project.ours && ". Made by the author of this site."}</p>
                <p className="mt-3 text-neutral-100">{project.what}</p>
                <p className="mt-3 text-neutral-400">{project.state}</p>
                <p className="mt-3 flex flex-wrap gap-x-6">
                  {project.url !== project.code && <MoreLink href={project.url}>About it<span className="sr-only">: {project.name}</span></MoreLink>}
                  <MoreLink href={project.code}>Code<span className="sr-only"> of {project.name}</span></MoreLink>
                  {project.proof && <MoreLink href={project.proof.url}>{project.proof.label}<span className="sr-only"> of {project.name}</span></MoreLink>}
                </p>
              </Panel>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Something is missing or has changed?" text="Tell us and we will look at it: write to the community, or open an issue in the code of this site.">
        <p className="flex flex-wrap gap-x-8">
          <MoreLink href="https://t.me/ergoplatform">Telegram</MoreLink>
          <MoreLink href="https://github.com/bez111/ergo_v0/issues">GitHub</MoreLink>
        </p>
      </Section>
    </AgentPage>
  )
}
