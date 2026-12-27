"use client"

import { useTranslations } from "next-intl"
import { useState } from "react"
import { ChevronDown, ChevronRight, Search } from "lucide-react"
import type { MenuItem, MenuSection } from "@/app/[locale]/docs/menuData"
import { Link, usePathname } from "@/i18n/navigation"
import { openSiteSearch } from "@/lib/site-search/open"

const SECTIONS = [
  { id: "Introduction", href: "/docs" },
  { id: "Ecosystem", href: "/docs/ecosystem" },
  { id: "Developers", href: "/docs/developers" },
  { id: "Miners", href: "/docs/miners" },
]

const isInside = (path: string, href: string) => path === href || path.startsWith(`${href}/`)

/** Does this branch of the menu lead to the open page? */
function contains(item: MenuItem, path: string): boolean {
  return Boolean(item.href && path === item.href) || Boolean(item.items?.some((child) => contains(child, path)))
}

function Entry({ item, path }: { item: MenuItem; path: string }) {
  const active = item.href === path
  const onPath = Boolean(item.items?.some((child) => contains(child, path)))
  const [toggled, setToggled] = useState<boolean | null>(null)
  const open = toggled ?? (onPath || active)
  const tone = active ? "text-orange-300" : "text-gray-300 hover:text-orange-300"

  return (
    <li>
      <div className={`flex items-center rounded ${active ? "bg-neutral-800" : ""}`}>
        {item.href
          ? <Link href={item.href} aria-current={active ? "page" : undefined} className={`block flex-1 px-2 py-1.5 text-sm transition-colors ${tone}`}>{item.title}</Link>
          : <span className="block flex-1 px-2 py-1.5 text-sm text-gray-300">{item.title}</span>}
        {item.items?.length ? (
          <button type="button" aria-label={item.title} aria-expanded={open} onClick={() => setToggled(!open)} className="p-1.5 text-gray-400 hover:text-orange-300">
            <ChevronRight className={`h-4 w-4 transition-transform ${open ? "rotate-90" : ""}`} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      {open && item.items?.length ? (
        <ul className="ml-3 border-l border-neutral-800 pl-2">
          {item.items.map((child) => <Entry key={child.href ?? child.title} item={child} path={path} />)}
        </ul>
      ) : null}
    </li>
  )
}

/** Documentation menu: a column on wide screens, a collapsible block above the text on small ones. */
export default function SidebarMenu({ menu }: { menu: MenuSection[] }) {
  const t = useTranslations("search")
  const path = usePathname()
  // Following a link closes the menu on small screens: it was opened for another page.
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === path
  const section = SECTIONS.slice(1).find(({ href }) => isInside(path, href)) ?? SECTIONS[0]!

  return (
    <aside lang="en" className="min-w-0 rounded-lg border border-neutral-800 bg-neutral-900 p-4 lg:rounded-none lg:border-0 lg:border-r lg:px-6 lg:pt-6">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={openSiteSearch}
          className="flex flex-1 items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2.5 text-left text-sm text-gray-300 transition-colors hover:border-orange-400"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{t("placeholder")}</span>
          <kbd className="hidden rounded border border-neutral-600 px-1.5 py-0.5 text-xs text-gray-400 lg:inline">⌘K</kbd>
        </button>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="docs-menu"
          onClick={() => setOpenedOn(open ? null : path)}
          className="flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-800 px-3 text-sm text-gray-200 lg:hidden"
        >
          Menu <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      </div>

      <nav id="docs-menu" aria-label="Documentation" className={`mt-4 lg:block ${open ? "" : "hidden"}`}>
        <ul className="flex flex-col gap-3">
          {SECTIONS.map(({ id, href }) => {
            const current = id === section.id
            const items = menu.find((entry) => entry.id === id)
            return (
              <li key={id}>
                <Link
                  href={href}
                  aria-current={current ? "location" : undefined}
                  className={`block rounded-lg px-5 py-3 font-bold uppercase tracking-wider transition-colors ${
                    current ? "bg-orange-400 text-black" : "bg-neutral-800 text-gray-300 hover:bg-orange-300 hover:text-black"
                  }`}
                >
                  {items?.title ?? id}
                </Link>
                {current && items && (
                  <ul className="pt-2">
                    {items.items.map((item) => <Entry key={item.href ?? item.title} item={item} path={path} />)}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
