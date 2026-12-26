import { Link } from "@/i18n/navigation"

const STYLES = {
  inline: "text-orange-400 underline decoration-orange-400/30 underline-offset-2 hover:text-orange-300 hover:decoration-orange-400/60",
  subtle: "text-neutral-300 underline decoration-neutral-500 decoration-dotted underline-offset-4 hover:text-orange-400 hover:decoration-orange-400",
}

/** Link to a glossary page. The hint appears on hover and on keyboard focus. */
export function GlossaryLink({ slug, hint, variant = "inline", children }: {
  slug: string
  hint?: string
  variant?: keyof typeof STYLES
  children: React.ReactNode
}) {
  return (
    <span className="group/term relative">
      <Link href={`/learn/glossary/${slug}`} className={`transition-colors ${STYLES[variant]}`}>{children}</Link>
      {hint && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-0 top-full z-50 mt-2 hidden w-72 max-w-[80vw] rounded-xl border border-white/10 bg-neutral-900 p-4 text-left text-sm font-normal leading-normal text-neutral-300 shadow-xl group-focus-within/term:block group-hover/term:block"
        >
          {hint}
        </span>
      )}
    </span>
  )
}
