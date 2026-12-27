import { useTranslations } from "next-intl"
import { MoreLink, Panel, Section } from "@/components/agents/parts"
import { PublicRuns } from "@/components/agents/public-runs"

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
      <p className="mt-6 max-w-3xl border-l-2 border-orange-500 pl-5 text-lg leading-relaxed text-white">{t("boundary")}</p>
      <MoreLink href="/agent-economy" className="mt-4">{t("more")}</MoreLink>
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

/** What works, what does not, and where the rest of the site starts. */
export function StatusToday() {
  const t = useTranslations("agentHome.status")
  const more = useTranslations("agentHome.more")
  const beyond = useTranslations("architecturePage")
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
      <PublicRuns className="mt-10" />
      <p className="mt-6 flex flex-col items-start gap-x-8 gap-y-1 sm:flex-row sm:flex-wrap">
        <MoreLink href="/agent-economy/status">{t("more")}</MoreLink>
        <MoreLink href="/agent-economy/vs">{more("compare")}</MoreLink>
        <MoreLink href="/agent-economy/projects">{more("projects")}</MoreLink>
        <MoreLink href="/agent-economy/architecture">{beyond("title")}</MoreLink>
        <MoreLink href="/blog">{more("articles")}</MoreLink>
      </p>
    </Section>
  )
}
