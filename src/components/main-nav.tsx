"use client"

import { useEffect, useRef, type KeyboardEvent } from "react"
import { ArrowUpRight, ChevronDown } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { isExternal, isNavigationPath, mainNavItems } from "@/lib/navigation-data"
import { cn } from "@/lib/utils"

const topLink = "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-sm font-medium leading-tight text-neutral-200 transition-colors hover:bg-white/[.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 xl:px-3"

export function MainNav() {
  const t = useTranslations("navigation.menu")
  const pathname = usePathname()
  const locale = useLocale()
  const nav = useRef<HTMLElement>(null)

  useEffect(() => {
    function dismissOutside(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !nav.current?.contains(event.target)) {
        nav.current?.querySelectorAll("details[open]").forEach(group => group.removeAttribute("open"))
      }
    }
    nav.current?.querySelectorAll("summary").forEach(trigger => {
      trigger.setAttribute("aria-keyshortcuts", "ArrowDown ArrowUp Escape")
    })
    document.addEventListener("pointerdown", dismissOutside)
    document.addEventListener("focusin", dismissOutside)
    return () => {
      document.removeEventListener("pointerdown", dismissOutside)
      document.removeEventListener("focusin", dismissOutside)
    }
  }, [])

  function handleKey(event: KeyboardEvent<HTMLDetailsElement>) {
    const group = event.currentTarget
    const trigger = group.querySelector("summary")
    if (event.key === "Escape" && group.open) {
      event.preventDefault()
      group.open = false
      trigger?.focus()
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    group.open = true
    const links = Array.from(group.querySelectorAll("a"))
    const current = links.findIndex(link => link === document.activeElement)
    const next = event.key === "ArrowDown" ? current + 1 : current <= 0 ? links.length - 1 : current - 1
    links[next % links.length]?.focus()
  }

  return (
    <nav ref={nav} aria-label={t("navLabel")} className="relative hidden lg:block">
      <ul className="flex items-center gap-0.5 xl:gap-1">
        {mainNavItems.map(item => (
          <li key={item.label} className="relative">
            {"children" in item ? (
              <details name="ergo-header-sections" className="group" onKeyDown={handleKey}
                onBlur={event => {
                  if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) {
                    event.currentTarget.open = false
                  }
                }}>
                <summary role="button" className={cn(topLink,
                  "cursor-pointer list-none select-none group-open:bg-orange-500/10 group-open:text-orange-300 [&::-webkit-details-marker]:hidden",
                  item.children.some(link => isNavigationPath(pathname, link)) && "text-orange-300")}>
                  {t(item.label)}
                  <ChevronDown aria-hidden="true" className="size-3.5 opacity-70 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <ul className="absolute left-0 top-full z-50 mt-2 max-h-[calc(100dvh-5rem)] w-max min-w-64 max-w-80 overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-neutral-950 p-1.5 shadow-2xl shadow-black/50">
                  {item.children.map(({ label, href, icon: Icon, english }) => (
                    <li key={href}>
                      <Link href={href} aria-current={pathname === href ? "page" : undefined}
                        {...(isExternal(href) && { target: "_blank", rel: "noopener noreferrer" })}
                        onClick={event => { event.currentTarget.closest("details")?.removeAttribute("open") }}
                        className="group/link flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium leading-snug text-neutral-100 hover:bg-white/[.07] focus-visible:bg-white/[.07] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 aria-[current=page]:text-orange-300">
                        <Icon aria-hidden="true" className="size-4 shrink-0 text-neutral-400 group-hover/link:text-orange-300 group-focus-visible/link:text-orange-300" />
                        <span>{t(label)}{english && locale !== "en" && <InEnglish />}</span>
                        {isExternal(href) && <ArrowUpRight aria-hidden="true" className="ml-auto size-3.5 shrink-0 text-neutral-500" />}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined}
                className={cn(topLink, isNavigationPath(pathname, item) && "text-orange-300")}>
                {t(item.label)}{item.english && locale !== "en" && <span className="hidden xl:inline"><InEnglish /></span>}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Marks a link that leads from a translated page to an English one. */
export function InEnglish() {
  return <span lang="en" className="ml-1 text-xs text-neutral-400">EN</span>
}
