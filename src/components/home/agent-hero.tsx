import { ArrowDown, Code2 } from "lucide-react"
import { useTranslations } from "next-intl"
import { GlitchText } from "@/components/animations/glitch-text"
import { ActionLink, MoreLink } from "@/components/agents/parts"
import { KeepClear } from "@/components/sage/keep-clear"
import recorded from "../../../examples/pay-on-acceptance/recorded.json"
import { HeroExample } from "./hero-example"

/** The page wraps it in <ClientMessages pick={["jobDemo"]}> for the example on the right. */
export function AgentHero() {
  const t = useTranslations("agentHome.hero")

  return (
    <section className="flex min-h-[calc(100svh-4rem)] items-center px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div>
          <p className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-primary sm:text-base">
            <GlitchText text={t("brand")} />
          </p>
          <h1 className="mt-6 font-mono text-[clamp(1.25rem,6.45vw,3.25rem)] font-extrabold leading-[1.12] tracking-tight text-pretty text-white [overflow-wrap:anywhere] lg:text-[2.6rem] xl:text-[3.1rem]">
            <span aria-hidden="true" className="text-orange-500 before:content-['>_']" />
            {t("start")} <span className="text-orange-400">{t("end")}</span>
            <span aria-hidden="true" className="text-orange-500 before:content-['\_'] motion-safe:animate-pulse" />
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-neutral-200 sm:text-xl">{t("text")}</p>
          <KeepClear className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ActionLink href="#try" primary><ArrowDown className="size-4 shrink-0" aria-hidden="true" />{t("try")}</ActionLink>
            <ActionLink href="/build/quickstart"><Code2 className="size-4 shrink-0" aria-hidden="true" />{t("code")}</ActionLink>
          </KeepClear>
          <p className="mt-8 flex max-w-2xl flex-wrap items-center gap-x-3 text-neutral-300">
            <span>{t("status")}</span>
            <MoreLink href="/agent-economy/status">{t("statusLink")}</MoreLink>
          </p>
        </div>
        {/* On a smaller screen the full version follows right below. */}
        <div className="hidden lg:block">
          <HeroExample title={t("example")} pays={recorded.beforeDeadline.pay} />
        </div>
      </div>
    </section>
  )
}
