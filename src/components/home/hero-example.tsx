"use client"

import { useRef, useState } from "react"
import { Bot, Check, FileLock2, User, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useAnalytics } from "@/hooks/use-analytics"
import { cn } from "@/lib/utils"

const PLACES = [["you", User], ["contract", FileLock2], ["agent", Bot]] as const

/** The rule of the contract in one move: with the second vote the money goes to the agent. */
export function HeroExample({ title, pays }: {
  title: string
  /** The recorded answers of the contract, one for every group of reviewers. */
  pays: readonly boolean[]
}) {
  const t = useTranslations("jobDemo")
  const { sendEvent } = useAnalytics()
  const told = useRef(false)
  const [votes, setVotes] = useState([true, false, false])
  const paid = pays[votes.reduce((bits, yes, index) => bits | (yes ? 1 << index : 0), 0)]
  const result = paid ? "paid" : votes.some(Boolean) ? "one" : "none"
  const Mark = paid ? Check : X

  function vote(reviewer: number) {
    setVotes(votes.map((yes, index) => (index === reviewer ? !yes : yes)))
    if (told.current) return
    told.current = true
    sendEvent({ action: "hero_example_vote" })
  }

  return (
    <fieldset className="rounded-2xl border border-white/15 bg-neutral-950/95 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
      <legend className="sr-only">{t("title")}</legend>

      <div aria-hidden="true" className="relative">
        {/* The way of the money. The second half opens with the second vote. */}
        <div className="absolute left-[16.67%] top-7 h-0.5 w-1/3 bg-orange-500/70" />
        <div className={cn("absolute left-1/2 top-7 h-0.5 w-1/3 transition-colors duration-500", paid ? "bg-green-400" : "bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.25)_0_6px,transparent_6px_12px)]")} />
        <ul className="grid grid-cols-3">
          {PLACES.map(([place, Icon]) => {
            const has = place === (paid ? "agent" : "contract")
            return (
              <li key={place} className="flex flex-col items-center gap-2 text-center">
                <span className={cn("relative grid size-14 place-items-center rounded-full border-2 bg-neutral-950 transition-colors duration-500", has ? (paid ? "border-green-400 text-green-400" : "border-orange-500 text-orange-300") : "border-white/20 text-neutral-400")}>
                  <Icon className="size-6" />
                </span>
                <span className="text-sm font-semibold text-white">{t(`holders.${place}`)}</span>
              </li>
            )
          })}
        </ul>
        <div className={cn("mt-2 transition-transform duration-700 ease-in-out motion-reduce:transition-none", paid && "translate-x-1/3")}>
          <span className={cn("mx-auto block w-fit rounded-full px-3 py-1 font-mono text-sm font-bold text-black transition-colors duration-500", paid ? "bg-green-400" : "bg-orange-400")}>1 ERG</span>
        </div>
      </div>

      <p className="mt-6 text-base font-semibold text-white">{title}</p>
      <div className="mt-3 grid gap-2">
        {votes.map((yes, index) => (
          <label key={index} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-white/15 bg-black/60 px-4 py-2 text-neutral-200 transition-colors hover:border-orange-400/60 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-500/10 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-orange-300">
            <input type="checkbox" checked={yes} onChange={() => vote(index)} className="size-5 shrink-0 accent-orange-500" />
            {t(`reviewers.${index}`)}
          </label>
        ))}
      </div>

      <div role="status" className="mt-5 min-h-[5.5rem]">
        <p data-result={result} className={cn("flex items-center gap-2 text-xl font-extrabold leading-tight", paid ? "text-green-400" : "text-orange-300")}>
          <Mark className="size-6 shrink-0" aria-hidden="true" />{t(`results.${result}.title`)}
        </p>
        <p className="mt-1.5 leading-relaxed text-neutral-300">{t(`results.${result}.text`)}</p>
      </div>
    </fieldset>
  )
}
