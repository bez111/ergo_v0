import { useLocale, useTranslations } from "next-intl"
import { MoreLink, Panel } from "@/components/agents/parts"
import { publicRuns, testnetTransaction } from "@/data/pay-on-acceptance-runs"
import { longDate } from "@/lib/long-date"

const ENDINGS = [["accepted", "payment"], ["missed", "refund"]] as const

/** The jobs that anybody can check on the test network. Shows nothing until there is one, unless "invite" is set. */
export function PublicRuns({ className, invite }: {
  className?: string
  /** Say that there is no run yet and lead to the command that makes one. */
  invite?: true
}) {
  const t = useTranslations("publicRuns")
  const locale = useLocale()
  const runs = ENDINGS.flatMap(([kind, end]) => (publicRuns[kind] ? [{ kind, end, run: publicRuns[kind] }] : []))

  if (!runs.length) {
    return invite ? (
      <div className={className}>
        <p>{t("none")}</p>
        <MoreLink href="/build/quickstart#testnet">npm run testnet</MoreLink>
      </div>
    ) : null
  }

  return (
    <div className={className}>
      <h3 className="text-2xl font-bold leading-snug text-white">{t("title")}</h3>
      <ul className="mt-5 grid gap-4 md:grid-cols-2 md:gap-6">
        {runs.map(({ kind, end, run }) => (
          <li key={kind}>
            <Panel className="h-full" title={t(kind)}>
              <ol className="list-inside list-decimal marker:font-mono marker:text-orange-400">
                <li><MoreLink href={testnetTransaction(run.lock)}>{t("lock")}</MoreLink></li>
                <li><MoreLink href={testnetTransaction(run.end)}>{t(end)}</MoreLink></li>
              </ol>
            </Panel>
          </li>
        ))}
      </ul>
      <p className="mt-5 max-w-3xl leading-relaxed text-neutral-300">{t("about", { date: longDate(runs[0].run.date, locale) })}</p>
    </div>
  )
}
