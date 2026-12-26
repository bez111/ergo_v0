import { useTranslations } from "next-intl"

import { projects, type EcosystemProject } from "@/app/[locale]/ecosystem/_data"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

const statusStyle: Record<EcosystemProject["status"], { label: string; className: string }> = {
  OPERATIONAL: { label: "operational", className: "border-green-500/30 bg-green-500/10 text-green-400" },
  TESTING: { label: "testing", className: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400" },
  PROTOTYPE: { label: "prototype", className: "border-orange-500/30 bg-orange-500/10 text-orange-400" },
  NOT_OPERATING: { label: "notOperating", className: "border-red-500/30 bg-red-500/10 text-red-400" },
  SUNSET: { label: "sunset", className: "border-red-500/30 bg-red-500/10 text-red-400" },
}

/** Project cards from the ecosystem registry, so that every page shows the same status for a project. */
export function EcosystemRegistryCards({ items, slugs = [] }: { items?: EcosystemProject[]; slugs?: string[] }) {
  const tStatus = useTranslations("ecosystem.projectPage.status")
  const tProjects = useTranslations("ecosystemProjects")
  const list = items ?? projects.filter((project) => slugs.includes(project.slug))

  return (
    <ul className={cn("grid gap-4", list.length > 1 && "md:grid-cols-2", list.length > 2 && "lg:grid-cols-3")}>
      {list.map((project) => {
        const status = statusStyle[project.status]
        return (
          <li key={project.slug}>
            <Link
              href={`/ecosystem/${project.slug}`}
              className="flex h-full flex-col rounded-xl border border-gray-800 bg-black/60 p-5 text-left transition-colors hover:border-orange-500/50"
            >
              <span className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-lg font-semibold text-white">{project.name}</span>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${status.className}`}>
                  {tStatus(status.label)}
                </span>
              </span>
              <span className="text-sm leading-relaxed text-gray-400">
                {tProjects.has(`${project.slug}.description`) ? tProjects(`${project.slug}.description`) : project.description}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
