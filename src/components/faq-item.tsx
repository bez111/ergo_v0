import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"

/**
 * One question with its answer. Native <details> keeps the answer in the HTML: it can be found
 * by search engines and by the browser's page search, and it opens without JavaScript.
 */
export function FaqItem({ question, children }: { question: ReactNode; children: ReactNode }) {
  return (
    <details className="group rounded-3xl border border-white/10 bg-black/80 text-left backdrop-blur-sm transition-colors hover:border-orange-400/30 open:border-orange-400/30">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl p-4 sm:p-6 [&::-webkit-details-marker]:hidden">
        <h3 className="text-base font-semibold text-white sm:text-lg">{question}</h3>
        <ChevronDown className="h-5 w-5 shrink-0 text-neutral-400 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="whitespace-pre-line px-4 pb-4 leading-relaxed text-neutral-300 sm:px-6 sm:pb-6 [&_a:hover]:text-orange-300 [&_a]:text-orange-400 [&_a]:underline [&_b]:text-white">
        {children}
      </div>
    </details>
  )
}
