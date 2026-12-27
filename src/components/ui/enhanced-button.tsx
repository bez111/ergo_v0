import type { ReactNode } from "react"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

const VARIANTS = {
  primary: "border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-black",
  secondary: "border-orange-500/50 text-orange-400 hover:border-orange-500 hover:bg-orange-500/10",
}

/** A link that looks like a button; a link to another site opens in a new tab. */
export function EnhancedButton({ href, variant = "primary", ariaLabel, className, icon, children }: {
  href: string
  variant?: keyof typeof VARIANTS
  /** Has to contain the visible text. */
  ariaLabel?: string
  className?: string
  icon?: ReactNode
  children: ReactNode
}) {
  const internal = href.startsWith("/")
  const Anchor = internal ? Link : "a"

  return (
    <Anchor
      href={href}
      target={internal ? undefined : "_blank"}
      rel={internal ? undefined : "noopener noreferrer"}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg border bg-transparent px-3 font-mono text-sm font-medium uppercase tracking-wide",
        "transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]",
        VARIANTS[variant],
        className,
      )}
    >
      {icon}
      <span>{children}</span>
    </Anchor>
  )
}
