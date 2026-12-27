import type { ReactNode } from "react"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { CopyButton } from "@/components/ui/copy-button"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

/** One idea of a page: a heading, an optional line under it, and the content. */
export function Section({ id, title, text, children, className }: {
  id?: string
  title: ReactNode
  text?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section id={id} className={cn("scroll-mt-16 px-4 py-10 sm:px-6 md:py-14 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-3xl text-balance text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">{title}</h2>
        {text && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-neutral-300">{text}</p>}
        <div className="mt-8 md:mt-10">{children}</div>
      </div>
    </section>
  )
}

export function Panel({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-white/10 bg-black/80 p-5 sm:p-6", className)}>
      {title && <h3 className="text-lg font-bold leading-snug text-white">{title}</h3>}
      <div className={cn("leading-relaxed text-neutral-300", title && "mt-2")}>{children}</div>
    </div>
  )
}

const isExternal = (href: string) => /^https?:/.test(href)
/** Files and interfaces have one address for all languages. */
const isFile = (href: string) => /^\/(api|\.well-known)\/|\.(txt|json)$/.test(href)

/** The one or two things a visitor should do on a page. */
export function ActionLink({ href, primary, children }: { href: string; primary?: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      {...(isExternal(href) && { target: "_blank", rel: "noopener noreferrer" })}
      className={cn(
        "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg border-2 px-6 py-3 font-mono text-sm font-bold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300",
        primary
          ? "border-orange-500 bg-orange-500 text-black hover:border-orange-400 hover:bg-orange-400"
          : "border-orange-500/55 bg-black/40 text-orange-300 hover:border-orange-400 hover:bg-orange-500/10 hover:text-orange-100",
      )}
    >
      {children}
    </Link>
  )
}

/** A text link that leads further into the topic. A click counts as "event", if the visitor allows statistics. */
export function MoreLink({ href, event, children, className }: { href: string; event?: string; children: ReactNode; className?: string }) {
  const Icon = isExternal(href) ? ArrowUpRight : ArrowRight
  const Anchor = isFile(href) ? "a" : Link
  return (
    <Anchor
      href={href}
      data-event={event}
      {...(isExternal(href) && { target: "_blank", rel: "noopener noreferrer" })}
      className={cn("inline-flex min-h-11 items-center gap-2 font-semibold text-orange-300 underline decoration-orange-300/40 underline-offset-4 hover:text-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300", className)}
    >
      {children}
      <Icon className="size-4 shrink-0" aria-hidden="true" />
    </Anchor>
  )
}

/** The frame of a page about paying agents: where it is, what it is about, and its sections. */
export function AgentPage({ crumb, path, title, intro, actions, children }: {
  crumb: string
  path: string
  title: ReactNode
  intro: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="bg-black text-white">
      <BackgroundWrapper>
        <header className="px-4 pb-4 pt-10 sm:px-6 md:pt-16 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Breadcrumbs items={[{ name: crumb, href: path }]} className="mb-8" />
            <h1 className="max-w-4xl text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-200 sm:text-xl">{intro}</p>
            {actions && <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>}
          </div>
        </header>
        {children}
      </BackgroundWrapper>
    </div>
  )
}

/** Commands or code with a button that copies them. Copying counts as "event", if the visitor allows statistics. */
export function Code({ children, label, copy, event }: { children: string; label?: string; copy?: { copy: string; copied: string }; event?: string }) {
  return (
    <div className="relative min-w-0">
      <pre lang="en" tabIndex={0} aria-label={label} className={cn("overflow-x-auto rounded-xl border border-white/10 bg-neutral-950 p-4 font-mono text-[13px] [font-variant-ligatures:none] leading-relaxed text-neutral-100 focus-visible:outline-2 focus-visible:outline-orange-300", copy && "pr-14")}>
        <code>{children}</code>
      </pre>
      {copy && <CopyButton text={children} labels={copy} event={event} className="absolute right-1.5 top-1.5" />}
    </div>
  )
}
