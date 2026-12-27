import { ArrowDown, Code2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { GlitchText } from "@/components/animations/glitch-text"
import { ActionLink, MoreLink } from "@/components/agents/parts"
import { TypedEnding } from "./typed-ending"

export function AgentHero() {
  const t = useTranslations("agentHome.hero")
  const start = t("start")
  const endings = [0, 1, 2, 3].map((index) => t(`endings.${index}`))

  return (
    <section className="flex min-h-[calc(100svh-4rem)] items-center px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <p className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-primary sm:text-base">
          <GlitchText text={t("brand")} />
        </p>
        <h1
          aria-label={`${start} ${endings[0]}`}
          className="mt-6 max-w-5xl font-mono text-[clamp(1.25rem,6.45vw,4rem)] font-extrabold leading-[1.12] tracking-tight text-pretty text-white [overflow-wrap:anywhere]"
        >
          <span aria-hidden="true" className="text-orange-500 before:content-['>_']" />
          {start}{" "}
          <TypedEnding endings={endings} />
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-neutral-200 sm:text-xl">{t("text")}</p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <ActionLink href="#try" primary><ArrowDown className="size-4" aria-hidden="true" />{t("try")}</ActionLink>
          <ActionLink href="/build/quickstart"><Code2 className="size-4" aria-hidden="true" />{t("code")}</ActionLink>
        </div>
        <p className="mt-8 flex max-w-2xl flex-wrap items-center gap-x-3 text-neutral-300">
          <span>{t("status")}</span>
          <MoreLink href="/agent-economy/status">{t("statusLink")}</MoreLink>
        </p>
      </div>
    </section>
  )
}
