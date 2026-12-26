import { useTranslations } from "next-intl"
import { MoreLink, Panel, Section } from "@/components/agents/parts"
import { agentProjects } from "@/data/agent-projects"
import { cn } from "@/lib/utils"

export function HowItWorks() {
  const t = useTranslations("agentHome.how")
  return (
    <Section title={t("title")}>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
        {[0, 1, 2].map((step) => (
          <li key={step}>
            <Panel className="h-full" title={<><span className="mr-2 font-mono text-orange-400">{step + 1}.</span>{t(`steps.${step}.title`)}</>}>
              {t(`steps.${step}.text`)}
            </Panel>
          </li>
        ))}
      </ol>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">{t("reviewers")}</p>
      <MoreLink href="/agent-economy" className="mt-3">{t("more")}</MoreLink>
    </Section>
  )
}

export function UseCases() {
  const t = useTranslations("agentHome.uses")
  return (
    <Section title={t("title")}>
      <ul className="grid gap-4 sm:grid-cols-2 md:gap-6">
        {[0, 1, 2, 3].map((item) => (
          <li key={item}><Panel className="h-full" title={t(`items.${item}.title`)}>{t(`items.${item}.text`)}</Panel></li>
        ))}
      </ul>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">{t("note")}</p>
    </Section>
  )
}

export function WhyErgoBlockchain() {
  const t = useTranslations("agentHome.why")
  return (
    <Section title={t("title")}>
      <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="border-l-2 border-orange-500/60 pl-5">
            <dt className="text-xl font-bold leading-snug text-white">{t(`items.${item}.title`)}</dt>
            <dd className="mt-2 text-lg leading-relaxed text-neutral-300">{t(`items.${item}.text`)}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

export function PaymentComparison() {
  const t = useTranslations("agentHome.compare")
  const ways = [["x402", "x402"], ["erc8183", "ERC-8183"], ["ergo", t("contract")]] as const
  const rows = ["for", "decides", "moves", "bad", "state"] as const
  return (
    <Section title={t("title")}>
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-x-6">
        {ways.map(([way, name]) => (
          // On a wide screen the three columns share their rows, so that the same question stands at the same height.
          <div key={way} className={cn("space-y-4 rounded-2xl border bg-black/80 p-5 sm:p-6 lg:row-span-6 lg:grid lg:grid-rows-subgrid lg:gap-y-4 lg:space-y-0", way === "ergo" ? "border-orange-500/60" : "border-white/10")}>
            <h3 className="text-xl font-bold text-white">{name}</h3>
            <dl className="space-y-4 lg:contents">
              {rows.map((row) => (
                <div key={row}>
                  <dt className="text-sm text-neutral-400">{t(`rows.${row}`)}</dt>
                  <dd className="leading-relaxed text-neutral-100">{t(`${way}.${row}`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <MoreLink href="/agent-economy/vs" className="mt-6">{t("more")}</MoreLink>
    </Section>
  )
}

export function StatusToday() {
  const t = useTranslations("agentHome.status")
  const groups = [["works", 3, "border-green-500/50"], ["next", 2, "border-orange-500/50"], ["later", 1, "border-white/15"]] as const
  return (
    <Section title={t("title")}>
      <div className="grid gap-4 md:grid-cols-3 md:gap-6">
        {groups.map(([group, size, border]) => (
          <Panel key={group} title={t(group)} className={border}>
            <ul className="space-y-3">
              {Array.from({ length: size }, (_, item) => <li key={item}>{t(`${group}Items.${item}`)}</li>)}
            </ul>
          </Panel>
        ))}
      </div>
      <MoreLink href="/agent-economy/status" className="mt-6">{t("more")}</MoreLink>
    </Section>
  )
}

export function AgentProjects() {
  const t = useTranslations("agentHome.projects")
  const shown = ["agenticaihome", "use-x402", "celaut", "ergo-mcp"] as const
  return (
    <Section title={t("title")} text={t("text")}>
      <ul className="grid gap-4 sm:grid-cols-2 md:gap-6">
        {shown.map((slug) => {
          const project = agentProjects.find((item) => item.slug === slug)!
          return (
            <li key={slug}>
              <Panel className="h-full" title={<MoreLink href={project.url} className="min-h-0">{project.name}</MoreLink>}>
                {t(`items.${slug}`)}
              </Panel>
            </li>
          )
        })}
      </ul>
      <MoreLink href="/agent-economy/projects" className="mt-6">{t("more")}</MoreLink>
    </Section>
  )
}
