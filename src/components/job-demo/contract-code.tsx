import { cn } from "@/lib/utils"
import recorded from "../../../examples/pay-on-acceptance/recorded.json"

/** Opens this very contract in the playground. What a visitor has written there before is kept. */
export const CONTRACT_IN_PLAYGROUND = "/build/playground?example=pay-on-acceptance"

/** The contract of examples/pay-on-acceptance with its comments set off from the code. */
export function ContractCode({ className }: { className?: string }) {
  return (
    <pre lang="en" tabIndex={0} aria-label="job-payment.es" className={cn("overflow-x-auto rounded-xl border border-white/10 bg-neutral-950 p-4 font-mono text-xs leading-relaxed [font-variant-ligatures:none] text-neutral-100 focus-visible:outline-2 focus-visible:outline-orange-300 sm:text-[13px]", className)}>
      <code>
        {recorded.source.split("\n").map((line, index) => {
          const comment = line.indexOf("//")
          return (
            <span key={index} className="block min-h-[1lh]">
              {comment < 0 ? line : <>{line.slice(0, comment)}<span className="text-neutral-400">{line.slice(comment)}</span></>}
            </span>
          )
        })}
      </code>
    </pre>
  )
}
