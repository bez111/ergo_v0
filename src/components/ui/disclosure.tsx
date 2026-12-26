import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface DisclosureProps {
  title: ReactNode
  open?: boolean
  className?: string
  children: ReactNode
}

/** A section that opens on click. Native <details> keeps the text in the HTML, so it can be found and read without scripts. */
export function Disclosure({ title, open, className, children }: DisclosureProps) {
  return (
    <details open={open} className={cn("group rounded-xl border border-neutral-700 bg-neutral-900/50", className)}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl p-4 transition-colors hover:bg-neutral-800/50 sm:p-6 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      {children}
    </details>
  )
}
