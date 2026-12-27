import type { ReactNode } from "react"
import { Info } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

/** A line under the header that visitors, who often come from a search engine, should read first. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="relative z-20 border-b border-orange-500/30 bg-neutral-950 px-4 py-3 text-sm leading-relaxed text-neutral-200 sm:px-6 lg:px-8">
      <p className="mx-auto flex max-w-7xl gap-3">
        <Info className="mt-0.5 size-4 shrink-0 text-orange-300" aria-hidden="true" />
        <span>{children}</span>
      </p>
    </div>
  )
}

export function NoticeLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="font-semibold text-orange-300 underline underline-offset-4 hover:text-orange-100">{children}</Link>
}

/** For pages that are a side road of the site. */
export function DemoNotice({ draft }: { draft?: true }) {
  const t = useTranslations("demoNotice")
  return <Notice>{t.rich(draft ? "draft" : "demo", { link: (chunks) => <NoticeLink href="/agent-economy">{chunks}</NoticeLink> })}</Notice>
}
