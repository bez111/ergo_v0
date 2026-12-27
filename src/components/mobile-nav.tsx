"use client"

import { useEffect, useRef } from "react"
import { ArrowUpRight, ChevronDown, Code2, Menu, X } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { InEnglish } from "@/components/main-nav"
import { isExternal, isNavigationPath, mainNavItems } from "@/lib/navigation-data"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const drawerId = "ergo-mobile-nav"
const row = "flex min-h-12 w-full items-center rounded-md px-3 py-3 text-left text-lg font-medium leading-snug text-neutral-100 focus-visible:outline-2 focus-visible:outline-orange-400"

export function MobileNav() {
  const trigger = useRef<HTMLButtonElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()
  const locale = useLocale()
  const t = useTranslations("navigation")
  const close = () => drawer.current?.close()

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)")
    const closeOnDesktop = () => { if (desktop.matches) drawer.current?.close() }
    desktop.addEventListener("change", closeOnDesktop)
    return () => desktop.removeEventListener("change", closeOnDesktop)
  }, [])

  return (
    <>
      <Button ref={trigger} type="button" variant="ghost" size="icon" className="size-11 lg:hidden" aria-label={t("menu.toggle")}
        aria-haspopup="dialog" aria-controls={drawerId} {...{ commandfor: drawerId, command: "show-modal" }}
        onClick={event => {
          // Safari does not focus a tapped button before opening its dialog.
          event.currentTarget.focus({ preventScroll: true })
          if (!("commandForElement" in event.currentTarget)) drawer.current?.showModal()
        }}>
        <Menu className="size-6" aria-hidden="true" />
      </Button>
      <dialog id={drawerId} ref={drawer} aria-label={t("menu.navLabel")}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-dvh w-[min(92vw,24rem)] max-w-full flex-col overflow-hidden border-l border-white/15 bg-neutral-950 p-0 text-white shadow-2xl open:flex backdrop:bg-black/80"
        onClose={event => {
          event.currentTarget.querySelectorAll("details[open]").forEach(group => group.removeAttribute("open"))
          trigger.current?.focus({ preventScroll: true })
        }}
        onClick={event => {
          if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) close()
        }}>
        <div className="flex items-center justify-between border-b border-white/10 pl-6 pr-3 pt-[env(safe-area-inset-top)]">
          <Link href="/" aria-label={t("menu.home")} onClick={close} className="py-4 text-xl font-bold tracking-tight text-orange-400">ERGO</Link>
          <form method="dialog">
            <button type="submit" aria-label={t("menu.close")} className="grid size-11 place-items-center rounded-md text-neutral-300 hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400">
              <X className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>
        <nav aria-label={t("menu.navLabel")} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
          {mainNavItems.map(item => "children" in item ? (
            <details key={item.label} name="ergo-mobile-sections" className="group border-b border-white/10">
              <summary role="button" className={cn(row, "cursor-pointer list-none justify-between gap-3 group-open:text-orange-300 [&::-webkit-details-marker]:hidden",
                item.children.some(link => isNavigationPath(pathname, link)) && "text-orange-300")}>
                <span>{t("menu." + item.label)}</span>
                <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-neutral-400 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <ul className="pb-2">
                {item.children.map(({ label, href, icon: Icon, english }) => (
                  <li key={href}>
                    <Link href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}
                      {...(isExternal(href) && { target: "_blank", rel: "noopener noreferrer" })}
                      className="flex min-h-11 items-center gap-3 rounded-lg px-4 py-2 text-sm text-neutral-300 hover:bg-white/[.07] hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400 aria-[current=page]:text-orange-300">
                      <Icon className="size-4 shrink-0 text-neutral-400" aria-hidden="true" /><span>{t("menu." + label)}{english && locale !== "en" && <InEnglish />}</span>
                      {isExternal(href) && <ArrowUpRight className="ml-auto size-4 shrink-0 text-neutral-500" aria-hidden="true" />}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ) : (
            <div key={item.label} className="border-b border-white/10">
              <Link href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined}
                className={cn(row, isNavigationPath(pathname, item) && "text-orange-300")}>{t("menu." + item.label)}{item.english && locale !== "en" && <InEnglish />}</Link>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Link href="/build/quickstart" onClick={close} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-orange-400 px-4 py-2 font-semibold text-black hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300">
            <Code2 className="size-4" aria-hidden="true" /><span>{t("getCode")}</span>
          </Link>
        </div>
      </dialog>
    </>
  )
}
