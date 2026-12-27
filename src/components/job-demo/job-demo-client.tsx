"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { Bot, Check, FileLock2, Play, TriangleAlert, User, X } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import { KeepClear } from "@/components/sage/keep-clear"
import { useAnalytics } from "@/hooks/use-analytics"
import { cn } from "@/lib/utils"
import type { Action, Choice } from "./run-contract"

/** What the contract answers to every choice, recorded by examples/pay-on-acceptance/record.mjs. */
export interface Answers {
  /** One answer for every group of reviewers: bit 0 of the index is the first reviewer, bit 2 the third. */
  pay: boolean[]
  elsewhere: boolean[]
  refund: boolean
}

const ACTIONS = ["pay", "elsewhere", "refund"] as const satisfies readonly Action[]
const PROGRAM = 1 // The second reviewer is the checking program.
const REPORT = "https://github.com/bez111/ergo_v0/issues/new?title=The%20demo%20and%20the%20contract%20give%20different%20answers"

const option =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-white/15 bg-black/60 px-4 py-2.5 text-neutral-200 transition-colors hover:border-orange-400/60 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-500/10 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-orange-300"

export function JobDemoClient({ before, after, contract }: { before: Answers; after: Answers; contract: ReactNode }) {
  const t = useTranslations("jobDemo")
  const format = useFormatter()
  const { sendEvent } = useAnalytics()
  const id = useId()
  const [accepted, setAccepted] = useState<boolean[]>([true, false, false])
  const [late, setLate] = useState(false)
  const [action, setAction] = useState<Action>("pay")
  // A number is the time that the contract engine took to give the same answer.
  const [engine, setEngine] = useState<"idle" | "running" | "failed" | "differs" | number>("idle")
  const attempt = useRef(0)
  const told = useRef(new Set<string>())

  const answers = late ? after : before
  const group = accepted.reduce((bits, yes, index) => bits | (yes ? 1 << index : 0), 0)
  const allowed = action === "refund" ? answers.refund : answers[action][group]
  const count = accepted.filter(Boolean).length
  const result = action === "refund" ? (allowed ? "refunded" : "early")
    : action === "elsewhere" ? "elsewhere"
    : allowed ? "paid" : late ? "late" : count ? "one" : "none"
  const holder = result === "paid" ? "agent" : result === "refunded" ? "you" : "contract"
  const differs = engine === "differs"

  /** Reports a step of the visitor once per visit of the page. */
  function report(action: string) {
    if (told.current.has(action)) return
    told.current.add(action)
    sendEvent({ action })
  }

  function choose(change: () => void) {
    attempt.current += 1
    setEngine("idle")
    change()
    report("job_demo_start")
  }

  useEffect(() => {
    // The demo starts with one vote, so a payment is always the visitor's own doing.
    if (result === "paid") report("job_demo_payout")
    // eslint-disable-next-line react-hooks/exhaustive-deps -- "report" keeps its memory in a ref
  }, [result])

  async function run() {
    const current = ++attempt.current
    const choice: Choice = { action, accepted, late }
    setEngine("running")
    sendEvent({ action: "job_demo_run" })
    let outcome: typeof engine
    try {
      const { runContract } = await import("./run-contract")
      const answer = await runContract(choice)
      outcome = answer.allowed === allowed ? answer.milliseconds : "differs"
    } catch (error) {
      console.error(error)
      outcome = "failed"
    }
    sendEvent({ action: typeof outcome === "number" ? "job_demo_run_same" : `job_demo_run_${outcome}` })
    if (current === attempt.current) setEngine(outcome)
  }

  const Mark = differs ? TriangleAlert : allowed ? Check : X
  return (
    <KeepClear className="grid gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-0">
      <div className="space-y-6 lg:row-span-2">
        <fieldset>
          <legend className="mb-3 font-semibold text-white">{t("who")}</legend>
          <div className="grid gap-2">
            {accepted.map((checked, index) => (
              <label key={index} className={option}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => choose(() => setAccepted(accepted.map((value, other) => (other === index ? !value : value))))}
                  className="size-5 shrink-0 accent-orange-500"
                />
                {t(`reviewers.${index}`)}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 font-semibold text-white">{t("when")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {[false, true].map((value) => (
              <label key={String(value)} className={option}>
                <input type="radio" name={`${id}-when`} checked={late === value} onChange={() => choose(() => setLate(value))} className="size-5 shrink-0 accent-orange-500" />
                {t(value ? "after" : "before")}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 font-semibold text-white">{t("ask")}</legend>
          <div className="grid gap-2">
            {ACTIONS.map((value) => (
              <label key={value} className={option}>
                <input type="radio" name={`${id}-ask`} checked={action === value} onChange={() => choose(() => setAction(value))} className="size-5 shrink-0 accent-orange-500" />
                {t(`actions.${value}`)}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* On a phone the answer stands above the choices and stays in view while they are made. */}
      <div className="z-10 rounded-2xl border border-white/15 bg-neutral-950 p-4 shadow-[0_12px_32px_rgba(0,0,0,0.7)] max-lg:order-first sm:p-7 lg:rounded-b-none lg:border-b-0 lg:shadow-none [@media(min-height:600px)]:max-lg:sticky [@media(min-height:600px)]:max-lg:top-[4.5rem]">
        <Money holder={holder} labels={{ you: t("holders.you"), contract: t("holders.contract"), agent: t("holders.agent") }} />

        <div className="mt-4 sm:mt-7 sm:border-t sm:border-white/10 sm:pt-6 lg:min-h-[13rem]" role="status">
          <p className="hidden font-mono text-sm text-neutral-400 sm:block">
            <span aria-hidden="true" className="text-orange-500">&gt;&nbsp;</span>{t("answer")}
          </p>
          <p data-result={differs ? "differs" : result} className={cn("flex items-center gap-2 text-xl font-extrabold leading-tight sm:mt-2 sm:gap-3 sm:text-3xl", differs ? "text-red-300" : allowed ? "text-green-400" : "text-orange-300")}>
            <Mark className="size-6 shrink-0 sm:size-7" aria-hidden="true" />
            {differs ? t("differs.title") : t(`results.${result}.title`)}
          </p>
          <p className="mt-1.5 leading-relaxed text-neutral-200 sm:mt-3 sm:text-lg">{differs ? t("differs.text") : t(`results.${result}.text`)}</p>
          {result === "paid" && !accepted[PROGRAM] && !differs && <p className="mt-2 leading-relaxed text-neutral-400">{t("withoutProgram")}</p>}
        </div>
      </div>

      <div className="rounded-2xl border border-white/15 bg-neutral-950 p-5 sm:px-7 lg:rounded-t-none">
        <div className="text-sm leading-relaxed text-neutral-400">
          <p>{t("recorded")}</p>
          <button
            type="button"
            onClick={run}
            disabled={engine === "running"}
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-orange-500/55 px-4 py-2 text-sm font-semibold text-orange-300 transition-colors hover:border-orange-400 hover:bg-orange-500/10 hover:text-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 disabled:opacity-60"
          >
            <Play className="size-4" aria-hidden="true" />
            {engine === "running" ? t("running") : t("run")}
          </button>
          <p role="status" data-engine={typeof engine === "number" ? "done" : engine} className="mt-3 min-h-[3lh] sm:min-h-[2lh]">
            {typeof engine === "number"
              ? t("same", { time: format.number(Math.max(1, Math.round(engine)), { style: "unit", unit: "millisecond" }) })
              : engine === "failed" ? t("failed")
              : differs ? <a href={REPORT} target="_blank" rel="noopener noreferrer" className="font-semibold text-orange-300 underline underline-offset-4 hover:text-orange-100">{t("differs.report")}</a>
              : t("runHint")}
          </p>
        </div>
      </div>

      <details className="group rounded-2xl border border-white/10 bg-black/80 lg:col-span-2 lg:mt-6">
        <summary className="flex min-h-14 cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl px-5 py-3 font-semibold text-white focus-visible:outline-2 focus-visible:outline-orange-300 [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="text-orange-400 transition-transform group-open:rotate-90">&#9656;</span>
          {t("contract")}
          <span className="font-normal text-neutral-400">{t("contractHint")}</span>
        </summary>
        <div className="px-3 pb-3 sm:px-5 sm:pb-5">{contract}</div>
      </details>
    </KeepClear>
  )
}

/** Shows who has the money at the moment. */
function Money({ holder, labels }: { holder: "you" | "contract" | "agent"; labels: Record<"you" | "contract" | "agent", string> }) {
  const places = [["you", User], ["contract", FileLock2], ["agent", Bot]] as const
  return (
    <ul className="grid grid-cols-3 gap-2 text-center sm:gap-3">
      {places.map(([place, Icon]) => {
        const has = place === holder
        return (
          <li key={place} className={cn("flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5 transition-colors sm:gap-2 sm:py-4", has ? "border-orange-500 bg-orange-500/10" : "border-white/10")}>
            <Icon className={cn("size-5 sm:size-6", has ? "text-orange-300" : "text-neutral-500")} aria-hidden="true" />
            <span className="text-sm font-semibold text-white">{labels[place]}</span>
            <span className={cn("font-mono text-sm", has ? "font-bold text-orange-300" : "text-neutral-400")}>{has ? "1 ERG" : "0"}</span>
          </li>
        )
      })}
    </ul>
  )
}
