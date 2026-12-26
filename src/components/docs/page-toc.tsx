"use client"

import { useEffect,useState } from "react"

export interface TocItem {
  id: string
  title: string
}

/** Links to the sections of the page. The section under the header is marked while the reader scrolls. */
export function PageToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: "-15% 0px -75% 0px" },
    )
    for (const { id } of items) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [items])

  return (
    <ol className="space-y-1 text-sm">
      {items.map(({ id, title }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            className="block rounded-md border-l-2 border-transparent px-3 py-2 text-gray-400 transition-colors hover:bg-neutral-800/50 hover:text-orange-300 aria-[current]:border-orange-400 aria-[current]:bg-orange-400/10 aria-[current]:text-orange-300"
          >
            {title}
          </a>
        </li>
      ))}
    </ol>
  )
}
