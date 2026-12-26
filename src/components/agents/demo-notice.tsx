import { Info } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

/** Tells visitors, who often come from a search engine, that this page is a side road of the site. */
export function DemoNotice({ draft }: { draft?: true }) {
  const t = useTranslations("demoNotice")
  return (
    <div role="note" className="relative z-20 border-b border-orange-500/30 bg-neutral-950 px-4 py-3 text-sm leading-relaxed text-neutral-200 sm:px-6 lg:px-8">
      <p className="mx-auto flex max-w-7xl gap-3">
        <Info className="mt-0.5 size-4 shrink-0 text-orange-300" aria-hidden="true" />
        <span>
          {t.rich(draft ? "draft" : "demo", {
            link: (chunks) => <Link href="/agent-economy" className="font-semibold text-orange-300 underline underline-offset-4 hover:text-orange-100">{chunks}</Link>,
          })}
        </span>
      </p>
    </div>
  )
}
