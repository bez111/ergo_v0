import type { LucideIcon } from "lucide-react"
import { CopyButton } from "@/components/ui/copy-button"

export interface FeatureGridItem {
  icon: LucideIcon
  title: string
  description: string
  color?: string
}

const COLUMNS = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4",
}

export function FeatureGrid({ items, columns = 3 }: { items: FeatureGridItem[]; columns?: keyof typeof COLUMNS }) {
  return (
    <ul className={`grid gap-6 ${COLUMNS[columns]}`}>
      {items.map(({ icon: Icon, title, description, color = "text-orange-400" }) => (
        <li key={title} className="group rounded-3xl bg-black/80 p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:bg-black/90">
          <Icon className={`mx-auto mb-4 h-12 w-12 transition-transform duration-200 group-hover:scale-110 ${color}`} aria-hidden="true" />
          <h3 className="mb-2 text-lg font-bold text-white">{title}</h3>
          <p className="text-sm text-gray-300">{description}</p>
        </li>
      ))}
    </ul>
  )
}

export function CodeSnippet({ title, code, filename, copy }: {
  title: string
  code: string
  filename?: string
  /** What the copy button is called before and after the click. */
  copy: { copy: string; copied: string }
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900">
      <div className="flex items-center justify-between border-b border-neutral-700 p-4">
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          {filename && <p className="text-sm text-gray-400">{filename}</p>}
        </div>
        <CopyButton text={code} size="md" labels={copy} />
      </div>
      <pre tabIndex={0} className="overflow-x-auto bg-black p-4 text-sm text-gray-300">
        <code>{code}</code>
      </pre>
    </div>
  )
}
